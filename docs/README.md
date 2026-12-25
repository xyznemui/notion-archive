# Documentation guide

This folder explains how the archive is structured and how to read the project records safely.

## Recommended reading path

1. Start with the [repository homepage](../README.md).
2. Review the [project index](../projects/README.md).
3. Read the relevant curated project overview.
4. Open its preserved Notion export only when the exact chronology, source wording, or deployment detail is needed.
5. Use [memory records](../memories/README.md) for durable preferences and decisions.

## Archive principles

| Principle | How it is applied |
| --- | --- |
| Readable first | Curated project overviews summarize the current recorded architecture, decisions, limits, and milestones. |
| Source preserved | Long-form original exports are retained under `archive/raw/`. |
| Date-aware | Every operational statement is tied to the snapshot date or original source metadata where available. |
| Honest status | Planned, staged, deployed, verified, and not-tested states are not treated as interchangeable. |
| Private by default | This repository remains private; credentials and customer content do not belong here. |

## Project separation

```mermaid
flowchart TD
    ARCHIVE[Private documentation archive]
    ARCHIVE --> RUA[RUA WhatsApp system]
    ARCHIVE --> WEB[DEWAWIBU WEB portal]
    RUA -. no shared runtime secrets .- WEB
```

- RUA uses its own Meta WhatsApp webhook, Workers, Queues, and support D1 database.
- DEWAWIBU WEB uses its own public portal Worker and D1 database.
- Similar use of Cloudflare does not make the projects one deployment or one security boundary.

## How to update an export

1. Read the latest Notion source page and check whether the page has truncated or omitted content.
2. Record the source URL, snapshot date, and page last-edited timestamp when available.
3. Preserve the previous long-form source export before replacing a curated document.
4. Update the curated page with only facts supported by the source.
5. Keep deployment identifiers, tests, open issues, and limitations clearly separated.
6. Verify the updated file on GitHub and check all relative Markdown links.
7. Update the export date and this repository's file/index counts if the archive scope changed.

## Safety checklist

- [ ] No API key, access token, password, OTP, cookie, or private key.
- [ ] No customer message text or unnecessary personal data.
- [ ] No statement that a staged release is live.
- [ ] No statement that a provider is connected without an end-to-end check.
- [ ] No payment, privacy, advertising, or legal readiness claim without evidence.
- [ ] No RUA / DEWAWIBU infrastructure crossover.

## Source references

- [Notion Agent Operating Guide](../documents/agent-operating-guide.md)
- [Original RUA export](../archive/raw/notion-rua-whatsapp-cloud-api-cloudflare-worker.md)
- [Original DEWAWIBU WEB export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)
