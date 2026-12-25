# Notion Archive

<p align="center">
  <img src="assets/archive-cover.svg" alt="Notion Archive — Ruang" width="100%" />
</p>

<p align="center">
  <strong>Personal knowledge base · Project records · Agent context</strong><br />
  A carefully organized, private snapshot of selected Notion workspace content.
</p>

<p align="center">
  <a href="projects/README.md">Projects</a> ·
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
| Visibility | **Private** |
| Default branch | `main` |
| Snapshot date | **25 December 2026** |
| Source | Connected Notion workspace |
| Main language | Indonesian, with original English technical terms preserved |

This repository is the durable GitHub copy of selected Notion knowledge. It is designed to be readable first, with the original long-form project exports retained separately for reference.

## Start here

| I want to… | Open |
| --- | --- |
| Check the complete Notion source list | [Source manifest](SOURCES.md) |
| Understand the archive and its structure | [Documentation guide](docs/README.md) |
| Review the RUA WhatsApp project | [RUA project overview](projects/rua-whatsapp-cloud-api-cloudflare-worker.md) |
| Review the DEWAWIBU WEB project | [DEWAWIBU WEB overview](projects/dewawibu-web-universal-digital-universe.md) |
| See all saved preferences | [Notion memories](memories/README.md) |
| Browse other workspace pages | [Workspace index](workspace/README.md) |
| Compare a summary with its full original export | [Raw source archive](archive/README.md) |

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

## Archive map

```text
notion-archive/
├── assets/                 # Visual assets used by this README
├── archive/
│   └── raw/                # Preserved long-form Notion exports
├── docs/                   # How to read, maintain, and verify the archive
├── documents/              # Operating guides and durable instructions
├── memories/               # Saved Notion preferences and decisions
├── profile/                # Workspace About page
├── projects/               # Curated project overviews and project index
└── workspace/              # Other Notion pages and database descriptions
```

## Architecture snapshots

The two projects are separate systems. Their infrastructure and credentials must not be mixed.

```mermaid
flowchart LR
    N[Notion workspace] --> E[Curated Markdown export]
    E --> G[Private GitHub archive]
    G --> R[RUA project records]
    G --> D[DEWAWIBU project records]
    G --> M[Memories and workspace notes]
```

- **RUA** owns the WhatsApp webhook and its support/event-processing sidecars.
- **DEWAWIBU WEB** owns its independent public portal Worker and D1 database.
- The archive stores documentation; it does not deploy either project or synchronize runtime secrets.

## Archive coverage

This snapshot contains **13 Notion page records** identified through the connected workspace: 10 pages returned by the user-created-page listing, the About page, and 2 saved memory entries. The source databases and their records are indexed in the workspace and memory sections.

The project pages in `projects/` are curated reading copies. Their long-form source exports are preserved under `archive/raw/`. This avoids forcing readers to navigate a single extremely long Notion dump while keeping the original record available.

## Privacy and handling

- The repository is **Private**. Keep it private.
- Never commit access tokens, API keys, passwords, OTPs, private keys, cookies, or customer message contents.
- Use Cloudflare or provider secret stores for runtime credentials; this repository is not a secret manager.
- Project identifiers and deployment metadata are documentation, not proof of current live state.
- Read status notes with their recorded dates. A snapshot does not automatically refresh when Notion or production infrastructure changes.

## Keeping it current

This is a **point-in-time export**, not a live Notion-to-GitHub sync. When the Notion workspace changes, refresh the affected source pages, update the export date and source metadata, and verify every changed file on GitHub.

See [the archive maintenance guide](docs/README.md) for the recommended update process.

---

<p align="center">
  <sub>Maintained as a private knowledge archive · Export snapshot: 2026-12-25</sub>
</p>
