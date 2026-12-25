# Provider Integration Playbook

This guide describes how to connect an external provider safely from a Worker. It does not imply that any provider in RUA's registry is currently connected.

## 1. Registry entry is not integration readiness

A provider integration has multiple independent layers:

1. Provider name is documented.
2. Credentials are provisioned.
3. OAuth or API-key scopes are approved.
4. An adapter is implemented.
5. Requests and responses are schema-validated.
6. Error and rate-limit behavior is handled.
7. Idempotency is supported where needed.
8. Audit and observability are implemented.
9. Sandbox tests pass.
10. Production approval and monitoring are complete.

Only after the required layers pass should a provider be labelled connected or live.

## 2. Provider adapter boundary

```mermaid
flowchart LR
    JOB[Validated integration job] --> POLICY[Provider/action allowlist]
    POLICY --> AUTH[Credential and scope check]
    AUTH --> ADAPTER[Provider-specific adapter]
    ADAPTER --> EXT[External provider API]
    EXT --> VALIDATE[Validate response]
    VALIDATE --> RESULT[Durable job result and audit]
```

The job consumer should not accept arbitrary URLs, arbitrary HTTP methods, or arbitrary credential names from a message.

## 3. Define a narrow contract

A job should specify:
- Schema version.
- Stable job ID.
- Provider key.
- Action key.
- Idempotency key.
- Requested-by identity or system actor.
- Bounded, action-specific arguments.
- Requested time.
- Dry-run flag derived from server-side policy, not trusted from user input alone.

The worker should derive credentials from secure bindings and never return them to the caller.

## 4. Use explicit allowlists

Bad design: `{ url, method, headers, body }` supplied by an untrusted admin or Queue message.

Better design: `{ provider: "example", action: "read_status", resourceId: "..." }` validated against an allowlist, where the adapter constructs the host, path, method, and headers internally.

Use a separate action schema for every operation.

## 5. Read and write actions are different

Read actions can expose information. Write actions can change external systems. Treat write actions as higher risk.

For write actions require:
- Explicit authorization.
- Request validation.
- Confirmation or approval for consequential changes.
- Provider-supported idempotency if available.
- Durable before/after result metadata.
- Safe retry policy.
- Compensation procedure when a write partially succeeds.

## 6. OAuth and credentials

ChatGPT plugin connections do not automatically make their OAuth access tokens available to Cloudflare Workers. Each adapter needs a separate, provider-authorized credential flow.

Store credentials in Cloudflare secrets. Document:
- Secret name.
- Provider account/tenant owner.
- Requested scopes.
- Expiration/rotation expectation.
- Revocation process.
- Which Worker can read it.

Do not copy personal OAuth tokens from a browser, plugin, or local configuration into the Worker.

## 7. Rate limiting and failure handling

Respect provider rate limits and Retry-After headers where documented. Use bounded backoff, jitter, and per-provider concurrency controls. Stop retrying permanent authorization errors.

Never retry a non-idempotent write automatically unless the provider's API provides a safe way to determine whether the original action succeeded.

## 8. RUA provider registry snapshot

The RUA project record listed 16 provider entries:

AppDeploy, GitHub, Vercel, Base44, Hercules, Firecrawl, TinyFish, Supabase, Neon, Railway, Render, Notion, Gmail, Consensus, Exa, and Data.

This list is a registry snapshot only. The integration Worker was recorded in `DRY_RUN=true` mode with provider adapters disabled. No external provider request was made by that release's verification.

## 9. Readiness review

| Check | Required evidence |
| --- | --- |
| Ownership | Provider account and integration owner identified |
| Scopes | Minimum permissions approved |
| Secret | Correct secret configured only in intended Worker |
| Adapter | Typed, narrow, provider-specific code |
| Validation | Input and output schemas enforced |
| Idempotency | Duplicate write behavior tested |
| Rate limits | 429 and retry behavior tested |
| Audit | Requesting actor and result recorded safely |
| Sandbox | Successful end-to-end test with non-production target |
| Rollback | Disable switch and credential revocation path known |

## 10. Rollout stages

1. Registry only.
2. Interface/schema design.
3. Adapter implementation.
4. Mock tests.
5. Provider sandbox tests.
6. Dry-run in Worker.
7. Read-only production scope if appropriate.
8. Approved write capability with least privilege.
9. Monitor and document.

Do not skip from registry entry directly to production writes.
