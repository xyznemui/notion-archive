# Contributing to Notion Archive

This is a public knowledge and learning repository. Contributions should make documentation clearer, more accurate, and safer to share.

## What belongs here

- Durable project documentation.
- Technical learning guides.
- Architecture diagrams and decision records.
- Troubleshooting and incident runbooks.
- Reproducible examples using synthetic data.
- Source-attributed media references where redistribution rights are clear.

Do not add temporary chat logs, customer exports, personal identifiers, access tokens, API keys, credentials, or private Notion material.

## Before editing

1. Read the [repository documentation guide](docs/README.md).
2. Find the relevant project and source.
3. Determine whether the change is a source-backed fact, historical status, recommendation, or illustrative example.
4. Check the last-reviewed date and snapshot date.
5. Review project boundaries so RUA and DEWAWIBU resources are not mixed.

## Documentation quality standard

A useful technical page should contain:
- Clear title and purpose.
- Intended audience and prerequisites.
- Concepts and mental model.
- Step-by-step explanation.
- Diagrams where they improve understanding.
- Example code clearly labelled as illustrative or tested.
- Failure modes and security implications.
- Testing and verification checklist.
- Links to official documentation.
- Source links and a snapshot/last-reviewed date.

Avoid:
- Unsupported claims that a feature is deployed.
- Undated statements about current pricing or product limits.
- Secrets or personal data in examples.
- Large copied passages from external sources.
- Arbitrary API calls or permissions without a threat model.

## Source and attribution rules

- Link to the original Notion page or public source.
- For external media, identify creator and source post.
- Do not copy/rehost third-party media unless permission or a suitable licence allows it.
- Keep the original source attribution visible.
- Respect trademarks and copyright.
- Prefer paraphrased explanations and short quotations.

## Status language

Use precise labels:
- **Recorded:** present in a dated source.
- **Implemented:** code or configuration exists.
- **Staged:** uploaded but not necessarily serving production traffic.
- **Deployed:** production traffic is routed to the release.
- **Verified:** named checks passed with evidence.
- **Proposed:** not yet implemented.
- **Not verified:** current evidence is unavailable.

A screenshot, provider registry entry, or green health endpoint is not by itself proof of end-to-end function.

## Examples and tests

- Use fabricated IDs and synthetic payloads.
- Do not include real customer names, phone numbers, message bodies, or tokens.
- Include the exact command and tool version when you claim a test passed.
- State what was not tested.
- Never run destructive database operations in production as part of documentation work.

## Public repository privacy review

Before opening a pull request or committing:
- Search for secret patterns.
- Inspect changed files and any generated artifacts.
- Review Git diff for customer or employee data.
- Check screenshots, logs, metadata, and URLs.
- Verify that all links and references work.
- Confirm that public access is appropriate.

If a secret is accidentally committed, rotate it immediately. Deleting the current file does not erase the secret from Git history.

## Pull request checklist

- [ ] Scope is clear and focused.
- [ ] Source links are included.
- [ ] Snapshot dates are correct.
- [ ] Facts and recommendations are separated.
- [ ] Code blocks are labelled as illustrative or tested.
- [ ] Relative links work.
- [ ] Diagrams render in GitHub Markdown.
- [ ] Interactive demos work on keyboard and mobile-sized screens.
- [ ] Reduced-motion preferences are respected.
- [ ] No secrets or personal data are present.
- [ ] Third-party media has appropriate permission and attribution.
- [ ] The relevant index/README is updated.
