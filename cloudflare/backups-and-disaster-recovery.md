# Backups and Disaster Recovery for Workers Applications

## 1. Recovery is a design requirement

Backups are useful only when they can be restored and the application can operate against the restored data. A backup plan should specify:

- What data is included.
- What is not included.
- Backup or history retention.
- Recovery Point Objective (RPO): acceptable data-loss window.
- Recovery Time Objective (RTO): target time to restore service.
- Authorized restore operator.
- Validation after restore.
- How to prevent old events or jobs from replaying unsafely.

## 2. Data sources to inventory

A Cloudflare application may store state in several independent places:

| Product | What to consider |
| --- | --- |
| D1 | Database snapshots/history, exports, migration compatibility |
| Durable Objects | Storage backend, namespace/class identity, migration and restore options |
| KV | Rebuildability, export strategy, propagation, TTL |
| R2 | Object versioning/lifecycle, inventory, metadata consistency |
| Queues | Retention, retry, DLQ, replay and message age |
| Secrets | Credential inventory, rotation, recovery procedure, not ordinary backup export |
| External provider | Remote writes and provider-side records outside Cloudflare |

Do not assume that backing up D1 also backs up KV, R2, Queues, or Durable Object state.

## 3. D1 Time Travel

Cloudflare's D1 Time Travel documentation, updated 8 December 2026, describes point-in-time recovery:
- 7 days of history on Workers Free.
- 30 days on Workers Paid.
- Time Travel is enabled by default for supported databases.
- Availability depends on the database storage subsystem.
- Older alpha databases use a different snapshot-based backup API.
- Restore overwrites the database in place and is destructive.

Before any restore:
1. Inspect the database version/storage subsystem.
2. Identify the correct timestamp or bookmark.
3. Confirm the database and environment.
4. Capture the current state or export if possible.
5. Coordinate application downtime or writes.
6. Execute only through an authorized recovery procedure.
7. Validate schema, critical rows, indexes, and application behavior.
8. Prevent stale Queue jobs from reapplying operations unexpectedly.

Do not run restore commands against RUA or DEWAWIBU production as a learning exercise.

## 4. Recovery plan for a multi-component app

```mermaid
flowchart TD
    INCIDENT[Incident detected] --> SCOPE[Identify affected component and data]
    SCOPE --> STOP[Stop or limit unsafe writes]
    STOP --> SELECT[Choose recovery point and source]
    SELECT --> RESTORE[Restore in approved environment]
    RESTORE --> VALIDATE[Validate schema and business data]
    VALIDATE --> REPLAY{Safe events/jobs to replay?}
    REPLAY -->|Yes| CONTROLLED[Controlled idempotent replay]
    REPLAY -->|No| RESUME[Resume normal processing]
    CONTROLLED --> RESUME
    RESUME --> MONITOR[Monitor and document recovery]
```

## 5. Queue recovery and replay

Queue messages may expire, retry, or be sent to a DLQ depending on configuration. Document the actual behavior at maximum retries. When replaying messages:
- Preserve the original event identity.
- Ensure consumer idempotency is active.
- Decide whether external writes already happened.
- Avoid duplicate customer notifications or provider actions.
- Record replay actor, time, range, and result.

A D1 quarantine record is not automatically equivalent to a native Queue DLQ. Verify that quarantine writes are durable before message acknowledgement or retry exhaustion.

## 6. Secrets and access recovery

Credentials should not be copied into repository backups. Maintain an inventory of:
- Secret name and owning service.
- Provider/account owner.
- Scope and expiry.
- Rotation path.
- Revocation path.
- Recovery administrator.

If secrets are exposed, rotate/revoke rather than trying to restore an old compromised value.

## 7. Restore tests

A restore test should verify:
- Data completeness within stated RPO.
- Schema and migration correctness.
- Application read/write behavior.
- Access control and secret references.
- Queue replay safety.
- Object and metadata consistency.
- Observability and alerting.
- Runbook clarity and operator access.

Record restore duration and actual data loss. Update RPO/RTO assumptions with evidence.

## 8. RUA and DEWAWIBU boundary

The RUA and DEWAWIBU projects have separate Worker and database boundaries. Never restore one project's database into the other project's environment. Do not claim a backup or restore capability is configured without a live check.

## Official references

- [D1 Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/)
- [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
- [Cloudflare Queues retries and dead-letter queues](https://developers.cloudflare.com/queues/configuration/batching-retries/)
- [R2 object storage](https://developers.cloudflare.com/r2/)
