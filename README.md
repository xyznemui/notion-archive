# Notion Archive

<p align="center">
  <img src="assets/archive-cover.svg" alt="Notion Archive — Ruang" width="100%" />
</p>

<p align="center">
  <strong>Knowledge base · Project records · Cloudflare learning library · Media gallery</strong><br />
  A structured public archive of selected Notion knowledge and technical documentation.
</p>

<p align="center">
  <a href="projects/README.md">Projects</a> ·
  <a href="cloudflare/README.md">Learn Cloudflare</a> ·
  <a href="media/README.md">Animation Gallery</a> ·
  <a href="https://xyznemui.github.io/notion-archive/showcase/">Live UI Lab</a> ·
  <a href="showcase/README.md">UI Lab Docs</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="docs/README.md">Documentation</a> ·
  <a href="memories/README.md">Memories</a> ·
  <a href="workspace/README.md">Workspace</a> ·
  <a href="archive/README.md">Source exports</a>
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
| Main topics | RUA, Cloudflare, DEWAWIBU WEB, agent context, tutorials |

This repository is a public documentation snapshot of selected Notion knowledge. It includes curated project guides, preserved source exports, tutorials, practical exercises, architecture decisions, incident procedures, and a source-attributed media gallery.

## Choose your path

| If you want to… | Start here |
| --- | --- |
| Learn Cloudflare from beginner to maintainer | [Cloudflare Learning Hub](cloudflare/README.md) |
| Understand Workers and Wrangler | [Workers fundamentals](cloudflare/workers-fundamentals.md) |
| Learn Queues, retries, and idempotency | [Queues and event-driven design](cloudflare/queues-and-events.md) |
| Learn D1, KV, Durable Objects, and R2 | [Storage and recovery guides](cloudflare/README.md) |
| Understand API design and webhook validation | [API design](cloudflare/api-design.md) · [Webhook engineering](cloudflare/webhook-engineering.md) |
| Understand security and trust boundaries | [Security model](cloudflare/security-model.md) |
| Troubleshoot incidents | [Incident runbooks](cloudflare/incident-runbooks.md) |
| Practice with safe exercises | [Hands-on labs](cloudflare/learning-labs.md) |
| Understand project decisions | [RUA architecture decisions](cloudflare/architecture-decisions.md) |
| Explore DEWAWIBU account, payments, and architecture | [DEWAWIBU project guides](projects/README.md) |
| View all ten animations from the X post | [ARTIFICIAL MESSIAH WAR gallery](media/README.md) |
| Try 24 interactive UI features | [Ruang UI Lab](showcase/README.md) |
| Contribute a source-backed improvement | [Contributing guide](CONTRIBUTING.md) |
| Find original Notion source records | [Source manifest](SOURCES.md) |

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

The [Cloudflare architecture guide](cloudflare/rua-platform.md) explains the components. The [learning path](cloudflare/learning-path.md) teaches the concepts in sequence.

## Media gallery

The [ARTIFICIAL MESSIAH WAR gallery](media/README.md) lists all ten animated media attachments from the referenced X post, with public preview images, direct playback links, and creator attribution. The animations remain hosted by X; this repository does not claim ownership or redistribute the original files.

The [Ruang UI Lab](https://xyznemui.github.io/notion-archive/showcase/) is published on GitHub Pages and includes 24 working, browser-based interface interactions: motion, feedback, navigation, charts, controls, validation, and customization. Read the [showcase guide](showcase/README.md) or open the [site landing page](https://xyznemui.github.io/notion-archive/).

## Archive map

```text
notion-archive/
├── assets/                 # Visual assets
├── archive/raw/            # Long-form Notion exports
├── cloudflare/             # Tutorials, architecture, and operations
├── docs/                   # Archive guide and maintenance
├── documents/              # Operating guides
├── media/                  # Source-attributed external animation gallery
├── memories/               # Saved preferences and decisions
├── profile/                # Workspace About page
├── projects/               # Curated project overviews and guides
├── showcase/               # 24 interactive UI demos
└── workspace/              # Other workspace pages and database notes
```

## Public repository and privacy

This repository is **public**. Anyone can read and copy its contents. Do not commit access tokens, API keys, passwords, OTPs, private keys, cookies, customer message bodies, phone numbers, or private workspace material.

Runtime credentials belong in Cloudflare secret stores, not GitHub. If sensitive material is found in current files or commit history, remove it and rotate the affected credential; deleting a current file alone does not erase historical commits.

## Accuracy and freshness

This is a **point-in-time export**, not a live Notion-to-GitHub sync. RUA infrastructure notes are based on a 25 December 2026 snapshot; DEWAWIBU WEB notes are based on a 23 December 2026 snapshot. They do not guarantee the current state of Cloudflare or Meta. Check live configuration before making operational changes.

Educational examples are intended for learning. Use synthetic data and isolated resources; never point practice exercises at production.

---

<p align="center">
  <sub>Public documentation and learning archive · Snapshot: 2026-12-25</sub>
</p>
