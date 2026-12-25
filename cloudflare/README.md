# Cloudflare Infrastructure

This section documents the Cloudflare infrastructure recorded for the RUA project. It is an operational reference, not a live dashboard or deployment tool.

## Contents

- [RUA platform architecture](rua-platform.md) — Workers, Queues, D1, service bindings, data flow, and component responsibilities.
- [Operations and security](operations.md) — Access controls, health checks, deployment safeguards, privacy boundaries, and verification checklist.

## Scope

The documented platform consists of the RUA Meta webhook Worker, two supporting Workers, two Queues, and one D1 database. The DEWAWIBU WEB portal is a separate project and is not part of this RUA infrastructure inventory.

## Source of truth

The source snapshot is the RUA project record in Notion, last fetched on 25 December 2026:

- [RUA WhatsApp Cloud API — Cloudflare Worker](https://app.notion.com/p/4317a9dcc2cb81e69cfcc8a3dca915a9)
- [Curated repository project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Full chronological Notion export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)

All statuses below are dated records, not guarantees about the current live state. Verify the Cloudflare dashboard before operational changes.
