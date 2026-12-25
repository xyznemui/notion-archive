# RUA Cloudflare Operations and Security

This guide records operational safeguards for the RUA Cloudflare platform. It does not contain credentials and must not be treated as a substitute for checking live configuration.

## Administrative access

- Administrative routes are protected by Cloudflare Access.
- The recorded Access policies restrict administration to the authorized owner identity.
- Do not change an admin application to a public **Everyone** policy.
- The Worker admin guard also validates its own authorization. Cloudflare Access login and application-level authorization are separate controls.
- Never publish admin bearer secrets, Access service tokens, JWTs, API keys, or secret values.

## Health endpoints

The recorded public health endpoints are:

| Service | Endpoint |
| --- | --- |
| Main webhook | `https://rua-wa-webhook.nurxyz06.workers.dev/health` |
| Support Worker | Check the deployed Worker hostname and its `/health` route in Cloudflare |
| Integrations Worker | Check the deployed Worker hostname and its `/health` route in Cloudflare |

The main webhook health response was recorded as `status=ok`, `observerReady=true`, and `supportEventsQueue=true`. The sidecar health endpoints were recorded as `status=ok`.

Health output is a point-in-time signal. It does not prove that every provider adapter, authenticated admin workflow, or end-to-end customer journey is working.

## Production deployment safeguards

Before changing a Worker:

1. Inspect the current production script, active version, traffic allocation, bindings, variables, and compatibility date.
2. Preserve existing Durable Object namespaces and migrations. Do not create replacement namespaces or migrations based only on a local configuration file.
3. Preserve KV, Queue, D1, service, and secret bindings unless a reviewed change explicitly requires an additive modification.
4. Confirm the correct environment and deployment target.
5. Run syntax checks, unit tests, integration tests, and a Wrangler dry run against the exact release artifact.
6. Review the change for customer-data exposure, duplicate replies, and unintended external requests.
7. After deployment, verify health, active version, traffic allocation, bindings, and relevant logs.

A successful upload or staged version is not proof that production traffic has moved to it. Confirm the active deployment and traffic percentage separately.

## WhatsApp and Meta boundaries

- Keep `rua-wa-webhook` as the only Meta webhook entry point.
- Preserve the existing WhatsApp Business Coexistence registration.
- Do not re-register the phone number or change WABA, webhook subscriptions, or callback settings as part of unrelated Cloudflare maintenance.
- Meta Business Agent remains the primary customer responder.
- Worker-generated AI replies and customer auto-replies remain disabled in the recorded snapshot.
- Validate webhook signatures and request structure before processing.
- Deduplicate events and isolate per-event failures.
- Do not send duplicate replies when Meta Business Agent has already handled a message.

## Marketing and customer messaging

- An inbound customer message is not marketing consent.
- Marketing templates require valid recorded opt-in and the relevant Meta template approval.
- Respect WhatsApp messaging-window and template rules.
- Do not proactively promote catalogue items or send consent messages unless the policy is explicitly changed and reviewed.
- Do not claim that a message or template was sent unless the provider API confirms success.

## Privacy and secrets

Never commit these to GitHub or write them into documentation:

- Meta access tokens, app secrets, verify tokens, or system-user tokens.
- Cloudflare API tokens, account credentials, Access tokens, or JWTs.
- Provider OAuth credentials, API keys, passwords, or private keys.
- Customer message bodies, phone numbers, names, or exported personal records.

Use Cloudflare secret bindings for runtime credentials. Keep provider credentials separate from ChatGPT's connected-app OAuth sessions. The repository should contain only non-secret architecture and operational metadata.

## Integration safety mode

The recorded Integrations Worker is fixed to `DRY_RUN=true`; provider adapters are disabled. Do not infer live provider access from the provider registry.

Before enabling a provider, require:

- A provider-specific adapter with a documented action allowlist.
- A separately provisioned credential with least-privilege scopes.
- Secret storage in Cloudflare, never source control.
- Input validation, output minimization, idempotency, bounded retries, and audit records.
- Tests against a non-production target where possible.
- Explicit review of write-capable actions and their impact.

## Verification checklist

- [ ] Correct Cloudflare account and production environment selected.
- [ ] Current active Worker version and traffic allocation recorded.
- [ ] Existing DO namespaces, migrations, KV, D1, Queue, service, and secret bindings preserved.
- [ ] Admin paths still require Cloudflare Access and application authorization.
- [ ] Main webhook health returns the expected ready state.
- [ ] Support and Integrations Worker health endpoints respond.
- [ ] Queue consumers and retry settings match the intended configuration.
- [ ] Synthetic events contain no customer message text or direct identifiers.
- [ ] Integration Worker remains in dry-run until each adapter passes review.
- [ ] No duplicate customer replies or unintended WhatsApp messages occur.
- [ ] No secrets or customer data are present in the Git diff.

## Source and status

Source: [RUA Cloudflare project record in Notion](https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9), fetched 25 December 2026.

The infrastructure and health states in this guide are recorded snapshots. Confirm live state in Cloudflare before making changes.
