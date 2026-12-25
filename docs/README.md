# Documentation Guide

This repository combines selected Notion exports, curated project records, and educational documentation. Use this guide to understand the structure and choose a safe reading path.

## Recommended reading paths

### New reader
1. Start with the [repository homepage](../README.md).
2. Browse the [project index](../projects/README.md).
3. Choose a project overview and note its snapshot date.
4. Read the [Cloudflare learning hub](../cloudflare/README.md) if you want to understand the infrastructure.
5. Use the [glossary](../cloudflare/glossary.md) when technical terms are unfamiliar.

### RUA maintainer
1. Read the [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md).
2. Review the [RUA platform architecture](../cloudflare/rua-platform.md).
3. Follow the [Cloudflare learning path](../cloudflare/learning-path.md).
4. Read the [security model](../cloudflare/security-model.md) and [operations guide](../cloudflare/operations.md).
5. Practice with the [hands-on labs](../cloudflare/learning-labs.md) using synthetic data only.

### DEWAWIBU WEB reader
1. Read the [DEWAWIBU WEB overview](../projects/dewawibu-web-universal-digital-universe.md).
2. Open its [full Notion source export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md).
3. Keep its Worker, D1 database, credentials, and deployment separate from RUA.

## Archive principles

| Principle | How it is applied |
| --- | --- |
| Readable first | Curated project overviews summarize architecture, decisions, limits, and milestones. |
| Source preserved | Long-form original exports are retained under `archive/raw/`. |
| Date-aware | Operational statements are tied to a snapshot date or source metadata. |
| Honest status | Planned, staged, deployed, verified, and not-tested states are not interchangeable. |
| Public-safe | The repository is public; secrets and customer content must never be committed. |
| Learning-oriented | Educational guides explain concepts and identify where examples are illustrative rather than production-ready. |

## Project separation

```mermaid
flowchart TD
    ARCHIVE[Public documentation archive]
    ARCHIVE --> RUA[RUA WhatsApp system]
    ARCHIVE --> WEB[DEWAWIBU WEB portal]
    RUA -. separate resources and secrets .- WEB
```

- RUA uses its own Meta WhatsApp webhook, Workers, Queues, and support D1 database.
- DEWAWIBU WEB uses its own public portal Worker and D1 database.
- Similar use of Cloudflare does not make the projects one deployment or one security boundary.

## How to update an export

1. Read the latest Notion source page and check for truncated or omitted content.
2. Record the source URL, snapshot date, and page last-edited timestamp when available.
3. Preserve the previous long-form source export before replacing a curated document.
4. Update curated pages only with facts supported by the source.
5. Separate deployment identifiers, test results, open issues, and limitations.
6. Verify changed files on GitHub and check relative Markdown links.
7. Update source dates and indexes if archive scope changes.
8. Review all content for public disclosure before committing.

## Safety checklist

- [ ] No API key, access token, password, OTP, cookie, or private key.
- [ ] No customer message text or unnecessary personal data.
- [ ] No statement that a staged release is live.
- [ ] No statement that a provider is connected without an end-to-end check.
- [ ] No payment, privacy, advertising, or legal readiness claim without evidence.
- [ ] No RUA / DEWAWIBU infrastructure crossover.
- [ ] No tutorial exercise points at production resources.

## Source references

- [Notion Agent Operating Guide](../documents/agent-operating-guide.md)
- [Original RUA export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Original DEWAWIBU WEB export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)
