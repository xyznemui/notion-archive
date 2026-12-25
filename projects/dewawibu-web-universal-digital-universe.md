---
title: "DEWAWIBU WEB — Universal Digital Universe"
source: "https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296"
snapshot: "2026-12-25"
source_export: "../archive/raw/notion-dewawibu-web-universal-digital-universe.md"
---

# DEWAWIBU WEB — Universal Digital Universe

> **Project overview** · Snapshot recorded on 25 December 2026  
> Curated from the Notion project record. The complete chronological source is preserved in [the original export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md).

## Executive summary

DEWAWIBU WEB is a public digital-tools portal intended to bring together browser-based utilities, a feature catalogue, member accounts, membership tiers, a provider directory, and Owner operations. The project uses its own Cloudflare Worker and D1 database and is explicitly separate from the RUA WhatsApp infrastructure.

The documented priority is to keep capability claims honest: a catalogue entry or provider listing does not prove that an external integration is connected, and a deployed user interface does not prove that all authenticated or payment workflows have passed end-to-end testing.

## Latest recorded production snapshot

| Component | Recorded state |
| --- | --- |
| Public domain | [dewawibuweb.my.id](https://dewawibuweb.my.id) |
| Cloudflare Worker | `dewawibuweb-portal` |
| Application release | **1.4.8** |
| Worker version | **61** |
| Traffic | 100% on the recorded production deployment |
| Region | APAC |
| D1 database | `dewawibuweb-portal` |
| Feature catalogue | **154 feature records** |
| Provider directory | **20 providers** |
| Owner role | Persistent Owner activation recorded as deployed |
| Observability | Workers Logs and Traces enabled; query-string redaction enabled |
| Separate from RUA | Yes; RUA Workers were not changed by the portal work |

This is a documentation snapshot, not a live availability check. Re-check the portal and Cloudflare dashboard before using it as the current operational state.

## Product scope

The product direction describes a digital workspace with several connected areas:

- **Public discovery:** landing page, rich menu, categories, search, feature detail pages, and editorial/trending surfaces.
- **Browser tools:** local-first utilities where possible, with clear labelling for tools that require external services.
- **Member experience:** account profile, favourites, usage tracking, membership catalogue, and account controls.
- **Provider directory:** directory entries for APIs and integrations, with honest connection states.
- **Owner operations:** protected administrative views for account activation, support, moderation, and operations.
- **Developer workflows:** API, Git, cloud, database, and integration-oriented tools, subject to capability and permission checks.

## High-level architecture

```mermaid
flowchart TD
    VISITOR[Visitor / member browser] --> PORTAL[dewawibuweb-portal<br/>Cloudflare Worker]
    PORTAL --> D1[(Cloudflare D1<br/>dewawibuweb-portal)]
    PORTAL --> CATALOG[Feature catalogue<br/>154 records]
    PORTAL --> MEMBERS[Accounts and membership]
    PORTAL --> PROVIDERS[Provider directory<br/>20 entries]
    CRON[Daily scheduled maintenance] --> PORTAL
    OWNER[Authorized Owner session] --> ADMIN[Protected Owner operations]
    ADMIN --> D1
    QRIS[Static QRIS + manual verification] -. payment reference .-> OWNER
```

The diagram summarizes the recorded design; it is not an implementation-level call graph. The project record describes a daily scheduled maintenance handler and manual payment verification, not automatic settlement through a DANA webhook.

## Infrastructure and operations

### Cloudflare resources recorded

| Resource | Name / setting | Role |
| --- | --- | --- |
| Worker | `dewawibuweb-portal` | Public web application and API |
| D1 | `dewawibuweb-portal` | Portal data store |
| Worker binding | `DB` | D1 connection |
| Domain | `dewawibuweb.my.id` | Public apex domain |
| Cron | `0 17 * * *` UTC | Daily cleanup, equivalent to 00:00 WIB |
| Observability | Logs and Traces enabled | Runtime diagnostics |
| Query-string redaction | Enabled | Reduce risk of logging query-string values |

The recorded infrastructure work removed the placeholder apex DNS target and routed the apex to the portal Worker. Existing `www` and email records were retained. RUA's `rua-wa-webhook` and `rua-wa-staging` Workers were explicitly left unchanged.

### Scheduled maintenance

The scheduled handler is documented as bounded maintenance for expired sessions, old rate-limit data, old catalogue events, and old maintenance records. It is **not** an automatic code updater, plugin updater, DNS updater, or mechanism for changing customer data.

## Membership, account security, and payments

### Membership

The project record describes Free, Explorer, Pro, Studio, and Universe membership concepts. It also records quotas and a membership catalogue. Paid-tier interest and payment status must not be described as a completed payment unless the payment is verified and the entitlement is activated.

### Account security

Recorded account foundations include password hashing, secure session cookies, rate limiting, per-user data separation, favourites, export/delete paths, and a protected Owner activation flow.

The following were still listed as incomplete in the recorded snapshot:

- Email verification delivery.
- Password-reset email delivery.
- MFA or passkeys.
- Full recovery flows and authenticated end-to-end coverage.

Owner activation persistence was recorded as deployed. It still requires a valid authenticated session and does not create a permanent login session.

### QRIS and manual payment verification

The recorded payment design uses static QRIS and manual Owner verification. The customer provides a payment reference; the Owner checks the actual amount and transaction in the merchant dashboard before activating a membership or order.

**Not recorded as live:** automatic DANA settlement webhook, automated payment reconciliation, real-payment end-to-end verification, refunds, or a fully automated payment lifecycle.

## Provider directory and integration truthfulness

The most recent record describes 20 provider entries, with only Cloudflare marked connected in the website's provider directory at that time. The other entries were directory-only or not connected.

A provider should only be labelled **connected** after authentication, scopes, backend adapter behavior, health checks, revocation, and an end-to-end test have been confirmed. ChatGPT plugin OAuth access is not automatically available to the portal's Cloudflare Worker.

## Monetization and compliance

The project notes identify membership revenue and possible advertising as future monetization paths. They also record important restrictions:

- Do not place AdSense in private communication, account, workspace, editor, or checkout experiences.
- Publisher approval and applicable consent requirements must be met before adding live advertising.
- Membership charging must use an approved payment provider and a secure hosted checkout/tokenization flow.
- Legal pages, Indonesian personal-data protection review, PSE assessment, and legal review remain release gates.
- Do not present draft terms or privacy notes as final legal approval.

These are project notes and operational requirements, not legal advice or confirmation of regulatory compliance.

## QA evidence and release status

### QA recorded for v1.4.8

- Public landing page loaded.
- `/api/health` returned `operational` with application version 1.4.8.
- Plans, integrations, and features endpoints returned expected data.
- Unauthenticated security-session request returned the expected HTTP 401.
- Browser QA verified page rendering, membership cards, provider directory, search filtering, and sign-in/sign-up dialogs.
- No registration, payment, or campaign write was submitted during the described browser QA.

### Known release limitations

| Area | Recorded limitation |
| --- | --- |
| Payments | No real QRIS payment, settlement, refund, or end-to-end membership activation test was completed. |
| Automatic payment | Static QRIS and manual Owner verification; no DANA settlement webhook. |
| Authentication | Email verification, reset-password delivery, MFA/passkeys, and social OAuth were not configured. |
| Provider integrations | 19 of 20 provider entries remained directory-only / not connected. |
| Feature entitlements | Full per-feature entitlement matrix and authenticated E2E coverage still required further audit. |
| Legal readiness | Full privacy/terms review and PDP/PSE assessment remained outstanding. |
| Advertising | No publisher approval or live ad scripts were recorded. |

Do not describe the site as payment-ready, fully integrated, fully tested, or legally cleared based solely on this snapshot.

## Release and recovery notes

| Date | Milestone | Recorded result |
| --- | --- | --- |
| 22 Dec 2026 | Portal foundation and public deployment | Public Worker, D1, catalogue, accounts, and maintenance work were documented. |
| 22–23 Dec 2026 | v1.3.x and v1.4.x work | Feature, membership, Owner, and operational changes were recorded across candidates and releases. |
| 23 Dec 2026 | v1.4.8 production release | Worker version 60 was recorded at 100% traffic; D1 migration checks and post-deploy endpoints were documented. |
| 23 Dec 2026 | Persistent Owner activation | Worker version 61 was recorded at 100% traffic; session-bound Owner activation and isolated QA checks were documented. |
| 23 Dec 2026 | Observability | Logs, traces, and query-string redaction were read back as enabled; no new code version was created for that settings change. |

The log records version 41 as a stable rollback target for the v1.4.8 release. Before any recovery action, re-check the currently active deployment and database compatibility in Cloudflare.

## Security and operational rules

1. Keep the portal Worker and D1 separate from all RUA WhatsApp resources.
2. Keep runtime credentials in Cloudflare secrets, never in the repository or browser bundle.
3. Apply least privilege to Owner and provider operations.
4. Keep customer data isolated by account and test export, deletion, and revocation behavior.
5. Keep payment verification manual until a real, provider-approved automated integration has passed end-to-end tests.
6. Do not advertise a provider as connected, a payment as complete, or a feature as fully tested without evidence.
7. Maintain backups, migration checks, observability, and a rollback plan before production changes.

## Source and related records

- [Original Notion project page](https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296)
- [Preserved full Notion export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)
- [Repository project index](README.md)
- [RUA — separate WhatsApp project](rua-whatsapp-cloud-api-cloudflare-worker.md)
