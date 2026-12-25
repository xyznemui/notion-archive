# Webhook Engineering — Reliable Ingress for Meta Events

## 1. What a webhook is

A webhook is an HTTP request sent by one system to another when an event occurs. The receiver must assume requests can be duplicated, delayed, malformed, retried, or delivered while dependencies are unavailable.

A webhook handler should be small, predictable, authenticated, and observable. It should not become a general-purpose background job runner.

## 2. Webhook lifecycle

```mermaid
sequenceDiagram
    participant Meta as Meta
    participant W as rua-wa-webhook
    participant G as Verification / guards
    participant Q as Support Queue
    participant S as Support Worker
    participant DB as D1
    Meta->>W: HTTPS callback
    W->>G: Validate method, signature, size and schema
    G-->>W: Valid request
    W->>W: Deduplicate and process supported event
    W->>Q: Publish minimized operational event
    Q-->>S: Deliver event batch
    S->>S: Validate, classify and apply idempotency
    S->>DB: Store operational record
    W-->>Meta: Acknowledge callback
```

This diagram describes the documented architecture at a conceptual level. Exact acknowledgement timing and error behavior must be confirmed in deployed code.

## 3. Verification challenge versus signed callbacks

Meta webhook setup includes a verification handshake. Separately, subsequent callback requests should be verified using the signature method defined by Meta.

Do not confuse:
- The verification token used during callback setup.
- The App Secret used to validate signed webhook requests.
- The access token used by a Worker to call Graph API.

They serve different purposes and must be stored and handled accordingly.

Use Meta's current official webhook setup instructions for exact challenge parameters, header names, signature calculation, and API version behavior.

## 4. Validate before processing

Recommended validation order:

1. Confirm route and HTTP method.
2. Enforce request-size limit before parsing.
3. Read the raw body in the format required by the signature check.
4. Verify the signature using the correct App Secret.
5. Parse JSON only after signature validation where the official algorithm requires raw bytes.
6. Validate the top-level structure and supported object/field names.
7. Validate each event independently.
8. Apply a stable event identity/deduplication strategy.
9. Execute bounded synchronous work.
10. Publish a minimized event only when the processing contract says it should.

Reject malformed requests with safe status responses. Do not return stack traces or secret-dependent details.

## 5. Event identity and duplicate delivery

A callback can contain multiple entries or changes. Do not automatically treat the HTTP request as one business event.

Define:
- Provider event identifiers where available.
- Canonical deduplication key.
- Retention window.
- Duplicate outcome.
- Behavior when two deliveries arrive concurrently.
- How to handle an event that was partly processed before a timeout.

Use durable uniqueness or a coordination primitive for correctness-sensitive claims. A simple KV read followed by KV write is not an atomic global lock.

## 6. Keep the webhook request path bounded

Avoid slow external API calls, long-running content processing, large database scans, or mass fan-out inside the HTTP request handler.

Use Queues for work that can be processed asynchronously. Return a provider-appropriate acknowledgement after the required durable handoff. The precise acknowledgement policy must consider the provider's retry rules and what happens if enqueueing fails.

Never enqueue raw personal payloads unless the data flow has been explicitly justified and secured.

## 7. Per-event error isolation

If a callback includes multiple events, define whether one invalid event should reject the entire request or be isolated. For systems that process independent changes, per-event isolation can prevent one malformed record from blocking unrelated events.

Use safe error categories such as:
- invalid_signature
- body_too_large
- malformed_json
- unsupported_event
- duplicate_event
- queue_publish_failed
- persistence_failed

Keep raw payloads out of logs.

## 8. Meta WhatsApp-specific rules

- Subscribe only to the webhook fields required by the product.
- Preserve the approved WABA and phone number relationship.
- Do not re-register or disrupt WhatsApp Business Coexistence for unrelated Worker work.
- Respect the WhatsApp customer-service window and approved message-template requirements.
- Do not treat an inbound message as marketing consent.
- Confirm API send success before reporting that a message was sent.
- Keep one clear owner for customer-facing replies.

## 9. RUA responder boundary

The RUA project records Meta Business Agent as the primary customer-facing responder. The Worker is responsible for webhook operations, event processing, storage, support events, and controlled background work.

The Worker must not create a second AI response for the same customer message. Before changing response behavior, inspect webhook echo events, sender identity, app subscriptions, and the official Meta integration model.

## 10. Webhook test matrix

| Test | Expected property |
| --- | --- |
| Correct signature | Accepted for supported processing |
| Incorrect signature | Rejected without processing |
| Missing signature | Rejected where signature is required |
| Oversized request | Rejected before unbounded parsing |
| Malformed JSON | Safe 4xx response |
| Unknown event | Ignored or safely classified by explicit policy |
| Duplicate event | No duplicate business effect |
| Queue outage | Clear failure or safe retry policy; no false acknowledgement |
| Multiple event changes | Isolated handling where designed |
| Echo/outbound event | No second customer reply |

## Official references

- [Meta WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/)
- [Meta webhook setup](https://developers.facebook.com/docs/whatsapp/cloud-api/guides/set-up-webhooks/)
- [Meta webhook components](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/)
