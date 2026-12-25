# Notion Archive

<p align="center">
  <img src="assets/archive-cover.svg" alt="Notion Archive — Ruang" width="100%" />
</p>

<p align="center">
  <strong>Personal knowledge base · Project records · Agent context</strong><br />
  A structured snapshot of selected Notion workspace content and technical project documentation.
</p>

<p align="center">
  <a href="projects/README.md">Projects</a> ·
  <a href="cloudflare/README.md">Cloudflare</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="memories/README.md">Memories</a> ·
  <a href="workspace/README.md">Workspace index</a> ·
  <a href="archive/README.md">Original exports</a>
</p>

---

## At a glance

| Property | Value |
| --- | --- |
| Workspace | **Ruang ‽ɴɪ̸͢ʀᴇ** |
| Repository | `xyznemui/notion-archive` |
| Visibility | **Public** |
| Default branch | `main` |
| Snapshot date | **25 December 2026** |
| Source | Connected Notion workspace |
| Main language | Indonesian, with original English technical terms preserved |

This repository is a public documentation snapshot of selected Notion knowledge. It is organized for readability, with curated project guides and preserved long-form source exports.

## Start here

| I want to… | Open |
| --- | --- |
| Check the complete Notion source list | [Source manifest](SOURCES.md) |
| Review the RUA WhatsApp project | [RUA project overview](projects/rua-whatsapp-cloud-api-cloudflare-worker.md) |
| Explore RUA Cloudflare infrastructure | [Cloudflare documentation](cloudflare/README.md) |
| Read Cloudflare architecture | [Workers, Queues, D1 and bindings](cloudflare/rua-platform.md) |
| Read Cloudflare operational safeguards | [Operations and security](cloudflare/operations.md) |
| Review the DEWAWIBU WEB project | [DEWAWIBU WEB overview](projects/dewawibu-web-universal-digital-universe.md) |
| Understand the archive | [Documentation guide](docs/README.md) |
| See saved preferences | [Notion memories](memories/README.md) |
| Browse workspace pages | [Workspace index](workspace/README.md) |
| Compare summaries with original exports | [Raw source archive](archive/README.md) |

## Project portfolio

<table>
  <tr>
    <td width="50%">
      <h3>RUA · WhatsApp Operations</h3>
      <p>Meta WhatsApp webhook, Cloudflare Workers, privacy-minimized event queues, support operations, and guarded integration jobs.</p>
      <p><a href="projects/rua-whatsapp-cloud-api-cloudflare-worker.md"><strong>Open project →</strong></a></p>
    </td>
    <td width="50%">
      <h3>DEWAWIBU WEB · Digital Universe</h3>
      <p>A public digital-tools portal with a feature catalogue, member accounts, membership tiers, provider directory, and Owner operations.</p>
      <p><a href="projects/dewawibu-web-universal-digital-universe.md"><strong>Open project →</strong></a></p>
    </td>
  </tr>
</table>

## RUA Cloudflare platform

```mermaid
flowchart TD
    META[Meta WhatsApp Cloud API] --> MAIN[rua-wa-webhook]
    MAIN --> Q1[[rua-support-events]]
    Q1 --> SUPPORT[rua-support-worker]
    SUPPORT --> D1[(rua-support-data · D1)]
    SUPPORT --> Q2[[rua-integration-jobs]]
    Q2 --> INTEGRATIONS[rua-integrations-worker]
    INTEGRATIONS --> D1
    AGENT[Meta Business Agent] --> CUSTOMER[WhatsApp customer]
```

- **Main webhook:** receives Meta events and publishes privacy-minimized operational records.
- **Support Worker:** classifies events, manages support cases and audit history.
- **Integrations Worker:** processes guarded asynchronous jobs; provider adapters are documented as disabled in the recorded snapshot.
- **Two Queues and one D1 database:** provide the asynchronous event and job pipeline.
- **Responder boundary:** Meta Business Agent remains the primary customer responder; Worker-generated AI replies are disabled.

See the [Cloudflare architecture guide](cloudflare/rua-platform.md) for the resource inventory and [operations guide](cloudflare/operations.md) for security and verification practices.

## Archive map

```text
notion-archive/
├── assets/                 # Visual assets
├── archive/raw/            # Long-form Notion exports
├── cloudflare/             # Cloudflare architecture and operations
├── docs/                   # Archive maintenance and documentation
├── documents/              # Operating guides
├── memories/               # Saved preferences and decisions
├── profile/                # Workspace About page
├── projects/               # Curated project overviews
└── workspace/              # Other workspace pages and database notes
```

## Archive coverage

This snapshot contains selected Notion page records, saved memory entries, project summaries, and original long-form exports. It is not a complete export of every Notion database row, uploaded file, or workspace resource.

The project pages in `projects/` are curated reading copies. Their long-form source exports are preserved under `archive/raw/`.

## Public repository and privacy

This repository is **public**. Anyone can read and copy its contents. Before adding or retaining material, review it for:

- Access tokens, API keys, passwords, OTPs, private keys, cookies, and secret values.
- Customer message bodies, phone numbers, names, or other personal data.
- Private Notion content or internal operational details that should not be public.
- Account identifiers or deployment metadata that are unnecessary for public documentation.

Runtime credentials belong in Cloudflare secret stores, not GitHub. This archive is not a secret manager. If sensitive material is found in current files or commit history, remove it and rotate the affected credential; deleting a current file alone does not erase historical commits.

## Keeping it current

This is a **point-in-time export**, not a live Notion-to-GitHub sync. Refresh affected pages when Notion or production infrastructure changes. Update source dates and verify the resulting GitHub files. Cloudflare status notes are historical snapshots; check the live dashboard before making operational changes.

---

<p align="center">
  <sub>Public documentation archive · Export snapshot: 2026-12-25</sub>
</p>
