# Cloudflare Learning Path — From Beginner to Maintainer

A practical curriculum for learning the Cloudflare platform through the documented RUA architecture. It is written for readers who may be new to Workers, event-driven systems, and production operations.

> **Learning rule:** understand the platform with examples first. Do not copy a production configuration, expose credentials, or deploy to a live account as a first exercise.

## Who this guide is for

- Beginners learning serverless and edge computing.
- Developers who want to understand Workers, Queues, and D1.
- Maintainers who need to read an existing Cloudflare deployment safely.
- Reviewers who need to distinguish documented capability from verified production behavior.

## Learning outcomes

After completing the path, you should be able to:

1. Explain what an edge Worker does and how a request reaches it.
2. Describe the difference between synchronous HTTP handling and asynchronous Queue processing.
3. Explain how a Worker accesses D1 through a binding.
4. Recognize secrets, bindings, environment variables, and service bindings.
5. Design idempotent event consumers and bounded retry behavior.
6. read health signals and logs without confusing them with end-to-end proof.
7. Plan a safe release, test, verification, and rollback.
8. Explain why RUA and DEWAWIBU WEB are separate security and deployment boundaries.

## Recommended sequence

| Stage | Topic | Read | Practice | You are ready when… |
| --- | --- | --- | --- | --- |
| 0 | System orientation | [RUA architecture](rua-platform.md) | Draw the system from memory | You can name each Worker, Queue, and database |
| 1 | Edge and Workers | [Workers fundamentals](workers-fundamentals.md) | Trace an HTTP request | You can explain request, response, and binding |
| 2 | Event-driven design | [Queues guide](queues-and-events.md) | Design an event envelope | You can explain retry and idempotency |
| 3 | Data layer | [D1 guide](d1-data-layer.md) | Sketch a table and query lifecycle | You can explain schema, migration, and retention |
| 4 | Security | [Security guide](security-model.md) | Threat-model a webhook | You can identify trust boundaries |
| 5 | Operations | [Observability and troubleshooting](observability-and-troubleshooting.md) | Diagnose sample symptoms | You can distinguish symptom from cause |
| 6 | Release engineering | [Operations guide](operations.md) | Write a release checklist | You can verify a deployment without guessing |
| 7 | Applied practice | [Hands-on labs](learning-labs.md) | Complete the exercises locally or in a sandbox | You can explain your test evidence |

## Core mental model

Think of the system as three layers:

1. **Ingress:** the main webhook accepts an external request, validates it, and performs the synchronous work that must happen immediately.
2. **Asynchronous processing:** a Queue separates the request path from slower support and integration work.
3. **Persistence and operations:** D1 stores durable sidecar records; logs, health routes, and audit records help operators understand what happened.

This separation helps prevent a slow external integration from holding open a webhook request. It also creates new responsibilities: event schemas, duplicate delivery, retry safety, poison messages, and retention.

## Essential vocabulary

- **Worker:** code executed by Cloudflare's runtime in response to events such as HTTP requests, Queue batches, or scheduled triggers.
- **Binding:** a named capability made available to a Worker, such as a Queue producer, D1 database, KV namespace, or another Worker.
- **Queue producer:** the component that publishes a message.
- **Queue consumer:** the component that receives a batch and acknowledges or retries messages.
- **Idempotency:** the property that repeating an operation does not create a second logical effect.
- **Dead-letter handling / quarantine:** isolation of messages that cannot be processed safely after bounded attempts.
- **Migration:** a controlled schema change applied to a database.
- **Observability:** evidence from logs, metrics, traces, health checks, and audit records.
- **Rollback:** returning traffic or code to a known-good version while considering database compatibility.

## Study the RUA example

Use the [platform architecture](rua-platform.md) as a map. Follow one synthetic event:

1. Meta sends a webhook request to `rua-wa-webhook`.
2. The main Worker validates the request and applies deduplication.
3. After normal processing, it emits a minimized operational event to `rua-support-events`.
4. `rua-support-worker` validates and classifies the event.
5. Support state and audit metadata are written to `rua-support-data`.
6. If an approved background action is needed, Support Worker creates a job in `rua-integration-jobs`.
7. `rua-integrations-worker` handles the job under its dry-run and provider allowlist rules.

The event path is separate from the customer reply path. Meta Business Agent remains the primary responder in the recorded architecture.

## How to learn without risking production

- Read configuration before editing it.
- Use a local project or isolated sandbox for experiments.
- Use synthetic payloads with fake identifiers and no customer content.
- Never paste secrets into shell history, issue comments, logs, or public commits.
- Never run destructive SQL against production while learning.
- Do not alter webhook subscriptions, WhatsApp coexistence, or production traffic as a tutorial exercise.
- Record what was tested, the environment, timestamp, result, and limitations.

## Knowledge checks

You should be able to answer these without looking:

1. Why should webhook validation happen before enqueueing?
2. Why can a Queue deliver the same logical message more than once?
3. Why is an idempotency key useful even when a producer attempts deduplication?
4. What happens if a consumer acknowledges a message before its database write succeeds?
5. Why should a Queue payload avoid customer message bodies?
6. Why is a green health endpoint not proof that a provider integration works?
7. Why must a database migration be considered during rollback?

Suggested answers and practical exercises are in [Hands-on labs](learning-labs.md).

## Official references

- [Cloudflare Workers documentation](https://developers.cloudflare.com/workers/)
- [Workers runtime APIs](https://developers.cloudflare.com/workers/runtime-apis/)
- [Cloudflare Queues](https://developers.cloudflare.com/queues/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

Use official documentation for current limits, syntax, pricing, and product behavior. This repository's architecture notes are project-specific snapshots, not a replacement for current vendor documentation.
