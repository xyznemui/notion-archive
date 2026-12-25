# Cloudflare Learning & Infrastructure Hub

A deep learning library built around the documented RUA and DEWAWIBU architectures. It takes readers from first Worker concepts through distributed systems, security, operations, and release engineering.

> **Scope and accuracy:** RUA resource names and operational states refer to the 25 December 2026 Notion snapshot; DEWAWIBU facts refer to the 23 December 2026 snapshot. This is not a live infrastructure audit. Some guides contain general engineering recommendations and illustrative examples, not implemented project features.

## Learning dashboard

### Foundations

| Level | Guide | What you will learn |
| --- | --- | --- |
| Beginner | [Learning path](learning-path.md) | A guided path from first concepts to maintenance |
| Beginner | [Workers fundamentals](workers-fundamentals.md) | HTTP lifecycle, runtime, bindings, environments |
| Beginner | [Wrangler environments](wrangler-environments.md) | Configuration, secrets, staging, production |
| Reference | [Glossary](glossary.md) | Cloudflare and distributed-systems terms |

### Storage and state

| Level | Guide | What you will learn |
| --- | --- | --- |
| Intermediate | [D1 data layer](d1-data-layer.md) | SQL, schema design, migrations, indexing, transactions |
| Intermediate | [KV storage](kv-storage.md) | Key design, TTL, consistency, caching patterns |
| Intermediate | [Durable Objects](durable-objects.md) | Stateful coordination, storage, alarms, migrations |
| Intermediate | [R2 object storage](r2-object-storage.md) | Files, private/public access, lifecycle, signed URLs |
| Advanced | [Backups and disaster recovery](backups-and-disaster-recovery.md) | RPO/RTO, restore planning, D1 Time Travel, replay safety |

### Networking and asynchronous architecture

| Level | Guide | What you will learn |
| --- | --- | --- |
| Beginner → Intermediate | [Queues and events](queues-and-events.md) | Producers, consumers, event schemas, retries, idempotency |
| Intermediate | [Service bindings](service-bindings.md) | Internal Worker calls, contracts, failure behavior |
| Intermediate | [Scheduled Workers](scheduled-workers.md) | Cron, bounded jobs, checkpoints, overlap safety |
| Intermediate | [Workflows vs Queues](workflows-vs-queues.md) | When to use durable orchestration, messaging, or stateful objects |
| Intermediate | [Caching and performance](caching-and-performance.md) | Cache mechanisms, cache keys, TTL, privacy, performance |
| Intermediate | [Rate limiting and abuse prevention](rate-limiting-and-abuse.md) | Identity keys, approximate limits, quotas, abuse controls |

### Application engineering and security

| Level | Guide | What you will learn |
| --- | --- | --- |
| Intermediate | [API design](api-design.md) | Contracts, validation, error models, pagination, versioning |
| Intermediate → Advanced | [Webhook engineering](webhook-engineering.md) | Signature checks, event identity, Meta boundaries |
| Intermediate | [Security model](security-model.md) | Access, authorization, secrets, privacy, threat models |
| Advanced | [Provider integration playbook](provider-integration-playbook.md) | Credentials, allowlists, adapter contracts, dry-run rollout |

### Testing, reliability, and operations

| Level | Guide | What you will learn |
| --- | --- | --- |
| Advanced | [Testing and CI](testing-and-ci.md) | Workers runtime tests, integration tests, CI security |
| Advanced | [Reliability patterns](reliability-patterns.md) | Backpressure, idempotency, retries, degradation |
| Advanced | [Observability and troubleshooting](observability-and-troubleshooting.md) | Logs, metrics, traces, incident diagnosis |
| Advanced | [Capacity and cost](capacity-and-cost.md) | Workload sizing, performance budgets, cost model |
| Advanced | [Release engineering](release-engineering.md) | Staging, traffic shifts, verification, rollback |
| Advanced | [Incident runbooks](incident-runbooks.md) | Diagnostic procedures for common failures |
| Reference | [Architecture decisions](architecture-decisions.md) | Why RUA's important system boundaries exist |
| Practical | [Hands-on labs](learning-labs.md) | Ten safe exercises using synthetic data |

## Learning route

```mermaid
flowchart TD
    A[Start: understand Workers] --> B[Wrangler and configuration]
    B --> C[Storage: D1, KV, DO, R2]
    C --> D[Queues, service bindings, Workflows]
    D --> E[API, webhook, security]
    E --> F[Testing and observability]
    F --> G[Reliability and capacity]
    G --> H[Hands-on labs]
    H --> I[Release and incident operations]
    I --> J[Architecture decision review]
```

## RUA platform map

| Resource | Name | Learning topic |
| --- | --- | --- |
| Main Worker | `rua-wa-webhook` | HTTP ingress, webhook validation |
| Support Worker | `rua-support-worker` | Queue consumer, support processing |
| Integration Worker | `rua-integrations-worker` | Guarded asynchronous jobs |
| Queue | `rua-support-events` | Webhook event decoupling |
| Queue | `rua-integration-jobs` | Integration-job processing |
| D1 | `rua-support-data` | Sidecar operational records |
| Durable Objects | `CustomerStore`, `MessageGuard` | Existing state and request protection |

The resource map is a dated RUA inventory. R2, Workflows, Workers Cache, and some other products are covered as learning subjects but are **not** recorded as deployed RUA resources. Likewise, guides about caching, rate limiting, backups, and workflows are recommendations unless the live implementation confirms otherwise.

## Project and media links

- [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md)
- [DEWAWIBU architecture guide](../projects/dewawibu-architecture-guide.md)
- [DEWAWIBU account and membership guide](../projects/dewawibu-account-and-membership.md)
- [DEWAWIBU payments and integrations](../projects/dewawibu-payments-and-integrations.md)
- [ARTIFICIAL MESSIAH WAR public media gallery](../media/README.md)

## Safety boundary

Do not use production credentials or customer data for tutorials. Do not deploy experimental code to production, alter WhatsApp coexistence, or enable provider adapters as part of learning. The recorded RUA integration sidecar is in dry-run mode; a provider name in a registry is not proof of a working integration.

## Official Cloudflare references

- [Workers](https://developers.cloudflare.com/workers/)
- [Workers runtime APIs](https://developers.cloudflare.com/workers/runtime-apis/)
- [Queues](https://developers.cloudflare.com/queues/)
- [Workflows](https://developers.cloudflare.com/workflows/)
- [D1](https://developers.cloudflare.com/d1/)
- [KV](https://developers.cloudflare.com/kv/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [R2](https://developers.cloudflare.com/r2/)
- [Workers Cache](https://developers.cloudflare.com/workers/cache/)
- [Rate Limiting API](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/)
- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
