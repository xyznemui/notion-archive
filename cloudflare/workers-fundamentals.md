# Cloudflare Workers Fundamentals

## 1. What is a Worker?

A Cloudflare Worker is application code executed by Cloudflare's runtime in response to an event. Common entry points include HTTP requests, Queue batches, and scheduled events.

A Worker is not a traditional virtual machine that you manage. You deploy code and configure the capabilities it can access. Cloudflare operates the runtime infrastructure.

## 2. The HTTP request lifecycle

A simplified HTTP lifecycle looks like this:

```mermaid
sequenceDiagram
    participant C as Client / Meta
    participant E as Cloudflare Edge
    participant W as Worker
    participant B as Bound service
    C->>E: HTTPS request
    E->>W: Route request to Worker
    W->>W: Validate method, path, headers and body
    W->>B: Use an authorized binding if required
    B-->>W: Result
    W-->>C: HTTP response
```

The Worker should reject malformed or unauthorized requests early. It should also apply request-size limits, timeouts, and explicit error handling appropriate to the endpoint.

## 3. A minimal educational Worker

The following example is intentionally simple. It demonstrates an HTTP handler only; it is not a complete webhook implementation.

```js
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json({
        status: "ok",
        service: "example-worker"
      });
    }

    if (request.method !== "GET") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { "Allow": "GET" }
      });
    }

    return new Response("Hello from a Worker", {
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }
};
```

A health endpoint should disclose only what operators need. Avoid returning tokens, raw environment variables, customer information, stack traces, or internal configuration.

## 4. Bindings: capabilities, not magic globals

Bindings are configured connections between a Worker and a Cloudflare resource. Examples include:

| Binding type | Typical use |
| --- | --- |
| D1 | SQL database access |
| Queue producer | Publish asynchronous messages |
| KV | Key-value lookup and cache-like state |
| Durable Object | Coordinated state or strongly consistent object workflows |
| R2 | Object storage |
| Service binding | Call another Worker internally |
| Secret | Provide a sensitive value to server-side code |

A binding name in code must match the binding name configured for the environment. A local binding definition does not prove the production resource has the same configuration.

## 5. Environment separation

Use distinct development, staging, and production environments where the project requires them. Treat each environment as a separate target with its own:

- Worker deployment and route.
- Database and migration state.
- Queue and consumer configuration.
- Access policies and allowed origins.
- Secrets and external provider credentials.
- Observability and retention settings.

Never point a tutorial or local test at a production database by accident.

## 6. Service bindings versus Queues

These solve different problems:

- A **service binding** is an internal request/response call to another Worker. The caller waits for the response.
- A **Queue** decouples producer and consumer in time. The producer can publish a message without waiting for the consumer to finish the work.

Choose a service binding when the caller needs an immediate result. Choose a Queue when work can be processed asynchronously, retried, or buffered. Some systems use both, but the actual code path must be verified.

## 7. Configuration and secrets

Configuration usually includes non-secret values such as feature flags, resource names, and limits. Secrets include credentials and signing keys.

Rules:

- Do not commit secrets to source control.
- Do not print secret values in logs or health responses.
- Use the platform's secret-management mechanism.
- Scope credentials to the minimum actions required.
- Rotate credentials if they are exposed.
- Keep local development credentials separate from production.

## 8. Local development and deployment concepts

A safe workflow is:

1. Inspect the project and its current configuration.
2. Identify the target environment.
3. Install the project dependencies from its lockfile.
4. Run syntax and unit checks.
5. Run local development with synthetic data.
6. Run a deployment dry run or equivalent validation.
7. Review the diff and resource bindings.
8. Deploy only through the project's approved release process.
9. Verify the active version and live health after deployment.

A deployment command succeeding does not prove that the intended route, traffic allocation, secrets, and bindings are correct.

## 9. Common beginner mistakes

| Mistake | Why it is risky | Better approach |
| --- | --- | --- |
| Treating every binding as a public URL | Bindings are runtime capabilities, not necessarily public endpoints | Read the binding type and use its documented API |
| Logging all request bodies | Can expose credentials and personal data | Log event IDs, safe categories, and bounded metadata |
| Using production resources locally | Tests can alter real data | Use isolated test resources |
| Assuming deployment equals traffic cutover | Versions and traffic allocation can differ | Verify the active deployment |
| Returning detailed exceptions to clients | Leaks internal implementation details | Return safe error codes; keep sanitized diagnostics server-side |
| Storing mutable state in module globals | Runtime instances may be reused or scaled independently | Use the appropriate durable storage or coordination primitive |

## 10. How this maps to RUA

- `rua-wa-webhook` is the HTTP ingress Worker.
- `rua-support-worker` is a Queue consumer and support-processing service.
- `rua-integrations-worker` is a separate Queue consumer for guarded integration jobs.
- `rua-support-data` is the D1 database used by the sidecars.

See [RUA platform architecture](rua-platform.md) for the dated resource inventory. Do not infer live configuration from this educational description.
