# Documentation Guide

This repository combines selected Notion exports, curated project records, educational material, and source-attributed external media. Use this page to navigate the knowledge base and understand the evidence behind each document.

## Recommended reading paths

### New reader
1. Start with the [repository homepage](../README.md).
2. Browse the [project index](../projects/README.md).
3. Choose a project overview and note its snapshot date.
4. Read the [Cloudflare learning hub](../cloudflare/README.md).
5. Use the [glossary](../cloudflare/glossary.md) when technical terms are unfamiliar.
6. Open the [animation gallery](../media/README.md) for the referenced X post.
7. Try the [24-interaction UI Lab](https://xyznemui.github.io/notion-archive/showcase/) or read the [showcase guide](../showcase/README.md).

### RUA maintainer
1. Read the [RUA project overview](../projects/rua-whatsapp-cloud-api-cloudflare-worker.md).
2. Review the [RUA platform architecture](../cloudflare/rua-platform.md).
3. Follow the [Cloudflare learning path](../cloudflare/learning-path.md).
4. Read the [API design](../cloudflare/api-design.md), [security model](../cloudflare/security-model.md), [reliability guide](../cloudflare/reliability-patterns.md), and [operations guide](../cloudflare/operations.md).
5. Practice with the [hands-on labs](../cloudflare/learning-labs.md) using synthetic data only.
6. Review [architecture decisions](../cloudflare/architecture-decisions.md) before proposing structural changes.

### DEWAWIBU WEB reader
1. Read the [DEWAWIBU WEB overview](../projects/dewawibu-web-universal-digital-universe.md).
2. Read the [architecture guide](../projects/dewawibu-architecture-guide.md).
3. Review [accounts and membership](../projects/dewawibu-account-and-membership.md).
4. Review [payments and integrations](../projects/dewawibu-payments-and-integrations.md).
5. Review [security and release readiness](../projects/dewawibu-security-and-release.md).
6. Open its [full Notion source export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md).

## Archive principles

| Principle | How it is applied |
| --- | --- |
| Readable first | Curated project overviews summarize architecture, decisions, limits, and milestones. |
| Source preserved | Long-form original exports are retained under `archive/raw/`. |
| Date-aware | Operational statements are tied to a snapshot date or source metadata. |
| Honest status | Planned, staged, deployed, verified, and not-tested states are not interchangeable. |
| Public-safe | The repository is public; secrets and customer content must never be committed. |
| Learning-oriented | Educational guides explain concepts and identify examples that are not production-ready. |
| Attribution-aware | External media galleries retain the original source link and do not imply ownership. |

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

## Source-backed facts versus learning recommendations

Each project guide should distinguish:
- **Recorded fact:** explicitly stated in the source page or deployment record.
- **Historical status:** a fact tied to an earlier snapshot.
- **Recommendation:** an engineering suggestion, not necessarily implemented.
- **Illustrative example:** teaching code or diagrams that are not production configuration.
- **Unverified:** a claim that requires a new live check.

## Contributing and review

Read the [contributing guide](../CONTRIBUTING.md) before editing. New documents should have a clear audience, source links, snapshot dates, code examples labelled as illustrative or tested, and a public-safety review.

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
- [ ] External media retains source and creator attribution.

## Source references

- [Notion Agent Operating Guide](../documents/agent-operating-guide.md)
- [Original RUA export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Original DEWAWIBU WEB export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)
- [Original X post for media gallery](https://x.com/KungfuHavestyle/status/2136181124699427291)
- [Ruang UI Lab — interactive showcase](../showcase/README.md)
