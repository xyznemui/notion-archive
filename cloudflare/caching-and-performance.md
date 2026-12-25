# Workers Caching and Performance Engineering

## 1. What caching can and cannot do

Caching reuses a prior response or computed result. It can reduce latency, CPU use, database reads, and third-party API traffic.

Caching is inappropriate when:
- The result is private or user-specific and the key does not isolate users.
- The response represents a write or side effect.
- Freshness must be immediate and no invalidation model exists.
- The data is security-sensitive and stale authorization could grant access.

## 2. Know the different cache mechanisms

Cloudflare exposes related but distinct mechanisms:

| Mechanism | Purpose | Important distinction |
| --- | --- | --- |
| Workers Cache | Cache eligible Worker HTTP responses before Worker code executes | Cache is associated with the Worker and controlled through response headers |
| Cache API | Programmatically match, store, or delete responses in a data-center cache | Cache API entries are local to the data center and do not replicate globally |
| Subrequest `fetch()` caching | Use Cloudflare's cache behavior for a Worker origin request | Useful when acting as middleware and calling an origin |
| Workers KV | Distributed key/value storage | Not the same as HTTP response cache; different consistency model |

Use the official documentation for current behavior, cacheability, key construction, and product changes.

## 3. Cache key design

A cache key defines which callers can share a response.

If two requests share a key, they can receive the same cached response. If the key omits a user, tenant, locale, authorization scope, or query value that changes the output, data can cross a trust boundary.

Before caching, list all input dimensions that affect the response:
- Path and relevant query parameters.
- Locale or content version.
- Tenant identity where appropriate.
- Feature flags.
- Public versus authenticated state.
- Worker entrypoint or deployment version where applicable.

Never remove query parameters from a cache key without proving they do not affect content or access decisions.

## 4. Public versus private caching

Public cache candidates:
- Public documentation.
- Public catalogue data.
- Versioned static assets.
- Public metadata.

Usually avoid shared caching for:
- Account dashboards.
- Session-bound responses.
- Payment status.
- Private customer messages.
- Admin operations.
- Provider credentials or authorization decisions.

Authenticated responses should be marked and handled so a shared cache cannot serve one user's data to another user. Test with two independent accounts.

## 5. TTL and invalidation

A TTL determines how long a cached response may be reused. Choose it based on data volatility and the consequences of stale information.

Define:
- Default TTL.
- Shorter TTL for frequently changing values.
- Purge or versioning method.
- Stale-if-error policy, if appropriate.
- Behavior after authorization revocation.
- Rollout behavior when a schema or response shape changes.

Immutable versioned assets are easier to cache than mutable business records.

## 6. Cache API vs subrequest fetch

Cloudflare distinguishes the Cache API from the caching behavior of subrequest `fetch()`. The Cache API offers programmatic control but is data-center-local; it does not provide the same tiered caching behavior as fetch-based origin caching. When using Workers as middleware to an origin, Cloudflare recommends using `fetch()` for the preconfigured caching behavior.

Check current documentation before implementing invalidation, custom cache keys, or tiered-cache assumptions.

## 7. Performance workflow

1. Measure a baseline.
2. Identify whether the bottleneck is CPU, network, D1, Queue consumer, or provider latency.
3. Optimize the dominant cost rather than guessing.
4. Add caching only where freshness and privacy are well defined.
5. Bound response sizes and pagination.
6. Avoid unnecessary subrequests and repeated database queries.
7. Measure again under representative traffic.
8. Keep correctness and access-control tests in the performance suite.

## 8. RUA and DEWAWIBU

- RUA webhook validation and event correctness must not be bypassed by caching dynamic webhook responses.
- Do not cache customer-specific or admin responses in a shared cache.
- DEWAWIBU public feature catalogue and public static resources may be cache candidates after confirming the actual response does not contain account state.
- Do not cache payment, membership entitlement, or private account results without a reviewed cache partitioning and invalidation design.

The 25/23 December 2026 project snapshots do not establish that any of these systems currently use Workers Caching. These are educational recommendations, not deployed features.

## 9. Performance metrics

Track:
- p50/p95/p99 latency.
- Worker CPU time.
- Cache hit/miss/bypass.
- D1 query latency and error rate.
- Queue backlog and oldest message age.
- External provider latency and rate-limit errors.
- Response size.
- Error rate by route and release version.

Use bounded metric labels. Avoid user IDs, emails, phone numbers, and request payload values.

## Official references

- [Workers Cache](https://developers.cloudflare.com/workers/cache/)
- [How the Cache works](https://developers.cloudflare.com/workers/reference/how-the-cache-works/)
- [Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/)
- [Cache keys](https://developers.cloudflare.com/workers/cache/cache-keys/)
- [Workers best practices](https://developers.cloudflare.com/workers/best-practices/)
