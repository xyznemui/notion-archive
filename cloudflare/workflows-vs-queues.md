# Workflows vs Queues vs Durable Objects

## 1. They solve different problems

These Cloudflare products can appear similar because all can participate in background processing. Their responsibilities differ.

| Product | Primary model | Good fit |
| --- | --- | --- |
| Queues | Asynchronous message delivery from producer to consumer | Decoupling, buffering, fan-out, batching, simple background jobs |
| Workflows | Durable multi-step execution with persisted step results | Long-running business processes, waits, resumable steps, human approval |
| Durable Objects | Stateful coordination for a logical identity | Serialized access, per-session state, coordination, alarms |
| D1 | Relational SQL persistence | Structured data, queries, indexes, transactions |
| KV | Distributed key/value reads | Read-heavy reference data and caching-like use cases |

## 2. Queue example

```mermaid
flowchart LR
    P[Webhook Worker] --> Q[[Queue]]
    Q --> C[Consumer Worker]
    C --> DB[(Database)]
```

Use Queues when the producer and consumer can be decoupled and the consumer can process messages independently. Plan for at-least-once delivery, duplicates, retries, and dead-letter behavior.

## 3. Workflow example

A multi-step process might be:
1. Validate an order.
2. Wait for payment confirmation.
3. Reserve a resource.
4. Request fulfillment.
5. Wait for an external confirmation.
6. Notify the customer.
7. Compensate or escalate if a later step fails.

A Workflow persists step progress and can resume from failed or waiting stages. The steps must still be designed with idempotency and external side effects in mind.

## 4. Durable Object example

A Durable Object can coordinate operations associated with a single logical entity, such as one account's usage bucket or one conversation's state. It is not a generic replacement for a Queue or a multi-step orchestration engine.

## 5. Decision tree

```mermaid
flowchart TD
    START[Background or shared-state requirement] --> MULTI{Multiple dependent durable steps?}
    MULTI -->|Yes| WF[Consider Workflows]
    MULTI -->|No| ASYNC{Need buffered async message delivery?}
    ASYNC -->|Yes| QUEUE[Consider Queues]
    ASYNC -->|No| STATE{Need serialized per-identity coordination?}
    STATE -->|Yes| DO[Consider Durable Objects]
    STATE -->|No| DB[Use an appropriate database or direct request handler]
```

## 6. RUA architecture

The documented RUA system uses two Queues:
- `rua-support-events` for webhook operational events.
- `rua-integration-jobs` for guarded asynchronous tasks.

The project snapshot does not record Cloudflare Workflows as deployed. This guide does not recommend replacing the existing Queues. A Workflow could be evaluated for future multi-step jobs only if requirements justify it and a separate design/release review approves the change.

## 7. Avoid unnecessary orchestration

Do not introduce a Workflow just because a process has several functions. Use it when durable multi-step execution, long waits, or resumable progress are real requirements. A simple Queue message may be clearer for independent one-step work.

## 8. Official references

- [Cloudflare Queues](https://developers.cloudflare.com/queues/)
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/)
- [Durable Objects](https://developers.cloudflare.com/durable-objects/)
- [Cloudflare Workers best practices](https://developers.cloudflare.com/workers/best-practices/)
