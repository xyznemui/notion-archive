# Cloudflare Workers KV — Storage, Caching, and Consistency

## 1. What KV is for

Workers KV is a globally distributed key-value storage service designed for read-heavy access patterns. It is useful when an application needs to retrieve configuration, cached responses, small reference values, or other data that does not require a globally synchronous transaction on every write.

KV is not a relational database. It does not replace D1 for relational records, and it should not be treated as an atomic lock service.

## 2. Mental model

A Worker calls a named KV binding. The platform handles storage and distribution. Reads may be served from locations that do not immediately reflect the latest write.

```mermaid
flowchart LR
    W1[Worker in region A] --> KV[(KV namespace)]
    W2[Worker in region B] --> KV
    W1 -->|write| KV
    KV -. propagation delay .-> W2
```

Design for the consistency guarantees documented by Cloudflare, not for the behavior observed in one quick local test.

## 3. Good and poor use cases

| Use case | Fit | Reason |
| --- | --- | --- |
| Cache a public feature description | Good | Read-heavy and can tolerate refresh delay |
| Store a non-sensitive public configuration snapshot | Good | Fast lookup, controlled expiration |
| Cache a public provider directory | Good | Rebuildable reference data |
| Enforce a one-time global lock | Poor | Needs stronger coordination semantics |
| Deduplicate concurrent webhook side effects | Poor by itself | A KV read-then-write sequence is not an atomic compare-and-set |
| Store relational support cases | Poor | Use a database designed for structured records |
| Store secrets | Not a substitute | Use dedicated secret bindings |

## 4. Key design

Keys are part of your data model. Use a consistent namespace convention:

- `catalog:v1:item:<opaque-id>`
- `cache:v2:public:plans`
- `config:v1:feature-flags`

Avoid placing email addresses, phone numbers, names, tokens, or message content in keys. Keys can appear in logs and operational views.

Use versioned prefixes when the value format changes. This allows a gradual transition without misreading older values.

## 5. TTL and cache invalidation

Set a deliberate expiration for rebuildable data. A TTL is not the same as deletion from all caches at the exact same instant. Understand propagation and read consistency before using KV for security-sensitive revocation.

For user permissions, account status, or credentials, choose storage and checks that meet the required freshness. A stale allow decision can become a security incident.

## 6. Cache-aside pattern

A common pattern:

1. Read the cache.
2. If a valid value exists, return it.
3. Otherwise read the source of truth.
4. Store a safe, bounded cache value with a TTL.
5. Return the source result.

Do not let cache failure silently become authorization success. If the source of truth is unavailable, define whether the operation should fail closed, serve stale public content, or use a fallback.

## 7. KV in the RUA project

The project record lists an existing KV namespace used as part of webhook deduplication/protection. That does not mean KV alone provides atomic exactly-once processing. The architecture also records MessageGuard and CustomerStore Durable Object bindings.

When maintaining RUA:

- Preserve the existing KV binding and namespace.
- Inspect current code to understand which keys and TTLs are used.
- Verify concurrency behavior in the Durable Object or database path.
- Do not replace a guard with a simple KV get/put sequence.
- Never store raw customer messages or credentials in KV without an explicit reviewed requirement.

## 8. Operational checks

- Monitor storage errors and unexpected misses.
- Keep key cardinality bounded.
- Set TTLs for temporary cache entries.
- Version serialized value schemas.
- Have a cache-warming or rebuild path.
- Treat KV as a cache where possible, not the only durable copy of important business records.
- Test cache invalidation and stale reads.

## Official references

- [Workers KV](https://developers.cloudflare.com/kv/)
- [KV consistency](https://developers.cloudflare.com/kv/concepts/how-kv-works/)
- [KV limits](https://developers.cloudflare.com/kv/platform/limits/)
