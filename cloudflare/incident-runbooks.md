# Cloudflare Incident Response Runbooks

These runbooks provide diagnostic sequences. They are not permission to make destructive changes automatically. Collect evidence first, identify the affected environment, and use the project's approved change process.

## Runbook 1 — Main webhook stops responding

**Signals:** callback timeouts, unexpected HTTP 5xx, failed health route.

1. Confirm the hostname, route, and environment.
2. Check Cloudflare deployment state and traffic allocation.
3. Check recent version/configuration changes.
4. Inspect sanitized Worker errors and invocation logs.
5. Verify bindings are present in the active environment.
6. Check upstream webhook delivery/retry status in Meta.
7. Verify signature and body-size handling were not changed.
8. Run a synthetic health check.
9. If a release caused the issue, evaluate a code rollback while checking schema compatibility.
10. Record recovery and any missed events that need controlled replay.

Do not disable signature verification as a quick workaround.

## Runbook 2 — Webhook signature failures increase

1. Confirm request header presence and exact provider specification.
2. Confirm the correct App Secret is configured for the intended Meta app.
3. Confirm raw body bytes are used in the signature algorithm.
4. Check whether a proxy or middleware changed the request body.
5. Confirm environment and app identity.
6. Test with a known valid synthetic signature.
7. Rotate the secret only when exposure or credential lifecycle requires it; update the configuration safely.
8. Do not log signatures, app secrets, or raw customer payloads.

## Runbook 3 — Queue backlog grows

1. Check backlog count and oldest message age.
2. Confirm the expected consumer is enabled and deployed.
3. Inspect consumer errors and retry rate.
4. Check whether schema validation rejects new messages.
5. Check D1 latency, errors, and migration state.
6. Check provider rate limits if the consumer calls providers.
7. Reduce or pause non-essential work if downstream capacity is saturated.
8. Do not raise concurrency without checking database and provider capacity.
9. Review retry exhaustion and quarantine/DLQ behavior.
10. Restore processing, then monitor backlog decline and oldest-message age.

## Runbook 4 — Repeated D1 write failures

1. Confirm the correct environment and database binding.
2. Check the active schema and applied migration list.
3. Inspect sanitized SQL error category.
4. Verify required columns, constraints, and indexes.
5. Check whether the failure affects all queries or one query shape.
6. Confirm query parameters are bound correctly.
7. Check service availability and documented limits.
8. Avoid applying ad hoc schema changes during an incident.
9. Verify recovery with a synthetic transaction.

## Runbook 5 — Admin route returns Unauthorized

1. Confirm the route is protected by the intended Cloudflare Access application.
2. Sign in using the authorized identity.
3. Confirm Access policy evaluation and audience/issuer settings where relevant.
4. Confirm the Worker application-level authorization path.
5. Do not trust unverified email headers.
6. Do not disable the Access application or expose the route to Everyone as a shortcut.
7. Test a harmless read-only admin route.
8. Record whether failure came from Access or the Worker guard.

## Runbook 6 — Integration jobs remain in dry-run

This may be the intended safe state, not an incident.

1. Inspect the job's recorded mode.
2. Confirm `DRY_RUN=true` and provider adapters disabled if that is the expected policy.
3. Confirm the provider/action is allowlisted.
4. Confirm a reviewed adapter exists.
5. Confirm a separately configured least-privilege credential exists.
6. Confirm the target is a sandbox or approved production target.
7. Require end-to-end tests and change approval before enabling side effects.

Never weaken the dry-run guard merely to make a job show "success".

## Runbook 7 — Suspected credential exposure

1. Identify the credential class and affected provider.
2. Revoke or rotate it immediately through the provider's trusted console.
3. Determine whether the value exists in current files, Git history, logs, build artifacts, or screenshots.
4. Review relevant audit activity.
5. Remove the exposed value from active storage and coordinate history cleanup.
6. Check for unauthorized actions.
7. Notify required parties under the relevant incident policy.
8. Add secret scanning and a regression check.
9. Do not copy the exposed secret into the incident report.

## Incident severity rubric

| Severity | Example | Response |
| --- | --- | --- |
| SEV-1 | Confirmed credential compromise or broad customer impact | Immediate containment and owner escalation |
| SEV-2 | Main webhook or core processing unavailable | Restore critical path and track missed work |
| SEV-3 | Sidecar or non-critical integration degraded | Isolate dependency and work backlog |
| SEV-4 | Documentation, dashboard, or low-impact issue | Schedule normal repair |

Set a time-based escalation policy appropriate to the actual service and customer commitments.

## After-action review

Record:
- Impact and duration.
- Detection gap.
- Root cause and contributing factors.
- What worked and what failed.
- Data or security implications.
- Recovery evidence.
- Preventive action with an owner and due date.

Avoid blame-focused reports. The goal is to improve system controls and detection.
