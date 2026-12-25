# Cloudflare Learning & Infrastructure Hub

A practical learning library built around the RUA architecture. Start with the learning path if you are new to Cloudflare, or open a focused guide when you need a specific topic.

> **Scope and accuracy:** RUA resource names and status notes refer to a 25 December 2026 Notion snapshot. They are not a live audit. Tutorials explain general concepts and must be checked against current Cloudflare documentation before implementation.

## Learning dashboard

| Level | Guide | What you will learn |
| --- | --- | --- |
| Beginner | [Learning path](learning-path.md) | A structured route from first concepts to system maintenance |
| Beginner | [Workers fundamentals](workers-fundamentals.md) | HTTP lifecycle, bindings, environments, and deployment concepts |
| Beginner → Intermediate | [Queues and event-driven design](queues-and-events.md) | Producers, consumers, schemas, retries, idempotency, DLQs |
| Intermediate | [D1 data layer](d1-data-layer.md) | SQL, schema design, migrations, indexes, transactions, retention |
| Intermediate | [KV storage and caching](kv-storage.md) | Key design, TTL, consistency, cache-aside, deduplication limits |
| Intermediate | [Durable Objects](durable-objects.md) | Stateful coordination, storage, alarms, migrations |
| Intermediate | [R2 object storage](r2-object-storage.md) | File storage, private/public access, lifecycle, signed URLs |
| Intermediate | [Service bindings](service-bindings.md) | Internal Worker calls, service contracts, failure behavior |
| Intermediate | [Scheduled Workers](scheduled-workers.md) | Cron, bounded jobs, checkpoints, overlap safety |
| Intermediate | [Wrangler environments](wrangler-environments.md) | Configuration, dev/staging/prod separation, secrets |
| Intermediate → Advanced | [Webhook engineering](webhook-engineering.md) | Signature validation, event identity, request path, Meta boundaries |
| Intermediate | [Security model](security-model.md) | Access, authorization, secrets, privacy and threat modelling |
| Advanced | [Reliability patterns](reliability-patterns.md) | Backpressure, idempotency, retries, degradation, recovery |
| Advanced | [Observability and troubleshooting](observability-and-troubleshooting.md) | Logs, metrics, traces, health checks, incident diagnosis |
| Advanced | [Testing and CI](testing-and-ci.md) | Runtime tests, integration tests, CI security, release gates |
| Advanced | [Release engineering](release-engineering.md) | Staging, traffic shift, verification, rollback |
| Advanced | [Incident runbooks](incident-runbooks.md) | Practical diagnostic procedures for common failures |
| Advanced | [Provider integration playbook](provider-integration-playbook.md) | Credentials, allowlists, adapter contracts, dry-run rollout |
| Reference | [Architecture decisions](architecture-decisions.md) | Why RUA's important system boundaries exist |
| Practical | [Hands-on labs](learning-labs.md) | Ten exercises using synthetic data and non-production resources |
| Reference | [Glossary](glossary.md) | Cloudflare and distributed-systems vocabulary |

## RUA architecture and operations

- [RUA platform architecture](rua-platform.md) — Workers, Queues, D1, bindings, event flow, and responsibilities.
- [Operations and security checklist](operations.md) — administrative access, production release safeguards, privacy, and verification.
- [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md) — broader project context.
- [Original Notion source export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md) — chronological source record.

## Learning route

```mermaid
flowchart TD
    A[Start: understand the system] --> B[Workers and Wrangler]
    B --> C[Storage: KV, D1, Durable Objects, R2]
    C --> D[Queues and service communication]
    D --> E[Webhook and security boundaries]
    E --> F[Testing and observability]
    F --> G[Reliability and provider integrations]
    G --> H[Hands-on labs]
    H --> I[Release and incident operations]
```

## What this library covers

### Compute and execution
Workers receive HTTP requests, Queue batches, and scheduled events. Bindings expose controlled access to platform resources. Wrangler configuration determines how code, bindings, compatibility settings, and environments are assembled.

### Messaging and integration
Queues decouple a fast ingress path from background processing. Consumers must handle duplicates, bounded retries, schema evolution, poison messages, and dead-letter behavior. Service bindings solve synchronous internal request/response communication.

### Data and files
D1 stores relational records. KV suits read-heavy distributed key-value patterns with eventual-consistency considerations. Durable Objects coordinate state for a logical identity. R2 stores unstructured files and objects.

### Security
Webhook signatures, Cloudflare Access, application authorization, least privilege, secret management, upload validation, and privacy-safe logging protect trust boundaries.

### Operations and reliability
Health checks, metrics, logs, traces, synthetic tests, release verification, backpressure, incident response, rollback, and recovery planning help maintain service quality.

## RUA resource map

| Resource | Name | Learning topic |
| --- | --- | --- |
| Main Worker | `rua-wa-webhook` | HTTP ingress and webhook validation |
| Support Worker | `rua-support-worker` | Queue consumer and support processing |
| Integration Worker | `rua-integrations-worker` | Guarded background jobs |
| Queue | `rua-support-events` | Event decoupling |
| Queue | `rua-integration-jobs` | Asynchronous job processing |
| D1 | `rua-support-data` | Durable sidecar records |
| Durable Objects | `CustomerStore`, `MessageGuard` | Existing state and request protection |

The resource map is a dated inventory. Do not infer current deployment state or add unrecorded R2/Cron resources to RUA.

## Related public material

- [DEWAWIBU WEB architecture guide](../projects/dewawibu-architecture-guide.md)
- [All ten animations from the referenced X post](../media/README.md)

## Safety boundary

Do not use production credentials or customer data for tutorials. Do not deploy experimental code to production, alter WhatsApp coexistence, or enable provider adapters as part of learning. The recorded RUA integration sidecar is in dry-run mode; a provider name in the registry is not proof of a working integration.

## Official Cloudflare references

- [Workers](https://developers.cloudflare.com/workers/)
- [Workers runtime APIs](https://developers.cloudflare.com/workers/runtime-apis/)
- [Queues](https://developers.cloudflare.com/queues/)
- [D1](https://developers.cloudflare.com/d1/)
- [KV](https://developers.cloudflare.com/kv/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [R2](https://developers.cloudflare.com/r2/)
- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
