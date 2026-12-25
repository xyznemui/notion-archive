# Cloudflare Queues and Event-Driven Architecture

## 1. Why use a Queue?

A webhook often needs to respond quickly, while secondary work may be slower or unreliable. A Queue separates the immediate request path from background processing.

Examples of background work include:

- Creating an internal support timeline event.
- Updating operational metrics.
- Running a bounded classification task.
- Scheduling an approved integration job.
- Writing audit metadata.

A Queue does not make a task automatically safe. It introduces delivery, ordering, retry, duplication, retention, and poison-message concerns that the application must handle.

## 2. Producer and consumer

```mermaid
flowchart LR
    P[Producer Worker] -->|send message| Q[[Queue]]
    Q -->|deliver batch| C[Consumer Worker]
    C --> V{Valid and processable?}
    V -->|yes| DB[(Durable storage)]
    V -->|no / transient failure| R[Retry or quarantine]
```

The producer creates a message that follows a versioned schema. The consumer validates the schema again because the Queue is a trust boundary: producers can change, messages can be replayed, and old messages can outlive a deployment.

## 3. Design a message envelope

A good message envelope is small, versioned, and explicit.

Educational example:

```json
{
  "schemaVersion": 1,
  "eventId": "sha256:example-only",
  "eventType": "support.signal",
  "occurredAt": "2026-12-25T00:00:00.000Z",
  "source": "webhook",
  "data": {
    "category": "processing_status",
    "fieldCount": 4
  }
}
```

This is illustrative data, not a production RUA payload. Avoid placing message bodies, phone numbers, email addresses, access tokens, or unnecessary user identifiers in a Queue message.

A versioned envelope makes it possible to evolve the schema deliberately. Consumers should reject unknown or malformed structures safely rather than guessing.

## 4. Delivery is not the same as exactly-once effects

Distributed systems commonly provide at-least-once delivery semantics: a message may be delivered again after a timeout, retry, or uncertain acknowledgement. Design as if duplicates can happen.

**Idempotent processing** means the same logical event can be processed repeatedly without creating duplicate effects.

A common strategy:

1. Derive a stable event identifier from trusted event identity or canonical content.
2. Enforce uniqueness in durable storage.
3. Perform the state transition transactionally where possible.
4. Acknowledge the message only after the required durable work succeeds.
5. Make external side effects idempotent too, where the provider supports idempotency keys.

Do not rely only on an in-memory cache. It may disappear between invocations or differ across instances.

## 5. Retry strategy

Retry transient failures, not every failure.

| Failure class | Example | Typical handling |
| --- | --- | --- |
| Transient | Temporary database or provider outage | Retry with bounded backoff |
| Rate limited | Provider returns a rate-limit response | Respect retry guidance and cap attempts |
| Invalid payload | Missing required field or unsupported schema | Quarantine; do not retry indefinitely |
| Permanent authorization | Credential revoked or scope missing | Stop repeated calls, alert operator |
| Unknown | Unclassified exception | Bounded retry, record safe diagnostics, then quarantine |

Exponential backoff reduces pressure on a failing dependency. Add jitter when many consumers could retry at once. Set maximum attempts and maximum age so a message cannot loop forever.

## 6. Acknowledge only after durable success

A dangerous sequence is:

1. Receive a message.
2. Acknowledge it.
3. Attempt a database write.
4. The database write fails.

The event may now be lost from the Queue without a durable record.

The safer pattern is to complete the required durable work, then acknowledge. If the write succeeds but acknowledgement fails, the event may be delivered again; idempotency protects against duplicate effects.

## 7. Batch processing

Queue consumers often receive batches. A consumer should:

- Validate each message independently.
- Avoid allowing one malformed message to crash unrelated valid work.
- Use per-message success/failure handling supported by the runtime.
- Keep processing bounded by concurrency and downstream capacity.
- Avoid unbounded fan-out or unlimited provider calls.
- Record correlation IDs and safe failure categories.

Batch size and concurrency are capacity controls. Increasing them can increase throughput, but also raises database and provider load.

## 8. Poison messages and quarantine

A poison message is one that repeatedly fails because of invalid content or a persistent processing problem.

Quarantine should preserve enough safe metadata to investigate:

- Event ID and schema version.
- Failure category and first/last seen time.
- Attempt count.
- Consumer version.
- Sanitized diagnostic code.

Do not store raw customer payloads in quarantine by default. Define retention and deletion rules. A replay process should require validation and should not bypass idempotency.

## 9. Queue operations

Monitor at least:

- Incoming and outgoing message rate.
- Queue backlog and oldest message age.
- Successful and failed batches.
- Retry and quarantine counts.
- Consumer errors and latency.
- Downstream D1 or provider saturation.

A growing backlog can mean a consumer is down, under-provisioned, stuck on retries, or blocked by a downstream dependency. It is not automatically a Queue product failure.

## 10. RUA's two-stage pipeline

The recorded RUA architecture has two Queues:

| Queue | Producer | Consumer | Purpose |
| --- | --- | --- | --- |
| `rua-support-events` | Main webhook | Support Worker | Send privacy-minimized webhook signals for classification and support records |
| `rua-integration-jobs` | Support Worker | Integrations Worker | Process approved, allowlisted asynchronous jobs |

The first Queue separates webhook ingress from support operations. The second separates support decisions from provider execution.

The Integrations Worker was recorded in dry-run mode with provider adapters disabled. A registry entry is not proof of an active integration.

## 11. Practice checklist

- [ ] Message schema has a version.
- [ ] Required fields and types are validated by the consumer.
- [ ] Payload contains only the minimum required data.
- [ ] Event ID is stable and uniqueness is enforced durably.
- [ ] Processing is safe when the same message arrives twice.
- [ ] Acknowledgement follows durable success.
- [ ] Retry policy is bounded and failure-aware.
- [ ] Poison messages are quarantined.
- [ ] Backlog, age, failures, and retries are observable.
- [ ] Replay is controlled and idempotent.

## Official references

- [Cloudflare Queues](https://developers.cloudflare.com/queues/)
- [Queue producers](https://developers.cloudflare.com/queues/configuration/javascript-apis/)
- [Queue consumers](https://developers.cloudflare.com/queues/configuration/javascript-apis/#consumer)
- [Queue delivery guarantees](https://developers.cloudflare.com/queues/reference/delivery-guarantees/)
