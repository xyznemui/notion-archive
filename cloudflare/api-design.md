# API Design and Contract Engineering for Workers

## 1. Start with the client contract

An API is a promise between a server and its callers. Define the contract before implementing route logic.

For every endpoint, document:

| Contract item | Questions to answer |
| --- | --- |
| Purpose | Which business capability does this endpoint provide? |
| Method and path | Is the method appropriate for the operation? |
| Authentication | Who is calling? |
| Authorization | What may that identity do? |
| Request schema | Which fields, types, sizes, and values are allowed? |
| Response schema | What is returned on success? |
| Errors | Which stable error codes can occur? |
| Idempotency | What happens if the same write is submitted twice? |
| Pagination | How are large result sets bounded? |
| Rate limits | What abuse or capacity controls apply? |
| Audit | Which actions need a durable record? |
| Versioning | How can the contract evolve without breaking clients? |

## 2. Resource-oriented route design

Use consistent resource names and HTTP methods. Prefer explicit route handlers over a single generic endpoint that accepts arbitrary actions.

Illustrative API surface:

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | Basic public health |
| GET | `/api/v1/catalogue` | List public catalogue records |
| GET | `/api/v1/catalogue/:id` | Read one catalogue record |
| POST | `/api/v1/support/events` | Submit a validated internal/support event |
| GET | `/api/v1/admin/summary` | Protected operational summary |

These are example names only, not claims that these routes exist in RUA or DEWAWIBU.

## 3. Validate at the boundary

Treat every request as untrusted, including requests from internal service bindings and Queue consumers.

Validation should enforce:
- Maximum body size.
- Expected content type.
- Required fields.
- Type and format.
- Allowed enum values.
- String and array length limits.
- Numeric boundaries.
- Nested object depth and size.
- Unknown-field policy.
- Safe handling of malformed JSON.

Validation must happen before business logic or database writes.

## 4. Use stable error responses

A useful response shape:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "The request is not valid.",
    "requestId": "req_example"
  }
}
```

Do not expose stack traces, SQL details, internal hostnames, secret names, access tokens, or provider response bodies to public clients.

Keep error codes stable for programmatic clients. Human-readable messages can improve while the code remains the same.

## 5. HTTP semantics

- Use GET for safe reads.
- Use POST for creating a resource or submitting a command.
- Use PUT for replacing a resource representation.
- Use PATCH for partial updates with explicit semantics.
- Use DELETE for deletion, with a documented result.
- Return 405 for unsupported methods and include an Allow header where appropriate.
- Distinguish 401 (not authenticated) from 403 (authenticated but not authorized).
- Use 404 carefully where resource existence itself is sensitive.
- Use 409 for state conflicts and duplicate transitions where appropriate.
- Use 429 for rate limiting.
- Use 5xx for server-side failures, not for invalid client input.

## 6. Idempotent writes

A network timeout does not tell the client whether a write happened. For consequential writes, support an idempotency key.

A safe pattern:
1. Client submits a unique key for one logical operation.
2. Server validates the key and request.
3. Server durably stores the key with the operation outcome.
4. A duplicate request with the same key returns the prior outcome rather than repeating the side effect.
5. The key has a documented scope and retention period.

Do not treat an untrusted client-supplied identifier as proof of authorization.

## 7. Pagination

Large lists should be bounded. Offset pagination is simple but can become inconsistent when rows are inserted or deleted between requests. Cursor/keyset pagination is often more stable for frequently changing data.

A cursor should be opaque to clients and validated by the server. Include a maximum page size. Never allow a client to request an unbounded export through a normal list endpoint.

## 8. CORS and browser security

CORS controls which browser origins may read responses. It is not authentication and does not stop non-browser clients.

- Allow only required origins.
- Avoid wildcard origins with credentials.
- Restrict methods and headers.
- Handle preflight OPTIONS requests consistently.
- Set secure cookie and CSRF protections for cookie-authenticated writes.
- Do not expose internal admin routes through permissive CORS.

## 9. API versioning

Use a version strategy that lets old and new clients coexist. Before removing a field or changing semantics:
- Identify all consumers.
- Add the new behavior without abruptly breaking the old one.
- Publish a deprecation period.
- Add telemetry for old-version usage.
- Remove only after compatibility and migration are complete.

## 10. RUA and DEWAWIBU application

The public repository documents both systems, but not every route contract. A maintainer should create an endpoint inventory from the deployed source rather than infer routes from the architecture page.

For RUA, keep webhook ingress separate from admin APIs and preserve the single customer-facing responder model. For DEWAWIBU, distinguish public catalogue reads, authenticated user routes, Owner operations, and provider proxies.

## Review checklist

- [ ] Each endpoint has a written contract.
- [ ] Authentication and authorization are distinct.
- [ ] Input validation is bounded and server-side.
- [ ] Errors reveal no internals.
- [ ] Writes have a duplicate/retry strategy.
- [ ] Lists are paginated and bounded.
- [ ] CORS is narrow and not mistaken for auth.
- [ ] Sensitive routes have audit records.
- [ ] Versioning and deprecation are documented.

## Official references

- [Cloudflare Workers](https://developers.cloudflare.com/workers/)
- [Workers security](https://developers.cloudflare.com/workers/configuration/security/)
- [HTTP Semantics — RFC 9110](https://www.rfc-editor.org/rfc/rfc9110)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
