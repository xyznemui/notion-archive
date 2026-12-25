# Observability and Troubleshooting Handbook

## 1. What observability answers

Operations should be able to answer four questions:

1. **Is it available?** — health and availability signals.
2. **Is it working correctly?** — success rates, failure categories, and correctness checks.
3. **Where is it slow?** — latency, Queue age, and dependency timing.
4. **What happened to this operation?** — correlation IDs, audit records, and trace context.

A single green health response cannot answer all four.

## 2. Signals and their limits

| Signal | Useful for | Does not prove |
| --- | --- | --- |
| Health endpoint | Basic readiness and configuration checks | Full user journey or provider success |
| Logs | Discrete events and error context | Complete causal path by themselves |
| Metrics | Trends, rates, backlog, saturation | Exact explanation for one event |
| Traces | Timing and dependency path | Correct business outcome unless instrumented |
| Audit records | Who/what initiated a controlled action | That an external recipient saw a message |
| Synthetic test | A defined path works in a test environment | Every production path works |

Use multiple signals together and label their scope clearly.

## 3. Suggested operational metrics

### Main webhook

- Requests by route and response status.
- Signature verification failures.
- Invalid payload and body-size rejections.
- Deduplicated event count.
- Processing latency.
- Queue publish success and failure.
- Unexpected exceptions by safe error category.

### Support Worker

- Queue batch success and failure.
- Event validation rejection count.
- D1 insert success/failure.
- Duplicate event count.
- Support cases created by priority.
- Processing latency and oldest event age.
- Quarantine count.

### Integrations Worker

- Jobs received by provider/action category.
- Dry-run versus live execution count.
- Job success/failure and retry count.
- Provider latency and rate-limit response categories.
- Quarantine count.
- Idempotency conflict count.

Do not put customer message bodies or secrets into metric labels. Labels should have bounded cardinality.

## 4. Correlation and event timelines

A correlation identifier connects one logical operation across the main Worker, Queue, consumer, D1 record, and any provider call.

A safe event timeline might record:

- Correlation ID.
- Event type and schema version.
- Component name and version.
- Processing start/end time.
- Result category.
- Retry count.
- Sanitized error code.

Do not use a raw phone number or message text as a correlation ID.

## 5. Troubleshooting decision tree

```mermaid
flowchart TD
    START[Issue reported] --> HEALTH{Health endpoint responds?}
    HEALTH -->|No| EDGE[Check route, deployment, runtime errors]
    HEALTH -->|Yes| PATH{Expected request reaches Worker?}
    PATH -->|No| ROUTE[Check DNS, route, Access, webhook config]
    PATH -->|Yes| VALID{Validation succeeds?}
    VALID -->|No| SIG[Check signature, timestamp, body parsing, size]
    VALID -->|Yes| QUEUE{Queue publish and consume?}
    QUEUE -->|No| Q[Check binding, Queue backlog, consumer errors]
    QUEUE -->|Yes| DATA{Durable write succeeds?}
    DATA -->|No| DB[Check D1 binding, query, migration, limits]
    DATA -->|Yes| RESULT[Check business rule and downstream evidence]
```

This is a diagnostic guide, not an automated remediation flow. Do not change production settings until the failing layer is identified.

## 6. Common symptoms

| Symptom | Possible causes | First checks |
| --- | --- | --- |
| Webhook returns 401/403 | Signature mismatch, Access policy, app authorization | Confirm which endpoint is protected and inspect sanitized auth result |
| Webhook returns 404 | Wrong route or path, wrong Worker target | Check route mapping and deployed script |
| Webhook returns 5xx | Runtime exception, dependency failure, unexpected input | Inspect error category and correlation ID |
| No Queue messages | Producer path not reached, binding missing, publish error | Confirm validation/processing branch and producer result |
| Queue backlog grows | Consumer unavailable, slow processing, retry loop, downstream outage | Check consumer health, oldest message age, retries and D1 |
| Duplicate support records | Unstable event ID or missing uniqueness constraint | Inspect idempotency key and database constraint |
| D1 write fails | Binding mismatch, schema mismatch, SQL error, quota/limit | Confirm environment, migration state, prepared query |
| Admin page shows Unauthorized | Access identity not accepted or application auth missing | Test Access and Worker-level auth separately |
| Integration job stays dry-run | Expected safety mode or adapter disabled | Check explicit job state; do not assume it is a fault |
| Customer receives duplicate replies | Multiple responders or echo handling error | Check Meta Agent ownership and outbound send paths |

## 7. Debugging sequence

1. Capture timestamp, environment, route, and correlation ID.
2. Reproduce with synthetic data where possible.
3. Check whether the request reached the expected Worker.
4. Check validation outcome before inspecting downstream systems.
5. Follow the event through Queue producer, Queue consumer, and D1.
6. Inspect retries and quarantine before replaying anything.
7. Verify the business outcome independently.
8. Record the root cause, evidence, fix, and regression test.

Do not repeatedly replay a failing production event without understanding whether its action is idempotent.

## 8. RUA snapshot signals

The 25 December 2026 project record described:

- Main webhook health: `status=ok`, `observerReady=true`.
- Main webhook Queue signal: `supportEventsQueue=true`.
- Support and Integrations Worker health: `status=ok`.
- Worker-generated AI replies: disabled.
- Integrations Worker: dry-run enabled.
- Synthetic event verification: Queue backlogs returned to zero; synthetic records were removed after the test.

These statements are historical evidence recorded in the project notes, not a current live status check.

## 9. Incident notes template

Use this structure for an incident report:

```text
Incident title:
Environment:
Start/end time (timezone):
Affected component:
User-visible impact:
Correlation IDs (non-sensitive):
Detection signal:
Timeline:
Root cause:
Evidence:
Mitigation:
Recovery verification:
Data/privacy impact:
Follow-up actions:
Owner:
```

Do not include credentials, raw customer payloads, or personal data in the incident report.

## Official references

- [Workers observability](https://developers.cloudflare.com/workers/observability/)
- [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/)
- [Workers analytics](https://developers.cloudflare.com/workers/observability/analytics/)
- [Workers tracing](https://developers.cloudflare.com/workers/observability/traces/)
