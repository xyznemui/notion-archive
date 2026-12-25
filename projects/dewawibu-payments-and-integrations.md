# DEWAWIBU WEB — Payments and Provider Integrations

## 1. Separate catalogue, connection, and transaction state

A public provider directory is not an authenticated integration. A payment method description is not a payment transaction. A user-submitted reference is not proof that money was received.

Use explicit states and evidence for each concept.

## 2. Payment lifecycle

A manual payment lifecycle can be represented as:

```mermaid
flowchart TD
    U[User requests paid plan] --> I[Create pending order/reference]
    I --> P[Show payment instructions]
    P --> U2[User completes payment externally]
    U2 --> R[User submits reference]
    R --> O[Owner checks merchant dashboard]
    O --> D{Amount and transaction match?}
    D -->|No| REJ[Reject or request correction]
    D -->|Yes| V[Record verified payment]
    V --> E[Activate entitlement]
    E --> A[Audit and notify]
```

The workflow must make it impossible for a client to activate a paid plan by changing a browser request or submitting an arbitrary payment reference.

## 3. Recorded DEWAWIBU payment design

The 23 December 2026 project snapshot describes:
- Static QRIS.
- Manual payment-reference submission.
- Owner verification against the actual merchant transaction and amount.
- Manual entitlement activation after verification.

The snapshot does **not** record a live automated DANA settlement webhook, automated reconciliation, fully automated refund lifecycle, or completed real-payment end-to-end test.

Keep these limitations visible in user-facing product copy until independently changed and verified.

## 4. Payment state machine

Recommended states:

| State | Meaning | Who can set it |
| --- | --- | --- |
| created | Order/reference created | Server |
| awaiting_payment | Instructions shown | Server |
| submitted | User submitted a reference | Authenticated user |
| under_review | Owner review started | Owner action |
| verified | Transaction independently confirmed | Authorized Owner or trusted provider callback |
| rejected | Evidence does not match or cannot be verified | Authorized Owner |
| expired | Payment window elapsed | Server/scheduled task |
| refunded | Refund confirmed by provider/merchant | Authorized Owner/provider evidence |

A state transition should record actor, time, prior state, new state, and reason. Never allow the browser to set `verified` directly.

## 5. Real payment integrations

Before switching to automated payment processing, establish:
- A provider-approved merchant account.
- Official API and webhook documentation.
- Authentication and signature verification.
- Idempotency for payment events.
- Amount, currency, merchant, order, and status matching.
- Replay protection.
- Retry and reconciliation process.
- Refund and chargeback handling.
- Audit and customer notification policy.
- Sandbox and real low-value end-to-end tests.
- Incident and support procedures.

Do not accept screenshots as the only proof if an authoritative merchant transaction record is available.

## 6. Provider directory state model

Recommended states:
- Listed: visible in the public directory.
- Planned: considered but not implemented.
- Credentials configured: secret exists, but API path not proven.
- Connected: authentication and required scopes validated.
- Tested: representative end-to-end request succeeded.
- Degraded: temporarily failing.
- Revoked: provider credentials no longer valid.
- Disabled: intentionally not available.

Show users only the state that has evidence. Avoid a green "Connected" badge when only a directory entry exists.

## 7. Provider integration review

For each provider:
- Confirm account ownership.
- Read current provider API documentation.
- Request minimum scopes.
- Store credentials in a secure server-side secret store.
- Implement a narrow adapter.
- Validate every input and response.
- Handle pagination, rate limits, timeouts, and error codes.
- Apply idempotency for writes.
- Record safe audit metadata.
- Test sandbox, failure, expiry, and revocation.
- Document support and data-retention implications.

## 8. DEWAWIBU provider snapshot

The project record lists 20 provider-directory entries. It records only Cloudflare as connected in the website directory at that time; the other entries were directory-only or not connected.

This is a dated state. Re-check the live portal before reporting current connectivity.

## 9. Financial data security

- Do not store card numbers or sensitive payment credentials unless the system is specifically designed and certified for that handling.
- Prefer a provider-hosted checkout and tokenization flow for card payments.
- Restrict access to transaction details.
- Minimize personal data in audit records.
- Do not expose merchant credentials to browser JavaScript.
- Apply retention and deletion rules to transaction references and support records.

## 10. User-facing truthfulness checklist

Before publishing a payment or provider feature, ask:
- Does the backend actually support it?
- Is the provider account approved?
- Are credentials valid and correctly scoped?
- Has the full transaction path been tested?
- Can the system handle duplicate callbacks?
- Can a failed or pending operation be explained accurately?
- Is there a manual support route?
- Does the public description match the real capability?

## Source and freshness

- [DEWAWIBU WEB Notion project page](https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296)
- [Curated project overview](dewawibu-web-universal-digital-universe.md)
- [Original project export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)

The recorded payment and provider states date from 23 December 2026. They are not a current financial audit or legal certification.
