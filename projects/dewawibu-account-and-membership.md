# DEWAWIBU WEB — Accounts, Sessions, Membership, and Entitlements

## 1. Identity is not entitlement

An authenticated user is not automatically authorized for every feature. Account identity, session validity, membership status, and feature entitlement are different checks.

A useful authorization sequence:

```mermaid
flowchart TD
    R[API request] --> S[Validate session]
    S -->|invalid| U[401 Unauthorized]
    S -->|valid| I[Resolve account identity]
    I --> P[Load current membership and policy]
    P -->|not entitled| F[403 Forbidden]
    P -->|entitled| A[Execute authorized action]
    A --> L[Audit and safe response]
```

Never trust a plan name, role, or user ID supplied only by the browser.

## 2. Authentication foundations

The project snapshot describes account foundations such as password hashing, secure session cookies, rate limiting, per-user data separation, and account export/delete paths.

A robust password flow should:
- Hash passwords with a modern password-hashing algorithm and project-appropriate parameters.
- Never store plaintext passwords.
- Use generic error responses where account enumeration is a risk.
- Rate-limit login and password recovery.
- Rotate or invalidate sessions after credential changes.
- Avoid logging passwords, reset tokens, session cookies, or authorization headers.

Do not implement your own cryptographic primitive. Use maintained libraries and platform-recommended patterns.

## 3. Session design

A session should have:
- High-entropy identifier or signed token.
- Clear expiry and renewal policy.
- Secure cookie flags where cookie-based sessions are used.
- Server-side revocation or a documented revocation strategy.
- Session rotation on sensitive account changes.
- CSRF protection for cookie-authenticated state-changing requests.
- Boundaries across development, staging, and production.

A long-lived browser session should not be confused with permanent Owner authorization.

## 4. Account recovery lifecycle

A production-ready account lifecycle normally includes:
1. Registration.
2. Email verification.
3. Sign-in.
4. Session renewal and revocation.
5. Password reset.
6. Account recovery.
7. Optional MFA/passkeys.
8. Account export.
9. Account deletion.
10. Re-authentication for high-impact changes.

The recorded 23 December 2026 snapshot still listed email verification delivery, password-reset email delivery, MFA/passkeys, and complete recovery flows as incomplete. Do not describe those features as live unless newer evidence confirms them.

## 5. Membership concepts

The project notes describe Free, Explorer, Pro, Studio, and Universe membership concepts. The exact current plan rules, limits, and entitlement matrix must be read from the live application/database.

A membership plan typically defines:
- Feature access.
- Quotas and usage limits.
- Period and renewal semantics.
- Account-level capabilities.
- Support level or service limits, if any.
- State transitions such as trial, active, past due, cancelled, expired, or suspended.

Do not infer entitlement solely from a displayed price or UI badge.

## 6. Entitlement model

Treat entitlement as a server-side policy decision:

`entitled(user, feature, context, now) → allow | deny`

The decision may depend on:
- Account status.
- Verified membership status.
- Feature access rule.
- Quota remaining.
- Time window.
- Abuse or suspension state.
- Feature-specific prerequisites.

Cache entitlement decisions only if the staleness window is compatible with revocation and billing policy. A stale cached allow can expose a paid feature after access has been revoked.

## 7. Quotas and usage

A quota system should specify:
- What event consumes usage.
- Whether failed attempts count.
- Reset timezone and period.
- Whether unused quota rolls over.
- Concurrency behavior.
- Whether the counter is advisory or authoritative.
- What response a user sees when quota is exhausted.

For concurrent requests, avoid a non-atomic read-check-increment pattern. Use a transaction or coordination strategy appropriate to the data store.

## 8. Owner authorization

Owner operations are sensitive even when the Owner account is a single user.

Recommended controls:
- Explicit role check on every protected route.
- Separate public and admin routers.
- Audit records for role or entitlement changes.
- Re-authentication for sensitive operations.
- Rate limits and input validation.
- No hidden backdoor route or hard-coded credential.
- No reliance on an email header that has not been cryptographically verified.

The project snapshot records persistent Owner activation as deployed, but it remains session-bound and does not create a permanent login session. Validate the exact current implementation before changing it.

## 9. Privacy and data separation

Keep per-user records scoped by a trusted server-derived account identifier. Add database constraints where appropriate. Test that one account cannot read or update another account's data by altering a URL or request body.

Data export and deletion should cover all relevant data stores and downstream copies, while respecting any legitimate retention requirements.

## 10. Security test matrix

| Scenario | Expected result |
| --- | --- |
| No session | 401 |
| Expired session | 401 and safe re-authentication path |
| Valid user, insufficient entitlement | 403 |
| User alters client-supplied user ID | Server ignores untrusted identity |
| User requests another account's record | No data disclosure |
| Quota exhausted | Policy-defined limit response |
| Concurrent quota consumption | No unintended overrun beyond documented policy |
| Owner route without Owner role | 403 or Access challenge |
| Password reset token reused | Rejected |
| Account deletion requested | Verified workflow and audit/retention behavior |

## 11. Release readiness

Before claiming account and membership are production-ready, verify:
- Email delivery and account verification.
- Recovery and reset paths.
- Session expiry, revocation, and cookie policy.
- MFA/passkeys if promised.
- Full feature entitlement matrix.
- Per-user data separation.
- Quota concurrency.
- Export and deletion behavior.
- Owner audit and re-authentication.
- End-to-end tests on a non-production account.

## Source and freshness

The guide is grounded in the [DEWAWIBU WEB Notion project record](https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296) and its 23 December 2026 snapshot. It includes additional engineering recommendations that should be reviewed before implementation.
