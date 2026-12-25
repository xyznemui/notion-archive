# Cloudflare D1 — Data Layer Guide

## 1. What is D1?

Cloudflare D1 is a managed SQL database built on SQLite semantics and designed to work with Workers. A Worker accesses a D1 database through a configured binding.

Use D1 for structured records that need relational queries, constraints, indexes, and transactions. Do not treat it as a generic cache or as a replacement for every storage product.

## 2. Where D1 sits in RUA

The recorded RUA sidecars use the database `rua-support-data` for event, case, audit, and job records.

```mermaid
flowchart LR
    Q1[[rua-support-events]] --> SW[Support Worker]
    SW --> D1[(rua-support-data)]
    SW --> Q2[[rua-integration-jobs]]
    Q2 --> IW[Integrations Worker]
    IW --> D1
```

The main webhook's existing customer/session storage bindings are separate from this sidecar D1 inventory. Do not assume every RUA record is stored in the same database.

## 3. Schema design basics

A relational table should have:

- A primary key.
- Explicit data types and constraints.
- A uniqueness rule for idempotency where needed.
- Timestamps with a documented timezone convention.
- Indexes based on real query patterns.
- A retention and deletion policy.

Illustrative schema only:

```sql
CREATE TABLE IF NOT EXISTS event_log (
  event_id TEXT PRIMARY KEY,
  schema_version INTEGER NOT NULL,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  received_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_event_log_received_at
ON event_log(received_at);
```

This is a learning example, not a migration for the production RUA database. Never apply it to production without inspecting the real schema and migration history.

## 4. Query through a binding

A conceptual Worker example:

```js
export default {
  async fetch(request, env) {
    const result = await env.DB
      .prepare("SELECT event_id, status FROM event_log ORDER BY received_at DESC LIMIT ?")
      .bind(20)
      .all();

    return Response.json({ results: result.results });
  }
};
```

The `DB` binding must be configured for the target environment. Use parameter binding for values; do not concatenate untrusted input into SQL strings.

For public endpoints, enforce authentication/authorization, pagination limits, response minimization, and rate limits before exposing database results.

## 5. Migrations

A migration is a versioned, repeatable description of a schema change.

Good migration practice:

1. Inspect the current production schema and migration history.
2. Write a forward migration with a clear purpose.
3. Test it against a disposable copy or staging database.
4. Check old and new application versions for compatibility.
5. Back up or otherwise establish a recovery plan.
6. Apply through the approved release process.
7. Verify schema and application behavior.
8. Record the migration identifier and outcome.

Avoid destructive changes in the same release that introduces new code unless the rollout strategy guarantees compatibility. Prefer expand-and-contract changes: add new structures, deploy compatible code, migrate data, then remove old structures in a later release.

## 6. Transactions and idempotency

When several database writes represent one logical state transition, use a transaction where supported. A uniqueness constraint can prevent two concurrent consumers from creating the same logical event.

A typical conceptual sequence:

- Attempt to insert the event using a unique event ID.
- If the row already exists, treat it as a duplicate.
- If it is new, write related records consistently.
- Commit the transaction.
- Acknowledge the Queue message after durable success.

The exact API and transaction pattern should follow current D1 documentation and the project's implementation.

## 7. Indexes and query performance

Indexes speed up reads for selected access patterns but increase storage and write work. Add indexes based on measured queries, not guesswork.

Ask:

- Which fields are used in WHERE clauses?
- Which fields are used for sorting?
- Are queries bounded with LIMIT?
- Is pagination stable?
- Does an index duplicate another index?
- Does the query return sensitive columns that the caller does not need?

Inspect query plans and test with representative data sizes.

## 8. Data lifecycle and privacy

For every table, document:

- Purpose and data owner.
- Whether it contains personal or sensitive data.
- Retention duration.
- Deletion behavior.
- Backup and recovery expectations.
- Who can query or mutate it.
- Whether data is replicated to logs, analytics, or external providers.

For RUA's sidecar pipeline, the recorded design minimizes Queue payloads and stores operational metadata. Do not add raw message bodies or customer contact details without a specific privacy review and a documented need.

## 9. Common mistakes

| Mistake | Consequence | Better practice |
| --- | --- | --- |
| Running schema changes without inspecting current state | Migration conflict or outage | Read migration history and test first |
| Building SQL from user input | SQL injection | Use prepared statements and bound parameters |
| No unique event key | Duplicate records | Add a durable uniqueness constraint |
| Unbounded list endpoint | High load and data exposure | Pagination, limits, authorization |
| Deleting rows without retention plan | Audit gaps or broken references | Define lifecycle and dependencies |
| Assuming rollback reverses a migration | Schema and code mismatch | Plan backward compatibility and recovery |

## Official references

- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [D1 Worker API](https://developers.cloudflare.com/d1/worker-api/)
- [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
- [D1 SQL API](https://developers.cloudflare.com/d1/sql-api/)
