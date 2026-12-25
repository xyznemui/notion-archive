# Worker Service Bindings — Internal Service Communication

## 1. What a service binding does

A service binding lets one Worker call another Worker through an internal binding rather than making a public network request to a hostname. The calling Worker uses a binding configured for the target Worker.

This creates a direct internal service relationship, but it does not automatically provide authorization, input validation, retries, idempotency, or a safe API contract. Those remain application responsibilities.

## 2. Request/response versus Queue

| Need | Service binding | Queue |
| --- | --- | --- |
| Caller needs immediate response | Good fit | Not normally |
| Work can happen later | Not required | Good fit |
| Buffer during consumer downtime | Not a queue's purpose | Good fit |
| Fire-and-forget without waiting | Not ideal | Good fit |
| Internal synchronous API call | Good fit | Not ideal |
| Retry and backlog management | Implement at application layer | Queue delivery features |

A hybrid architecture can use service bindings for synchronous internal APIs and Queues for asynchronous work. Document the actual call path; do not infer it from the configuration alone.

## 3. Example configuration concept

A conceptual Wrangler service binding:

```toml
[[services]]
binding = "SUPPORT_SERVICE"
service = "rua-support-worker"
```

The exact configuration format can vary by Wrangler config format and current product version. Confirm syntax against the current Wrangler reference.

A calling Worker might use:

```js
const response = await env.SUPPORT_SERVICE.fetch(
  new Request("https://internal/health", { method: "GET" })
);
```

The hostname is an internal request URL passed to the binding; it is not necessarily a public origin. Validate request and response schemas just like any other API.

## 4. Internal API contract

Define for every service method:

- Name and method.
- Input schema and maximum payload.
- Authentication/identity context.
- Authorization rules.
- Expected response and error codes.
- Timeout and cancellation behavior.
- Idempotency requirements.
- Versioning and backward compatibility.
- Logging and correlation metadata.

Never expose a generic admin execution endpoint that can invoke arbitrary target URLs or arbitrary provider actions.

## 5. Failure behavior

The caller must know what to do when the target:
- Returns a non-success status.
- Times out.
- Returns malformed JSON.
- Is deployed with an incompatible API version.
- Has insufficient capacity.
- Performs a write that succeeds but whose response is lost.

For write operations, a timeout can leave the caller uncertain whether the side effect happened. Use idempotency keys and durable status records.

## 6. RUA recorded bindings

The RUA project log records two service bindings on `rua-wa-webhook`:

- `RUA_SUPPORT_SERVICE` → `rua-support-worker`
- `RUA_INTEGRATIONS_SERVICE` → `rua-integrations-worker`

The same source explicitly states that the Queue chain is the documented event-processing path. Service bindings are internal references, but direct `service.fetch()` use must not be claimed unless the deployed source and tests prove it.

## 7. Review checklist

- [ ] Binding name and service name match the target environment.
- [ ] Target Worker exposes only intended internal routes.
- [ ] Input size and schema are validated.
- [ ] Caller cannot invoke arbitrary routes or providers.
- [ ] Auth context and permissions are explicit.
- [ ] Timeouts and downstream failures are handled.
- [ ] Write operations use idempotency and status tracking.
- [ ] API compatibility is tested across releases.
- [ ] Logs include correlation IDs but exclude sensitive payloads.

## Official references

- [Service bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
- [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)
