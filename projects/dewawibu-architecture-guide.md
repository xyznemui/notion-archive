---
title: "DEWAWIBU WEB — Architecture and Product Engineering Guide"
source: "https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296"
snapshot: "2026-12-25"
---

# DEWAWIBU WEB — Architecture and Product Engineering Guide

> This guide is a learning-oriented interpretation of the project's documented design. It separates recorded facts from recommendations and does not claim that every proposed flow is currently implemented.

## 1. Product in one view

DEWAWIBU WEB is documented as a public digital-tools portal. Its product areas include:

- Public landing page, menu, categories, search, and feature detail pages.
- Browser-based tools and utilities.
- User accounts and profiles.
- Favorites and usage records.
- Membership tiers and feature entitlements.
- Provider directory and connection status.
- Protected Owner operations.
- Scheduled maintenance.

The recorded production snapshot dated 23 December 2026 lists the portal Worker `dewawibuweb-portal`, D1 database `dewawibuweb-portal`, domain `dewawibuweb.my.id`, 154 feature records, and 20 provider directory entries. The live environment should be checked before using these figures as current facts.

## 2. High-level system architecture

```mermaid
flowchart TD
    B[Visitor / member browser] --> EDGE[Cloudflare edge]
    EDGE --> W[dewawibuweb-portal Worker]
    W --> ROUTE[Route and access policy]
    ROUTE --> PUBLIC[Public catalogue and discovery]
    ROUTE --> ACCOUNT[Account and session services]
    ROUTE --> MEMBER[Membership and entitlements]
    ROUTE --> PROVIDER[Provider directory]
    ROUTE --> OWNER[Protected Owner operations]
    PUBLIC --> DB[(DEWAWIBU D1)]
    ACCOUNT --> DB
    MEMBER --> DB
    PROVIDER --> DB
    OWNER --> DB
    CRON[Scheduled maintenance] --> W
```

This is a conceptual system map, not a line-by-line call graph. Confirm actual routes, tables, bindings, and scheduled handlers in the current source before changing implementation.

## 3. Separation of concerns

A maintainable portal separates responsibilities:

| Layer | Main responsibility | Common mistakes |
| --- | --- | --- |
| Presentation | Accessible responsive UI and interaction states | Hiding failures or rendering unsafe HTML |
| Routing | Resolve page/API path and method | One route handling unrelated business logic |
| Authentication | Establish user identity | Trusting a client-supplied user ID |
| Authorization | Check whether the identity can perform an action | Relying only on hidden UI controls |
| Domain services | Membership, favorites, catalogue, provider state | Duplicating policy across routes |
| Persistence | D1 schema and transactional state | Unversioned schema changes |
| External adapters | Talk to approved provider APIs | Calling arbitrary URLs from client input |
| Operations | Logs, metrics, admin, scheduled work | Treating logs as the audit database |

## 4. Feature catalogue lifecycle

A feature catalogue record should contain a stable identifier, user-facing name, description, category, visibility state, capability description, and the correct access requirements.

Recommended lifecycle:

1. Draft: feature definition exists but is not visible to users.
2. Reviewed: content, security, and capability claims have been checked.
3. Published: public catalogue may display the feature.
4. Enabled: the backend route is implemented and tested.
5. Restricted: feature is hidden or available only to eligible accounts.
6. Deprecated: new usage is disabled and users are given a migration path.
7. Retired: the feature is removed under an announced lifecycle policy.

**Important distinction:** a card in the catalogue does not prove the backend feature exists. A visible integration name does not prove provider authentication or successful API calls.

## 5. API boundaries

For every API route, document:
- Method and path.
- Authentication requirement.
- Authorization rule.
- Request schema and maximum size.
- Response schema.
- Error codes.
- Rate limits.
- Idempotency behavior for writes.
- Audit requirements.
- Data retention.

The browser is an untrusted client. All security decisions must be enforced on the server even if the UI hides unavailable actions.

## 6. Data ownership

A useful conceptual data model includes:
- Account identity and session state.
- Membership plan and current entitlement state.
- Feature metadata and visibility.
- User favorites and usage records.
- Provider registry and connection metadata.
- Owner actions and audit history.
- Payment references and verification outcomes, when the payment workflow requires them.

The actual deployed schema may differ. Use the live D1 schema and migration history as the source of truth, not this conceptual list.

## 7. User and Owner experience

Public users should be able to discover what the portal offers without being misled about availability. Authenticated users should see account-specific information only after authorization. Owner functions must be protected at both the identity and application layers.

Recommended UI states:
- Loading.
- Empty result.
- Validation error.
- Unauthorized.
- Forbidden.
- Rate limited.
- Dependency unavailable.
- Completed.
- Pending manual review.

Do not represent a pending request as a completed operation.

## 8. Account and membership domains

Membership is a server-side authorization domain, not just a pricing card. The application should calculate entitlements from a durable, verified state and enforce them at the API boundary.

See [Account, membership, and entitlements](dewawibu-account-and-membership.md).

## 9. Payments and provider integrations

The recorded project snapshot describes static QRIS and manual Owner verification. It does not record an automated DANA settlement webhook or complete real-payment end-to-end lifecycle.

See [Payments and provider integrations](dewawibu-payments-and-integrations.md).

## 10. Cloudflare boundaries

The documented portal uses its own Worker and D1 database. It is separate from RUA's WhatsApp webhook, sidecar Workers, Queues, and support D1 database.

Never share:
- Cloudflare secrets.
- Database bindings.
- Session signing material.
- Production routes or webhook subscriptions.
- Admin access policies.

## 11. Learning exercises

1. Draw the public visitor journey from landing page to feature detail.
2. Draw an authenticated account journey without including secrets.
3. Design a feature record lifecycle.
4. Write an API contract for a read-only feature catalogue endpoint.
5. Write a negative test proving a Free user cannot call a restricted endpoint.
6. Describe why a catalogue listing is not proof of provider connectivity.
7. Document the manual payment-verification path and its state transitions.

## Source and freshness

- [Original Notion project page](https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296)
- [Curated project overview](dewawibu-web-universal-digital-universe.md)
- [Full source export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)

The architecture and counts above are a 23 December 2026 project snapshot, not a current live audit.
