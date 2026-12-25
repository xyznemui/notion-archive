# Cloudflare and Distributed Systems Glossary

| Term | Meaning |
| --- | --- |
| Acknowledgement (ack) | Signal that a message was processed successfully and should not be redelivered under the Queue's delivery rules. |
| API | A defined interface through which software components exchange requests and responses. |
| At-least-once delivery | A delivery model where a message may be delivered again; consumers must tolerate duplicates. |
| Audit record | A durable record of an action, actor, time, and outcome. |
| Authentication | Verifying the identity of a user or system. |
| Authorization | Determining which actions an authenticated identity may perform. |
| Backoff | A delay strategy between retries, often increasing after repeated failures. |
| Binding | A named capability connecting a Worker to a Cloudflare resource or service. |
| Cardinality | Number of distinct values for a metric label; unbounded cardinality can make metrics expensive or unusable. |
| Consumer | A Worker or process that receives Queue messages. |
| Correlation ID | A non-sensitive identifier used to connect logs and records across components. |
| Cron trigger | A scheduled event that invokes a Worker according to a schedule. |
| D1 | Cloudflare's managed SQL database service based on SQLite semantics. |
| Dead-letter queue | A separate destination for messages that exhaust processing attempts. RUA's recorded design instead uses D1 quarantine. |
| Deduplication | Detecting repeated delivery or repeated requests for the same logical event. |
| Durable Object | A Cloudflare primitive for stateful coordination and strongly consistent object storage/workflows. |
| Edge computing | Running application logic close to users or network entry points rather than only in a centralized origin. |
| Environment | A deployment target such as development, staging, or production, with its own resources and configuration. |
| Event | A record that something happened, often represented as a versioned message. |
| Exponential backoff | Retry delay that increases exponentially, typically with a cap and sometimes jitter. |
| Idempotency | Repeating the same logical operation does not create additional effects. |
| Ingress | The entry point where external requests enter a system. |
| KV | Cloudflare's key-value storage product. |
| Least privilege | Giving an identity or component only the permissions required for its task. |
| Migration | A versioned change to a database schema or data model. |
| Observability | Ability to infer system behavior from logs, metrics, traces, and related signals. |
| Poison message | A message that repeatedly fails processing due to invalid data or a persistent failure. |
| Producer | A component that publishes messages to a Queue. |
| Quarantine | Isolating a message or job that cannot safely continue through normal processing. |
| Queue | An asynchronous message buffer between producers and consumers. |
| Rate limit | A bound on how frequently a caller may perform an action. |
| Replay | Reprocessing a previously received event; must be controlled and idempotent. |
| Retry | Attempting a failed operation again, usually under a bounded policy. |
| RPO | Recovery Point Objective: acceptable amount of data loss measured in time. |
| RTO | Recovery Time Objective: target time to restore a service. |
| Secret | Sensitive configuration such as an API key, token, signing key, or password. |
| Service binding | Internal Worker-to-Worker request capability. |
| SLO | Service Level Objective: target reliability or performance level. |
| Synthetic test | Test using generated data to verify a defined path without using real customer records. |
| Trace | A record of a request or operation across components and dependencies. |
| Webhook | An HTTP callback sent by one system to notify another that an event occurred. |
| Worker | Cloudflare's serverless execution unit for request, Queue, scheduled, and other event handlers. |
| Wrangler | Cloudflare's command-line tool for developing, configuring, and deploying Workers. |

## RUA-specific names

| Name | Role in the recorded architecture |
| --- | --- |
| `rua-wa-webhook` | Main Meta WhatsApp webhook Worker |
| `rua-support-worker` | Support-event consumer and case/audit processor |
| `rua-integrations-worker` | Guarded integration-job consumer |
| `rua-support-events` | First Queue: webhook signals to Support Worker |
| `rua-integration-jobs` | Second Queue: approved jobs to Integrations Worker |
| `rua-support-data` | D1 database for sidecar operational records |
| Meta Business Agent | Primary customer-facing responder in the recorded RUA design |

## Reading note

Product names, limits, and APIs can change. Use the current vendor documentation for implementation details. RUA component names and status descriptions refer to the dated project snapshot.
