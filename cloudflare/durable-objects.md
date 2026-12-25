# Durable Objects — Stateful Coordination for Workers

## 1. Why Durable Objects exist

Most Worker invocations should be treated as independently scalable requests. Some problems, however, need a single coordination point for a particular logical identity: a room, a customer session, a rate-limit bucket, or a serialized workflow.

Durable Objects provide addressable objects with persistent storage and coordination semantics. A design routes related operations to the same object identity so the object can serialize access to its state.

## 2. Object identity

A Durable Object namespace creates object IDs. Applications derive or select IDs to route related requests to the same object.

```mermaid
flowchart TD
    R1[Request for session A] --> N[Durable Object namespace]
    R2[Another request for session A] --> N
    R3[Request for session B] --> N
    N --> A[Object A — session A]
    N --> B[Object B — session B]
```

Choose object identity carefully. It controls which operations share coordination and can affect load distribution. A single hot identity can become a bottleneck.

## 3. When to use Durable Objects

| Requirement | Typical fit |
| --- | --- |
| Serialize concurrent updates to one logical session | Durable Object |
| Maintain a strongly coordinated per-customer workflow | Durable Object |
| Schedule per-object alarms | Durable Object |
| Read-heavy, eventually consistent public cache | KV |
| Relational records and joins | D1 |
| Large unstructured files | R2 |
| Async fan-out and buffering | Queues |

Do not choose Durable Objects simply because they are available. Select storage based on consistency, access pattern, scale, and recovery requirements.

## 4. State and storage

A Durable Object can keep in-memory state for the current instance and durable state in its storage backend. In-memory fields are not a durable source of truth.

Important practices:

- Rebuild in-memory caches from durable state.
- Treat object eviction and restart as normal.
- Use explicit schema versions for persisted data.
- Handle storage failures.
- Design migrations for the specific Durable Object storage type.
- Avoid storing unnecessary customer content.

Cloudflare supports different storage options for Durable Objects. Confirm which storage backend the namespace uses before applying migration or SQL assumptions.

## 5. Concurrency and correctness

A Durable Object can serialize operations for its identity, but the application still needs correct state transitions.

For a state update:
1. Validate the request.
2. Load the current state.
3. Check the expected transition.
4. Write the new state durably.
5. Return the result only after success.
6. Record a safe audit event if required.

Define behavior for duplicate requests, retries, stale updates, and partial failures.

## 6. Alarms and scheduled work

Durable Object alarms can schedule later work associated with an object. Alarm handlers should be idempotent because a failed handler may be retried. The handler should:

- Persist enough state to resume.
- Avoid unbounded work.
- Schedule the next alarm deliberately.
- Log sanitized failure categories.
- Avoid sending duplicate external side effects.

## 7. Migrations and namespace preservation

Durable Object class names, namespace IDs, storage backend, and migration history are production-critical.

Before changing them:
- Read the active Wrangler configuration and Cloudflare dashboard.
- Inspect all existing migration tags and class exports.
- Understand whether the object uses SQLite or another storage model.
- Test upgrades against a disposable environment.
- Preserve old classes and namespaces when required by the migration plan.
- Do not infer production state from a local ZIP alone.

A code rollback may not reverse a storage migration. Database and object schema compatibility must be planned independently.

## 8. RUA application

The RUA project record names two existing Durable Object classes:

- `CustomerStore`
- `MessageGuard`

They are part of the main webhook's existing state and protection architecture. Preserve their namespaces and migration history. This public guide intentionally omits namespace IDs and account-specific identifiers.

The exact guarantees depend on the deployed source and storage schema. Do not claim a particular lock, exactly-once, or cross-customer isolation guarantee without reviewing the implementation and its tests.

## 9. Testing checklist

- [ ] Two concurrent requests for the same logical identity are handled correctly.
- [ ] Different identities do not share state accidentally.
- [ ] Restart/eviction does not lose durable state.
- [ ] Alarm retry does not duplicate side effects.
- [ ] Migration works from the previous deployed schema.
- [ ] Failed writes do not produce success responses.
- [ ] Logs do not expose customer data or secrets.
- [ ] Namespace and class bindings match the intended environment.

## Official references

- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Durable Object storage](https://developers.cloudflare.com/durable-objects/api/storage-api/)
- [SQLite-backed Durable Objects](https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/)
- [Durable Object migrations](https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/)
