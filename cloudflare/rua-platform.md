---
title: "RUA Cloudflare Platform Architecture"
source: "https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9"
snapshot: "2026-12-25"
---

# RUA Cloudflare Platform Architecture

## Overview

RUA uses Cloudflare Workers as its webhook and asynchronous support-processing platform. The Meta WhatsApp webhook enters through one Worker. Supporting Workers process privacy-minimized events and guarded integration jobs through two Queues.

**Responder boundary:** Meta Business Agent remains the primary customer-facing responder. RUA Workers process events and operational tasks; Worker-generated AI replies and customer auto-replies are disabled in the recorded snapshot.

## Resource inventory

| Type | Resource | Responsibility |
| --- | --- | --- |
| Worker | `rua-wa-webhook` | Sole Meta webhook entry point, validation, deduplication, customer/session state, and event publishing |
| Worker | `rua-support-worker` | Event normalization, classification, support cases, SLA tracking, audit, and integration-job production |
| Worker | `rua-integrations-worker` | Provider registry and guarded asynchronous job processing |
| Queue | `rua-support-events` | Privacy-minimized event stream from the main webhook to Support Worker |
| Queue | `rua-integration-jobs` | Approved asynchronous jobs from Support Worker to Integrations Worker |
| D1 | `rua-support-data` | Sidecar event, case, audit, and job records; APAC primary |

## Architecture

```mermaid
flowchart TD
    META[Meta WhatsApp Cloud API] --> MAIN[rua-wa-webhook]
    MAIN --> Q1[[rua-support-events]]
    Q1 --> SUPPORT[rua-support-worker]
    SUPPORT --> DB[(rua-support-data · D1)]
    SUPPORT --> Q2[[rua-integration-jobs]]
    Q2 --> INTEGRATIONS[rua-integrations-worker]
    INTEGRATIONS --> DB
    AGENT[Meta Business Agent] --> CUSTOMER[WhatsApp customer]
    MAIN -. service binding .-> SUPPORT
    MAIN -. service binding .-> INTEGRATIONS
```

The Queue chain is the documented event-processing path. Service bindings are also configured as internal references. The presence of a service binding does not prove that application code invokes `service.fetch()`; only claim direct service calls when source code and tests demonstrate them.

## Main webhook bindings

The recorded production configuration preserves the main Worker's existing bindings, including:

- Durable Object bindings for `CustomerStore` and `MessageGuard`.
- Existing KV deduplication binding.
- Queue producer binding `RUA_SUPPORT_EVENTS` → `rua-support-events`.
- Service binding `RUA_SUPPORT_SERVICE` → `rua-support-worker`.
- Service binding `RUA_INTEGRATIONS_SERVICE` → `rua-integrations-worker`.
- Existing secret bindings, inherited without reading or exposing their values.

The exact namespace IDs, account identifiers, and secret values are intentionally omitted from this public documentation.

## Queue configuration snapshot

| Setting | `rua-support-events` | `rua-integration-jobs` |
| --- | ---: | ---: |
| Consumer | `rua-support-worker` | `rua-integrations-worker` |
| Batch size | 20 | 10 |
| Maximum concurrency | 5 | 2 |
| Maximum retries | 5 | 5 |
| Retry delay | 30 seconds | 30 seconds |
| Maximum batch wait | 5 seconds | 3 seconds |
| Message retention | 24 hours | 24 hours |

No separate dead-letter Queue was recorded. Poison or repeatedly failing events are quarantined in the RUA D1 store after bounded retries.

## Data minimization

The main webhook emits a minimized event only after normal processing succeeds. The recorded Queue payload is limited to operational metadata such as:

- SHA-256 event identifier.
- Allowlisted webhook field names.
- Counts and numeric processing summary.

It excludes message text, phone numbers, customer names, and access tokens. This reduces the data exposed to asynchronous consumers and stored in sidecar records.

## Support Worker responsibilities

- Versioned event schema and strict field allowlist.
- Payload validation, normalization, source tagging, and correlation.
- Deterministic event IDs and idempotent D1 insertion.
- Classification of processing failures, handoffs, privacy preferences, Meta Agent signals, customer activity, and Business App signals.
- Priority assignment and SLA deadlines.
- Support-case creation for high/critical priority signals.
- Bounded event search, timeline, audit history, and metrics.
- Quarantine for invalid or failing events.
- Queue batch handling with bounded retries and exponential backoff.

## Integrations Worker responsibilities

- Versioned job schema and provider/action allowlists.
- Idempotency key and durable job status.
- Bounded retries, exponential backoff, and failure quarantine.
- Provider registry, job history, audit history, and summary metrics.

The recorded provider registry contains 16 entries: AppDeploy, GitHub, Vercel, Base44, Hercules, Firecrawl, TinyFish, Supabase, Neon, Railway, Render, Notion, Gmail, Consensus, Exa, and Data.

**Registry membership is not an active integration.** The recorded release has `DRY_RUN=true`, provider adapters disabled, and no outbound provider requests. ChatGPT plugin OAuth sessions are separate from Cloudflare Worker credentials. Each provider requires its own approved adapter and separately configured credential before execution can be enabled.

## Recorded deployment snapshot

| Component | Recorded state on 25 Dec 2026 |
| --- | --- |
| Main webhook | Application v6.9.4; health `status=ok`; `observerReady=true` |
| Support Worker | v1.0.0; health `status=ok` |
| Integrations Worker | v1.0.0; health `status=ok`; dry-run enabled |
| Queue pipeline | Both consumers configured |
| D1 | `rua-support-data` |
| Worker AI replies | Disabled |
| Customer auto-replies | Disabled |
| Provider adapters | Disabled |

This is a documentation snapshot, not a fresh live audit. Re-check Cloudflare before relying on it for an operational decision.

## Related documentation

- [Operations and security](operations.md)
- [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Original Notion source export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)
