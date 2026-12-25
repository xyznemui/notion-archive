# Reliability Patterns for Worker-Based Systems

## 1. Reliability is an end-to-end property

A service is not reliable merely because its Worker responds with HTTP 200. Reliability includes request authentication, data correctness, Queue delivery, durable writes, customer-facing outcomes, and safe recovery.

Define the behavior the system promises before selecting a Cloudflare product.

## 2. Failure domains

```mermaid
flowchart TD
    META[Meta / upstream] --> EDGE[Worker ingress]
    EDGE --> Q[Queue]
    Q --> C[Consumer Worker]
    C --> DB[D1 / Durable storage]
    C --> EXT[External provider]
    DB --> OBS[Observability and audit]
    EXT --> OBS
```

Each boundary can fail independently. A good architecture can isolate some failures but cannot remove all dependencies.

## 3. Timeouts and bounded work

Every outbound dependency should have a defined timeout or cancellation strategy. Avoid an unbounded wait on a provider call.

For each unit of work, define:
- Maximum input size.
- Maximum records processed.
- Maximum downstream calls.
- Maximum retry attempts.
- Maximum execution duration.
- Maximum expected response size.

Bounded work protects the Worker, Queue consumer, database, and provider from overload.

## 4. Backpressure

Backpressure prevents producers or consumers from overwhelming downstream systems.

Signals include:
- Queue backlog growth.
- Increasing age of the oldest message.
- Increasing retry rate.
- D1 latency or errors.
- Provider 429/5xx responses.
- Worker error rate.

Possible responses:
- Reduce concurrency.
- Delay retries.
- Pause non-essential tasks.
- Reject low-priority work.
- Serve cached public data.
- Isolate unhealthy provider integrations.

Do not simply raise concurrency when a Queue backlog grows. First identify whether the bottleneck is CPU, database capacity, or a downstream provider.

## 5. Idempotency at every side-effect boundary

Idempotency needs to cover:
- Webhook event persistence.
- Queue consumer processing.
- Support case creation.
- Integration job creation.
- External write operations.
- Marketing or customer message sends.

A stable event ID can prevent duplicate database inserts, but it does not automatically prevent duplicate external sends. Use provider-supported idempotency keys and durable send-state tracking where appropriate.

## 6. Circuit breaking and provider isolation

A provider that repeatedly fails should not stall unrelated work.

A circuit breaker can:
- Track repeated failures.
- Temporarily stop calls to an unhealthy dependency.
- Allow a controlled recovery probe.
- Restore normal calls when health recovers.

Circuit state needs durable or appropriately coordinated storage if multiple Worker instances must share it. Do not implement a distributed circuit breaker with an uncoordinated in-memory variable.

## 7. Graceful degradation

Define what the service can still do during dependency failure.

Examples:
- Public documentation can remain readable when an analytics provider is unavailable.
- A support event can be recorded for later triage if optional enrichment fails.
- A non-critical external sync can be delayed.
- A customer-facing response path should not report a false success when its required operation failed.

Clearly separate essential and optional dependencies.

## 8. Recovery and backups

For each data store, document:
- Backup or export strategy.
- Recovery point objective (RPO).
- Recovery time objective (RTO).
- Restore procedure.
- Data validation after restore.
- Who can approve and execute recovery.
- How to avoid replaying stale messages after a restore.

A backup that has never been restored is an assumption, not verified recovery capability.

## 9. RUA-specific reliability concerns

The recorded RUA architecture has a main webhook, two Queue consumers, a D1 sidecar store, and existing Durable Object/KV bindings.

Important checks:
- Main webhook must remain the only Meta callback entry point.
- Queue publication must be handled as a critical handoff.
- Duplicate Queue delivery must not create duplicate support records.
- D1 quarantine writes must succeed before a poison event is treated as safely isolated.
- If no Cloudflare DLQ is configured, understand what happens when maximum retries are reached: Cloudflare documents that messages are deleted after the retry limit unless a dead-letter queue is configured.
- A D1 quarantine record is not a substitute for a Cloudflare DLQ unless the consumer's code and acknowledgement ordering prove that the record is committed before message acknowledgement/final failure.
- Provider execution must remain disabled until adapter and credential reviews are complete.

This DLQ/quarantine point is a specific design review item, not evidence that messages have been lost.

## 10. Reliability review checklist

- [ ] Every external dependency has a timeout.
- [ ] Work per invocation and per batch is bounded.
- [ ] Queue retries are bounded.
- [ ] Poison messages have a tested recovery path.
- [ ] Idempotency covers durable writes and external side effects.
- [ ] Backpressure behavior is defined.
- [ ] Non-critical provider failures are isolated.
- [ ] Critical state has a backup and restore procedure.
- [ ] Restore is tested.
- [ ] Health and business-success signals are distinct.

## Official references

- [Cloudflare Queues retries and batching](https://developers.cloudflare.com/queues/configuration/batching-retries/)
- [Cloudflare Queues dead-letter queues](https://developers.cloudflare.com/queues/configuration/dead-letter-queues/)
- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
