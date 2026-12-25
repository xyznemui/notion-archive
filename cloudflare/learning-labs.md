# Hands-on Cloudflare Learning Labs

These labs are designed to teach architecture and operational reasoning without touching RUA production resources. Use a disposable account or local mock project, synthetic data, and non-production credentials only.

## Lab 1 — Map a Worker request

**Goal:** understand the HTTP lifecycle.

1. Read [Workers fundamentals](workers-fundamentals.md).
2. Draw the client → edge → Worker → binding → response flow.
3. Identify which parts are external and which are internal.
4. Add a health route to a local example Worker.
5. Test GET and an unsupported HTTP method.

**Evidence to record:** route, method, expected status, actual status, and test environment.

**Pass condition:** you can explain why a health route should not expose secrets or customer data.

## Lab 2 — Design a safe webhook envelope

**Goal:** practice schema design and data minimization.

Create a synthetic JSON event with:
- Schema version.
- Opaque event ID.
- Event type.
- Timestamp.
- Source.
- Minimal operational fields.

Do not use a real phone number, customer name, access token, or message body.

**Questions:**
1. Which fields are mandatory?
2. What happens when a field is missing?
3. How does the consumer handle a future schema version?
4. Which fields could identify a person and should be removed?

**Pass condition:** another developer can validate the event without needing private customer content.

## Lab 3 — Make a consumer idempotent

**Goal:** understand duplicate delivery.

1. Define a stable event ID.
2. Add a unique constraint in a disposable SQLite/D1 test database.
3. Process the same synthetic event twice.
4. Confirm only one logical event record is created.
5. Simulate a write failure and explain why acknowledgement must not happen first.

**Pass condition:** duplicate delivery does not create a duplicate logical effect.

## Lab 4 — Classify failures

**Goal:** design retry rules.

For each simulated error, classify it as transient, rate-limited, invalid, authorization-related, or unknown:

- Temporary database unavailable.
- Malformed JSON.
- Provider returns a rate-limit response.
- Provider credential revoked.
- Consumer crashes before a database commit.

Write down whether to retry, quarantine, or alert an operator. Include a maximum attempt count and a reason.

**Pass condition:** no failure class can retry forever.

## Lab 5 — Model a two-Queue pipeline

**Goal:** understand RUA's separation of concerns.

Draw the flow:

`Webhook → Support Events Queue → Support Worker → Integration Jobs Queue → Integrations Worker`

For each boundary, specify:
- Producer and consumer.
- Message schema version.
- Data allowed in the payload.
- Idempotency key.
- Retry policy.
- Quarantine behavior.
- Observable success signal.

**Pass condition:** the system can be explained without claiming that a provider registry entry is a live integration.

## Lab 6 — Build a D1 migration plan

**Goal:** practice safe schema evolution.

1. Create a disposable database.
2. Add a simple event table.
3. Add an index based on a real query pattern.
4. Write a forward migration.
5. Test the migration from a clean database and a database with existing rows.
6. Describe how the previous application version behaves during rollout.

**Pass condition:** the migration is repeatable, tested, and has a compatibility/recovery plan.

## Lab 7 — Threat-model an admin route

**Goal:** identify authorization gaps.

For a hypothetical admin route, document:
- Who can access it?
- What actions can it perform?
- Which inputs are untrusted?
- How are inputs validated?
- What is logged?
- Which secrets are used?
- What happens if authorization fails?

**Pass condition:** Cloudflare Access and application-level authorization are treated as separate controls.

## Lab 8 — Diagnose a growing Queue backlog

**Goal:** use evidence rather than guessing.

Scenario: Queue backlog is growing and the oldest message age is increasing.

Investigate in this order:
1. Is the consumer deployed and healthy?
2. Are messages being received?
3. Are validation errors increasing?
4. Is D1 available and responsive?
5. Are retries rising?
6. Is concurrency appropriate for downstream capacity?
7. Is a provider or other dependency slowing the consumer?

**Pass condition:** the proposed fix addresses the failing layer and does not simply increase concurrency without checking capacity.

## Lab 9 — Write a release verification record

**Goal:** distinguish deploy success from production correctness.

Prepare a release record with:
- Commit and artifact identity.
- Target environment.
- Test commands and results.
- Dry-run result.
- Binding and migration review.
- Deployment identifier.
- Traffic allocation.
- Health response.
- Smoke-test evidence.
- Known limitations.
- Rollback plan.

**Pass condition:** every claim is backed by a recorded result, and staging is not described as production.

## Lab 10 — Explain RUA to a new maintainer

**Goal:** test system understanding.

Write a one-page explanation that covers:
- Why there is one Meta webhook entry point.
- Why Meta Business Agent is the primary customer responder.
- What each Worker does.
- Why there are two Queues.
- What D1 stores.
- Why Queue payloads are minimized.
- Why provider adapters remain disabled in the recorded snapshot.
- Which operational state must be checked live.

**Pass condition:** a new maintainer can identify the system boundaries and the highest-risk changes.

## Completion rubric

| Level | Evidence |
| --- | --- |
| Beginner | Can explain Worker, binding, Queue, D1, and secret concepts |
| Practitioner | Can design a versioned event schema and idempotent consumer |
| Maintainer | Can reason about migrations, retries, Access, logs, and deployment verification |
| Reviewer | Can challenge unsupported claims and identify security/privacy gaps |

## Safety rules

- Do not use RUA production tokens or customer data in these labs.
- Do not deploy experimental code to production.
- Do not change Meta webhook subscriptions or WhatsApp coexistence.
- Do not run destructive database commands against production.
- Do not enable provider adapters as part of learning exercises.
- Use current official Cloudflare documentation for API syntax and platform limits.
