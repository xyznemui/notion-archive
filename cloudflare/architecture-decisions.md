# RUA Architecture Decision Records (ADR)

Architecture Decision Records document the reason behind a design choice so a future maintainer can understand not only what exists, but why it exists.

## ADR format

Each record contains:
- Status: accepted, proposed, superseded, or rejected.
- Context: the problem and constraints.
- Decision: the chosen direction.
- Consequences: benefits, trade-offs, and new responsibilities.
- Evidence/source: where the decision was recorded.

The decisions below are reconstructed from the Notion project history as of 25 December 2026. They are not a claim that every implementation detail has been independently audited.

---

## ADR-001 — Meta Business Agent remains the primary responder

**Status:** Accepted in the recorded project architecture.

**Context:** RUA uses the WhatsApp Business Agent for customer-facing responses while Cloudflare provides webhook and operational processing.

**Decision:** Meta Business Agent remains the primary customer responder. The Worker must not create a second AI answer for the same customer message.

**Consequences:**
- Clear ownership of customer conversation responses.
- Worker focuses on validation, event records, support operations, and controlled jobs.
- Echo and outbound webhook behavior must be understood to prevent duplicate replies.
- Any new response path requires a separate reviewed decision and end-to-end test.

**Source:** RUA Notion project record, architectural decision history.

---

## ADR-002 — Keep one Meta webhook entry point

**Status:** Accepted.

**Context:** Several support components are useful, but each additional public callback creates another validation, routing, and monitoring surface.

**Decision:** `rua-wa-webhook` remains the single Meta webhook entry point. Supporting Workers are internal processing components.

**Consequences:**
- One place to validate provider callbacks.
- A consistent event schema can be produced after ingress.
- Sidecars do not independently subscribe to or replace the Meta callback.
- Changes to routes and callback URLs require careful release review.

---

## ADR-003 — Separate synchronous ingress from background work with Queues

**Status:** Accepted in the recorded v1.0 sidecar architecture.

**Context:** Support classification, auditing, and integration jobs should not extend the critical webhook request path.

**Decision:** Use `rua-support-events` for minimized webhook signals and `rua-integration-jobs` for approved asynchronous jobs.

**Consequences:**
- Ingress and sidecar processing are decoupled.
- Queue schemas, delivery failures, retries, idempotency, and backlog monitoring become operational responsibilities.
- Consumers must be safe under duplicate delivery.
- Exactly two Queues were recorded; no separate DLQ Queue was added in that release.

---

## ADR-004 — Minimize data crossing Queue boundaries

**Status:** Accepted.

**Context:** The webhook may receive personal communications and identifiers that support classification does not need.

**Decision:** Queue payloads carry operational metadata such as event identifiers, allowed field names, counts, and numeric processing summaries—not customer message text or direct contact identifiers.

**Consequences:**
- Reduced data exposure in logs and downstream services.
- Event consumers need enough safe metadata to do their work.
- Schema changes must preserve minimization.
- Hashes must not automatically be treated as anonymous; stable identifiers can still permit correlation.

---

## ADR-005 — Keep integrations in dry-run until independently reviewed

**Status:** Accepted in recorded sidecar release.

**Context:** ChatGPT-connected provider plugins and Cloudflare Workers do not automatically share OAuth credentials. A registry of provider names is not a working adapter.

**Decision:** Keep `DRY_RUN=true`; provider adapters remain disabled until separate credentials, provider-specific implementation, scopes, and testing are completed.

**Consequences:**
- No unintended provider writes from the sidecar.
- Registry status must be labelled accurately.
- Each live adapter requires its own review and end-to-end evidence.

---

## ADR-006 — Preserve WhatsApp Business Coexistence and existing state bindings

**Status:** Accepted.

**Context:** The existing production number and WhatsApp Business App integration must remain intact during Worker maintenance.

**Decision:** Do not re-register the phone number or replace existing Durable Object, KV, Queue, or secret bindings for unrelated work. Preserve migration history.

**Consequences:**
- Deployment changes must be additive and configuration-aware.
- Local config alone is not proof of deployed resource state.
- Storage migration and code rollback need separate compatibility plans.

---

## ADR-007 — Protect admin routes with layered authorization

**Status:** Accepted in the recorded v6.9.x history.

**Context:** Cloudflare Access provides an outer identity gate, but a Worker can still require application-level authorization for sensitive admin actions.

**Decision:** Keep Cloudflare Access on admin paths and retain the Worker authorization guard. Do not make admin endpoints public to Everyone.

**Consequences:**
- Identity and application authorization can be checked independently.
- Tests must cover Access and Worker guard behavior.
- Unverified identity headers must not be trusted.
- Public health endpoints should be separate from privileged APIs.

---

## ADR-008 — Do not assume configured service bindings are used by code

**Status:** Accepted documentation rule.

**Context:** Service bindings were configured as internal references, while the recorded event path uses Queues.

**Decision:** Do not claim direct `service.fetch()` calls are used unless deployed source code and tests show them.

**Consequences:**
- Architecture diagrams must distinguish configured resources from active call paths.
- Documentation remains evidence-based.
- Future synchronous internal APIs require a separate contract and tests.

---

## How to add a new ADR

Copy this template:

```md
## ADR-NNN — Short decision title

**Status:** Proposed | Accepted | Superseded | Rejected

### Context
What problem, constraints, and alternatives exist?

### Decision
What was selected and why?

### Consequences
What becomes easier, harder, or newly required?

### Evidence
Link to the source page, design discussion, tests, and release where it was implemented.
```

Do not write an ADR after the fact as though it was formally approved unless the source confirms that status.
