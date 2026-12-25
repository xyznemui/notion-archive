# Project index

Two main project records are preserved in this archive. They share documentation conventions but have separate runtime infrastructure.

| Project | Main role | Recorded snapshot | Read |
| --- | --- | --- | --- |
| **RUA** | Meta WhatsApp webhook, customer-support event pipeline, and controlled integration jobs | 25 Dec 2026 · application v6.9.4 and sidecars v1.0.0 | [RUA project overview](rua-whatsapp-cloud-api-cloudflare-worker.md) |
| **DEWAWIBU WEB** | Public digital-tools portal, membership, provider directory, and Owner operations | 23 Dec 2026 · application v1.4.8 / Worker version 61 | [DEWAWIBU WEB overview](dewawibu-web-universal-digital-universe.md) |

## RUA — WhatsApp operations

RUA keeps Meta Business Agent as its primary customer responder. The Cloudflare Worker handles webhook processing and operational sidecars. The integration Worker was recorded in safe dry-run mode.

- [Curated architecture and operational overview](rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Cloudflare infrastructure and learning hub](../cloudflare/README.md)
- [Workers, Queues, D1 and system architecture](../cloudflare/rua-platform.md)
- [Webhook engineering](../cloudflare/webhook-engineering.md)
- [API and provider integration design](../cloudflare/api-design.md)
- [Security and reliability](../cloudflare/security-model.md)
- [Incident runbooks](../cloudflare/incident-runbooks.md)
- [Architecture decisions](../cloudflare/architecture-decisions.md)
- [Full Notion source export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)

## DEWAWIBU WEB — Universal Digital Universe

DEWAWIBU WEB is a separate portal project. The source record documents its own Cloudflare Worker, D1 database, feature catalogue, membership and Owner operations, plus outstanding security, payment, provider, and legal gates.

- [Curated architecture and release overview](dewawibu-web-universal-digital-universe.md)
- [Detailed architecture and product engineering](dewawibu-architecture-guide.md)
- [Accounts, membership and entitlements](dewawibu-account-and-membership.md)
- [Payments and provider integrations](dewawibu-payments-and-integrations.md)
- [Security, privacy and release readiness](dewawibu-security-and-release.md)
- [Full Notion source export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)

## Media

- [ARTIFICIAL MESSIAH WAR — ten animated media attachments](../media/README.md). The gallery links to the original X-hosted MP4 streams and retains creator attribution.

## Infrastructure boundary

RUA and DEWAWIBU WEB are separate systems. Do not reuse, move, or modify one project's runtime secrets, database bindings, webhook configuration, or production resources as part of work on the other project.
