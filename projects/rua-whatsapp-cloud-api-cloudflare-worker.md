---
title: "RUA — WhatsApp Cloud API & Cloudflare Worker"
source: "https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9"
snapshot: "2026-12-25"
source_export: "../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md"
---

# RUA — WhatsApp Cloud API & Cloudflare Worker

> **Project overview** · Snapshot recorded on 25 December 2026  
> Curated from the Notion project record. The complete chronological source is preserved in [the original export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md).

## Executive summary

RUA is a WhatsApp Business support system built around the official Meta webhook and Cloudflare Workers. Its central design rule is that **Meta Business Agent remains the primary customer-facing responder**. The Cloudflare Worker receives and validates webhook events, applies processing safeguards, records operational signals, and routes privacy-minimized events through supporting infrastructure.

The architecture deliberately separates customer replies from background support processing. It also separates the RUA integration pipeline from the DEWAWIBU WEB portal.

## Current recorded production snapshot

| Component | Recorded state |
| --- | --- |
| Main webhook | `rua-wa-webhook` |
| Application version | **6.9.4** |
| Main Worker health | `status=ok`, `observerReady=true` |
| Main Worker traffic | 100% to the recorded production deployment |
| Support sidecar | `rua-support-worker`, version 1.0.0 |
| Integration sidecar | `rua-integrations-worker`, version 1.0.0 |
| Queue pipeline | Two Cloudflare Queues |
| Support data | D1 database `rua-support-data`, APAC primary |
| AI response ownership | Meta Business Agent |
| Worker-generated AI replies | Disabled |
| Customer auto-replies from Worker | Disabled |
| Integration execution | `DRY_RUN=true`; provider adapters disabled |

**Important:** this is the most recent state recorded in the Notion snapshot, not a fresh live audit. Check Cloudflare and Meta before relying on it for an operational change.

## System architecture

```mermaid
flowchart TD
    META[Meta WhatsApp webhook] --> MAIN[rua-wa-webhook<br/>application v6.9.4]
    MAIN --> Q1[[rua-support-events]]
    Q1 --> SUPPORT[rua-support-worker<br/>v1.0.0]
    SUPPORT --> D1[(rua-support-data<br/>D1 · APAC)]
    SUPPORT --> Q2[[rua-integration-jobs]]
    Q2 --> INTEGRATIONS[rua-integrations-worker<br/>v1.0.0]
    INTEGRATIONS --> D1
    AGENT[Meta Business Agent] -. primary customer responder .-> CUSTOMER[WhatsApp customer]
    MAIN -. authenticated internal bindings .-> SUPPORT
    MAIN -. authenticated internal bindings .-> INTEGRATIONS
```

The Queue chain is the documented event-processing path. Service bindings are configured as internal references, but the source record explicitly warns not to claim that application code uses direct `service.fetch()` calls unless that behavior is separately implemented and tested.

## Component responsibilities

### 1. Main webhook — `rua-wa-webhook`

The main Worker is the single Meta webhook entry point. Its documented responsibilities include:

- Receiving Meta webhook verification and event callbacks.
- Validating webhook signatures and request structure.
- Applying event deduplication and processing guards.
- Maintaining operational/customer-session records through the existing storage bindings.
- Emitting a privacy-minimized event to `rua-support-events` after normal processing succeeds.
- Exposing health and protected administrative routes.

It is not the second AI agent in the conversation. Its AI reply and customer auto-reply paths remain disabled in the recorded production configuration.

### 2. Support Worker — `rua-support-worker`

The support sidecar consumes `rua-support-events` and provides the operational event pipeline:

- Versioned event schema and strict allowlist of Meta webhook fields.
- Payload validation, normalization, source tagging, and correlation.
- Deterministic SHA-256 event identifiers and idempotent D1 inserts.
- Privacy-minimized event storage; message text, customer phone numbers, and customer names are not part of the Queue payload described in the source record.
- Classification for processing failures, handoffs, privacy preferences, Meta Agent signals, customer activity, and Business App signals.
- Priority assignment, SLA deadlines, event timeline, bounded search, and audit history.
- Quarantine for invalid or failing events.
- Integration-job production for approved administrative tasks.

### 3. Integration Worker — `rua-integrations-worker`

The integration sidecar consumes `rua-integration-jobs` and records controlled job state:

- Versioned job schema and provider/action allowlists.
- Idempotency keys and durable job status.
- Bounded retries, exponential backoff, and failure quarantine.
- Provider registry and job/audit history.
- Metrics and summary counters.

Its recorded safety mode is **`DRY_RUN=true`**. Provider adapters are disabled, so the presence of a provider in the registry does not mean that provider can execute a live action.

## Infrastructure inventory

| Resource | Name | Purpose |
| --- | --- | --- |
| Main Worker | `rua-wa-webhook` | Official Meta webhook entry point |
| Support Worker | `rua-support-worker` | Event classification, support cases, audit, and job production |
| Integration Worker | `rua-integrations-worker` | Guarded asynchronous integration-job processing |
| Queue 1 | `rua-support-events` | Privacy-minimized webhook event stream |
| Queue 2 | `rua-integration-jobs` | Asynchronous integration task stream |
| D1 | `rua-support-data` | Sidecar event, case, audit, and job data |

### Queue settings recorded in the project log

| Setting | `rua-support-events` | `rua-integration-jobs` |
| --- | ---: | ---: |
| Consumer | `rua-support-worker` | `rua-integrations-worker` |
| Batch size | 20 | 10 |
| Max concurrency | 5 | 2 |
| Max retries | 5 | 5 |
| Retry delay | 30 seconds | 30 seconds |
| Max batch wait | 5 seconds | 3 seconds |
| Retention | 24 hours | 24 hours |

No separate dead-letter Queue was added in the recorded release. Poison or repeatedly failing events are quarantined in the RUA D1 store after bounded retries.

## Privacy and security boundaries

The following safeguards are explicit project decisions or recorded implementation details:

1. **One primary responder.** Meta Business Agent handles customer answers. The Worker must not produce a duplicate AI answer.
2. **Minimal event payloads.** Queue messages are designed to carry event identifiers, field names, counts, and numeric processing summaries rather than message bodies or direct customer identifiers.
3. **Protected administration.** Administrative endpoints are protected by Cloudflare Access. The recorded allow policy is limited to the account owner's email; never replace it with a public Everyone policy.
4. **Secrets stay outside GitHub.** ChatGPT plugin OAuth credentials are not automatically available to Cloudflare Workers. Provider credentials must be configured separately as secrets after each adapter is implemented and reviewed.
5. **Marketing consent is explicit.** A customer inbound message is not marketing opt-in. Marketing templates require the appropriate recorded consent and Meta approval.
6. **No unsolicited catalogue promotion.** The recorded policy disables proactive catalogue promotion and Worker consent messages.
7. **No unsupported API assumptions.** Do not assume Meta Business Agent is callable by Worker as an API unless an official, tested interface exists.
8. **WhatsApp coexistence is preserved.** Do not re-register the number or alter WABA/Coexistence settings as part of unrelated Worker maintenance.

## Provider registry

The integration registry recorded 16 provider entries:

| | | | |
| --- | --- | --- | --- |
| AppDeploy | GitHub | Vercel | Base44 |
| Hercules | Firecrawl | TinyFish | Supabase |
| Neon | Railway | Render | Notion |
| Gmail | Consensus | Exa | Data |

These are registry entries only. External execution remains disabled until provider-specific adapters and separate credentials are configured and reviewed.

## Recorded release and deployment milestones

| Date | Milestone | Result recorded |
| --- | --- | --- |
| 16 Dec 2026 | v6.3.0 hardening | Signature, size, parsing, idempotency, cleanup, and route checks were recorded; early production gate findings led to preserving the then-current deployment. |
| 19–21 Dec 2026 | v6.4.x template and follow-up work | Template approval, language variants, carousel media, opt-in rules, and follow-up constraints were documented. |
| 21 Dec 2026 | Watchtower and Inbox work | Monitoring, operational inbox, and AppDeploy bridge work were recorded in the project history. |
| 25 Dec 2026 | v6.9.1–v6.9.3 admin and operational changes | Admin routing/authentication and observability-related changes were recorded. |
| 25 Dec 2026 | Sidecar infrastructure | Two Workers, two Queues, and D1 were recorded as deployed. |
| 25 Dec 2026 | Main webhook integration | Queue producer and service bindings were added to the main webhook; health checks were recorded as successful. |

For exact deployment identifiers, test notes, and chronological decisions, use the [full source export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md).

## Verification recorded for the sidecar release

- Synthetic support event accepted, consumed, and written to D1 without customer content.
- Synthetic Notion knowledge-search job consumed and recorded as `dry_run`; no provider request was made.
- Both Queue backlogs returned to zero after processing.
- Synthetic test rows, audit entries, and metrics were removed after the test.
- Main webhook health reported `supportEventsQueue=true` and `workerGeneratesAiReplies=false`.
- Support and integration sidecar health endpoints returned `status=ok`.
- No WhatsApp customer message was sent during the described verification.

## Known limitations and next checks

| Area | Current recorded limitation | What must be verified before enabling |
| --- | --- | --- |
| Provider integrations | Adapters disabled; registry entries are not live integrations | Provider-specific implementation, credentials, scopes, least-privilege review, and end-to-end tests |
| Admin access | Unauthenticated paths correctly require Cloudflare Access; authenticated end-to-end check was not fully documented | Sign in as the authorized owner and test each protected admin route |
| Service bindings | Configured as internal references | Confirm direct `service.fetch()` use only if source implementation is added and tested |
| Customer messaging | Worker-generated AI replies and auto-replies disabled | Preserve the single-responder model and test echo/inbound behavior before any change |
| Marketing templates | Consent and policy gates remain important | Confirm template approval, language, payload, opt-in, and WhatsApp messaging-window rules |
| Production state | This page is a 25 Dec 2026 documentation snapshot | Re-check live Cloudflare and Meta state before acting |

## Operational rules

- Keep `rua-wa-webhook` as the only Meta webhook entry point.
- Keep RUA isolated from the DEWAWIBU WEB portal Worker.
- Preserve existing Durable Object namespaces, KV bindings, Queue bindings, migrations, and secret bindings unless a reviewed change explicitly requires otherwise.
- Never expose tokens, App Secrets, API keys, or owner credentials in source files, logs, or this archive.
- Do not report an integration as live merely because it appears in the provider registry.
- Do not report tests as passed unless the relevant test actually ran.

## Source and related records

- [Original Notion project page](https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9)
- [Preserved full Notion export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Repository project index](README.md)
- [DEWAWIBU WEB — separate project](dewawibu-web-universal-digital-universe.md)
