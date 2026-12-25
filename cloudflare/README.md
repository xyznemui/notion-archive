# Cloudflare Learning & Infrastructure Hub

A practical learning library built around the RUA architecture. Start with the learning path if you are new to Cloudflare, or open a focused guide when you need a specific topic.

> **Scope and accuracy:** RUA resource names and status notes refer to a 25 December 2026 Notion snapshot. They are not a live audit. Tutorials explain general concepts and must be checked against current Cloudflare documentation before implementation.

## Learning dashboard

| Level | Guide | What you will learn |
| --- | --- | --- |
| Beginner | [Learning path](learning-path.md) | A structured route from first concepts to system maintenance |
| Beginner | [Workers fundamentals](workers-fundamentals.md) | HTTP lifecycle, bindings, environments, and deployment concepts |
| Beginner → Intermediate | [Queues and event-driven design](queues-and-events.md) | Producers, consumers, schemas, retries, idempotency, and quarantine |
| Intermediate | [D1 data layer](d1-data-layer.md) | SQL, schema design, migrations, indexes, transactions, and retention |
| Intermediate | [Security model](security-model.md) | Webhook verification, Access, authorization, secrets, and privacy |
| Intermediate → Advanced | [Observability and troubleshooting](observability-and-troubleshooting.md) | Logs, metrics, traces, health checks, incident diagnosis |
| Practical | [Hands-on labs](learning-labs.md) | Ten exercises using synthetic data and non-production resources |
| Reference | [Glossary](glossary.md) | Cloudflare and distributed-systems vocabulary |

## RUA architecture and operations

- [RUA platform architecture](rua-platform.md) — Workers, Queues, D1, bindings, event flow, and responsibilities.
- [Operations and security checklist](operations.md) — administrative access, production release safeguards, privacy, and verification.
- [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md) — broader project context.
- [Original Notion source export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md) — chronological source record.

## Recommended route

```mermaid
flowchart TD
    A[Start: understand the system] --> B[Workers fundamentals]
    B --> C[Queues and event-driven design]
    C --> D[D1 data layer]
    D --> E[Security model]
    E --> F[Observability and troubleshooting]
    F --> G[Hands-on labs]
    G --> H[Operations and release review]
```

## What this library covers

### Compute
Workers receive HTTP requests, Queue batches, and scheduled events. Bindings expose controlled access to other platform resources.

### Messaging
Queues decouple a fast ingress path from background processing. Consumers must handle duplicate delivery, bounded retries, schema evolution, and poison messages.

### Data
D1 stores structured operational records. Schema migrations, indexes, transactions, retention, and data minimization are part of application design.

### Security
Webhook signatures, Cloudflare Access, application authorization, least privilege, secret management, and privacy-safe logging protect the system's trust boundaries.

### Operations
Health checks, metrics, logs, traces, synthetic tests, release verification, and rollback planning help maintain reliability.

## RUA resource map

| Resource | Name | Learning topic |
| --- | --- | --- |
| Main Worker | `rua-wa-webhook` | HTTP ingress and webhook validation |
| Support Worker | `rua-support-worker` | Queue consumer and support processing |
| Integration Worker | `rua-integrations-worker` | Guarded background jobs |
| Queue | `rua-support-events` | Event decoupling |
| Queue | `rua-integration-jobs` | Asynchronous job processing |
| D1 | `rua-support-data` | Durable sidecar records |

## Safety boundary

Do not use production credentials or customer data for tutorials. Do not deploy experimental code to production, alter WhatsApp coexistence, or enable provider adapters as part of learning. The recorded RUA integration sidecar is in dry-run mode; a provider name in the registry is not proof of a working integration.

## Official Cloudflare references

- [Workers](https://developers.cloudflare.com/workers/)
- [Workers runtime APIs](https://developers.cloudflare.com/workers/runtime-apis/)
- [Queues](https://developers.cloudflare.com/queues/)
- [D1](https://developers.cloudflare.com/d1/)
- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
