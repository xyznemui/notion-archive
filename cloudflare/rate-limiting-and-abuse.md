# Rate Limiting and Abuse Prevention

## 1. Rate limiting is a policy, not just a counter

A rate limit controls how often a caller can perform an operation over a time window. It protects capacity, reduces abuse, and can help enforce product quotas.

A rate limit policy should define:
- Identity or key being limited.
- Operation or route.
- Window and limit.
- Whether the limit is approximate or strict.
- Response when exceeded.
- Reset behavior.
- Allowlist/exemption rules.
- Monitoring and tuning process.

## 2. Choose the right identity key

Possible keys include:
- Authenticated account ID derived by the server.
- API key identifier.
- IP address or network range.
- Provider/action combination.
- Resource identifier.
- Combination of account and endpoint.

Do not rely on a user ID supplied only in a JSON body. Do not use full phone numbers or email addresses as metric labels or cache keys. Consider NAT and shared IP scenarios before applying per-IP limits.

## 3. Cloudflare Rate Limiting API

Cloudflare's Workers Rate Limiting API can enforce limits from within Worker code. Its current documentation describes limits as **approximate and applied separately in each Cloudflare location**; counters update in the background, so requests can exceed a configured threshold while counts converge. Do not treat it as a strict global transaction counter.

For strict global quotas, use an appropriate strongly coordinated or transactional design, with attention to latency and contention. A Durable Object or database transaction may be suitable depending on the workload and scale.

## 4. Layered abuse controls

A robust application can combine:
- Edge/WAF protections.
- Worker route-specific rate limits.
- Authentication attempt throttles.
- Per-account quotas.
- Per-provider concurrency controls.
- D1 constraints and idempotency.
- Abuse detection and audit records.

Different layers solve different problems. A WAF rule does not replace account entitlements, and an account quota does not replace webhook signature verification.

## 5. Example policy matrix

| Route class | Key | Example policy objective |
| --- | --- | --- |
| Login | Account identifier and IP | Slow credential stuffing without locking out shared networks |
| Public search | IP plus route | Protect compute and database capacity |
| Account write | Server-derived account ID | Prevent abusive automation |
| Provider proxy | Account + provider/action | Respect downstream provider limits |
| Webhook ingress | Provider delivery identity | Authenticate and deduplicate, not block valid bursts blindly |
| Admin mutation | Owner identity + action | Prevent accidental or repeated sensitive changes |

These are design examples, not live RUA or DEWAWIBU limits.

## 6. Quotas versus rate limits

A rate limit controls velocity (for example, requests per minute). A quota controls accumulated usage over a billing or membership period (for example, operations per month).

For paid product entitlements, strict quotas need a durable authoritative counter and clear semantics for:
- Concurrent requests.
- Failed attempts.
- Refunds or reversals.
- Timezone and reset time.
- Plan changes.
- Retries and idempotency.

An approximate per-location rate-limiting counter is not sufficient for a financial entitlement ledger.

## 7. Safe response behavior

Return HTTP 429 when a caller exceeds a defined limit. Where appropriate, provide a retry hint such as Retry-After. Do not reveal internal thresholds that would make abuse easier unless the product intentionally documents them.

Avoid storing raw identifiers in metric labels. Use bounded categories and pseudonymous identifiers where possible.

## 8. RUA and DEWAWIBU considerations

- RUA must distinguish Meta webhook retries from hostile traffic. Do not rate-limit valid provider callbacks so aggressively that events are lost.
- RUA event deduplication and rate limiting are different controls.
- DEWAWIBU login, search, provider proxy, and account writes should have different policies.
- Membership quota enforcement must be based on server-side entitlement state, not a client-side badge or counter.

## 9. Testing

- [ ] Requests just below, at, and above the threshold.
- [ ] Window reset behavior.
- [ ] Multiple Cloudflare locations where relevant.
- [ ] Shared IP/NAT behavior.
- [ ] Authenticated and anonymous identities.
- [ ] Provider rate-limit response and backoff.
- [ ] Burst traffic and queue backlog behavior.
- [ ] No leakage of identifiers or secrets in logs.
- [ ] Strict quota operations remain correct under concurrency.

## Official references

- [Workers Rate Limiting API](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Cloudflare Rate Limiting](https://developers.cloudflare.com/waf/rate-limiting-rules/)
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
