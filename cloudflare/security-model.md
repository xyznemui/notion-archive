# Cloudflare Security Model for Webhook and Worker Systems

## 1. Start with trust boundaries

A secure design begins by identifying who can send data, who can read it, and which components can cause side effects.

For the recorded RUA design:

```mermaid
flowchart TD
    EXT[External Meta webhook] -->|untrusted request| EDGE[Webhook validation boundary]
    EDGE --> MAIN[Main Worker]
    MAIN -->|minimized event| QUEUE[[Support Queue]]
    QUEUE --> SUPPORT[Support Worker]
    SUPPORT --> DB[(D1)]
    SUPPORT -->|allowlisted job| JOBS[[Integration Queue]]
    JOBS --> INTEGRATIONS[Integrations Worker]
    INTEGRATIONS -->|provider adapter disabled in snapshot| PROVIDER[External providers]
    ACCESS[Cloudflare Access] --> ADMIN[Protected admin routes]
```

Treat external requests, Queue messages, provider responses, admin inputs, and imported configuration as untrusted until validated.

## 2. Webhook verification

A webhook endpoint should verify that a request is authentic using the provider's documented signature scheme. A robust implementation should:

1. Read the raw request body exactly as required by the provider's signature specification.
2. Validate the signature with a secret stored outside source control.
3. Use constant-time comparison where applicable.
4. Enforce request-size and content-type limits.
5. Reject malformed JSON and unexpected structures.
6. Apply replay/deduplication protections using trusted event identity.
7. Avoid logging raw bodies or signature headers.

Do not invent a signature algorithm or copy an example from a different provider. Follow the current Meta webhook documentation and verify the implementation with official test vectors.

## 3. Authentication and authorization are different

- **Authentication:** who is making the request?
- **Authorization:** what is that identity allowed to do?

Cloudflare Access can gate access to an administrative route. The application should still enforce its own authorization for sensitive actions, particularly if routes can be reached through other paths or service bindings.

For admin actions, use least privilege, explicit action allowlists, audit records, and re-authentication or confirmation for high-impact operations where appropriate.

Do not publish an admin route to Everyone merely to make a health check work. Keep public health endpoints separate from protected operational endpoints.

## 4. Secrets management

Secrets include:

- Meta access tokens and app secrets.
- Webhook verification secrets.
- Cloudflare API tokens.
- Cloudflare Access service tokens.
- Database credentials or third-party provider keys.
- Signing keys and session secrets.

Rules:

- Store secrets using the platform's secret mechanism.
- Never put secret values in Git, public issue trackers, screenshots, or README examples.
- Do not return them from health endpoints.
- Do not print them to logs.
- Limit token permissions and lifetime.
- Rotate any credential suspected of exposure.
- Keep development, staging, and production credentials separate.

A variable name such as `META_ACCESS_TOKEN` is not itself a secret; its value is. Public docs should avoid exposing both real values and sensitive configuration dumps.

## 5. Minimize personal data

Collect only the data needed for a defined purpose. For asynchronous event processing, prefer:

- Opaque event identifiers.
- Event categories.
- Schema version.
- Counts and bounded numeric summaries.
- Timestamps and processing state.

Avoid message content, full phone numbers, email addresses, and customer names unless the processing requirement genuinely needs them and the privacy design authorizes their use.

Hashing does not automatically anonymize personal data. A stable hash may still permit correlation or identification, especially when inputs have a small or guessable range.

## 6. Queue and provider safety

A Queue message is not automatically trusted because it came from an internal producer. Validate it at the consumer.

For provider jobs:

- Allowlist provider and action pairs.
- Validate every argument against a strict schema.
- Use idempotency keys for write actions where supported.
- Apply rate limits and bounded retries.
- Separate read-only and write-capable permissions.
- Record who or what requested the action.
- Keep dry-run as the default while developing an adapter.
- Require explicit review before enabling external side effects.

The RUA integration registry is a catalogue of provider names, not evidence that their adapters are active or authenticated.

## 7. Admin route design

For each administrative route, define:

| Control | Question |
| --- | --- |
| Identity | Which owner or operator can access it? |
| Permission | Which specific action can they perform? |
| Input validation | Are parameters bounded and schema-checked? |
| Side effects | Can the route send a message, mutate data, or call a provider? |
| Audit | Is the action recorded without leaking secrets? |
| Abuse control | Are rate limits and replay protections applied? |
| Error behavior | Does the response avoid exposing internals? |

Never use a shared hard-coded password or an unauthenticated destructive endpoint.

## 8. Logging without leaking

Useful logs include request correlation ID, route name, safe event type, processing duration, result category, and error code.

Avoid logging:
- Authorization headers or cookies.
- Full webhook payloads.
- Customer message text.
- Access tokens and API keys.
- Password reset tokens.
- Unredacted personal identifiers.

Sanitize untrusted strings to prevent log injection. Restrict log access and retention as well.

## 9. Incident response

If a credential or customer record is exposed:

1. Identify the affected resource and time window.
2. Revoke or rotate the credential immediately.
3. Inspect access logs and relevant audit events.
4. Determine whether the exposure exists in current files, commit history, build artifacts, or logs.
5. Remove the exposed content from active locations; coordinate history cleanup if needed.
6. Notify affected parties or authorities when required by applicable policy or law.
7. Add a regression test or control to prevent recurrence.
8. Record the incident without copying the secret into the incident report.

Deleting a file from the latest Git commit does not erase it from previous commits. Rotate exposed credentials even after history cleanup.

## 10. RUA-specific security decisions

The 25 December 2026 project snapshot records these boundaries:

- Meta Business Agent remains the primary customer responder.
- Worker-generated AI replies and customer auto-replies are disabled.
- Cloudflare Access protects administrative routes.
- Queue events are privacy-minimized.
- Integration Worker is in dry-run mode and provider adapters are disabled.
- Marketing requires explicit consent and the relevant approved template.
- WhatsApp coexistence and existing Meta registration should not be changed during unrelated Worker maintenance.

These are recorded project decisions, not a fresh security certification.

## Official references

- [Cloudflare Workers security](https://developers.cloudflare.com/workers/configuration/security/)
- [Cloudflare Access](https://developers.cloudflare.com/cloudflare-one/policies/access/)
- [Workers secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Meta WhatsApp Cloud API documentation](https://developers.facebook.com/docs/whatsapp/cloud-api/)
