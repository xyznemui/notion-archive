# DEWAWIBU WEB — Security, Privacy, and Release Readiness

## 1. Security boundaries

DEWAWIBU WEB is a separate public portal with its own Worker and D1 database. Its users, Owner operations, provider credentials, and customer records must not share runtime secrets or database bindings with RUA.

## 2. Public and authenticated routes

Classify every endpoint:

| Class | Example | Control |
| --- | --- | --- |
| Public read | Catalogue or public feature detail | Output validation, caching policy, rate limiting |
| Authenticated read | User profile or favorites | Valid session and user-scoped query |
| Authenticated write | Update profile or favorites | Session, CSRF protection where relevant, input schema, audit |
| Owner read | Operational dashboard | Access gate and Owner role |
| Owner write | Membership activation or moderation | Strong authorization, audit, validation, confirmation |
| Provider proxy | Call external API | Server-side secret, adapter allowlist, quota, output filtering |

Every route should declare its authorization requirement explicitly. Never treat a client-side hidden button as access control.

## 3. Secrets and browser bundles

Secrets must never appear in:
- Public GitHub files.
- Browser JavaScript bundles.
- HTML source.
- Client-side local storage.
- Application logs.
- Screenshots or support exports.

Use a server-side secret binding and expose only safe result data to the browser. Rotate credentials if they are committed, leaked, or copied into public artifacts.

## 4. Input and output security

- Validate input types, sizes, ranges, and allowed values.
- Use prepared SQL statements.
- Escape user-controlled text in HTML.
- Avoid rendering untrusted HTML.
- Validate redirect destinations.
- Limit pagination and result size.
- Normalize file names and object keys.
- Add rate limits to login, search, and provider proxy routes.
- Do not return internal stack traces to users.

## 5. Authentication controls

The recorded snapshot describes password hashing, secure session cookies, rate limiting, and per-user data separation. It also lists email verification delivery, password reset delivery, MFA/passkeys, and complete recovery flows as outstanding at that time.

Treat these as explicit release gates if the product promises a complete account lifecycle.

## 6. Privacy and data lifecycle

For each data category, document:
- Purpose.
- Data owner.
- Personal data classification.
- Collection point.
- Access roles.
- Retention period.
- Export behavior.
- Deletion behavior.
- Backup and downstream copies.

Deletion should not be advertised as instant and complete unless the system accounts for database rows, object storage, logs, backups, analytics, and third-party processors within the applicable policy.

## 7. Legal and compliance gates

The project record identifies Indonesian personal-data protection review, PSE assessment, final privacy/terms pages, and legal review as remaining gates in its recorded snapshot.

Do not describe draft legal documents as approved or claim regulatory compliance based only on a website deployment. Obtain qualified legal review for the relevant jurisdiction and business model.

## 8. Advertising and monetization

The source notes list membership revenue and possible advertising as future monetization paths. Before adding live advertising:
- Obtain required publisher approval.
- Review applicable consent and privacy requirements.
- Keep advertising away from private communication, account, workspace, editor, and checkout flows as specified by the project.
- Do not expose personal or sensitive data to ad scripts.
- Make disclosure and consent choices understandable.

## 9. Release checklist

- [ ] Source commit and build artifact identified.
- [ ] Tests pass on the exact release candidate.
- [ ] D1 migrations reviewed and tested.
- [ ] Secrets are server-side and absent from Git.
- [ ] Public/authenticated/Owner route boundaries tested.
- [ ] Account isolation negative tests pass.
- [ ] Payment state cannot be set by a user request.
- [ ] Provider status labels match real test evidence.
- [ ] Export and deletion behavior reviewed.
- [ ] Logs and error responses are privacy-safe.
- [ ] Current legal and privacy review is documented.
- [ ] Rollback and database recovery plan is available.
- [ ] Post-deploy health and smoke checks are recorded.

## 10. Recorded snapshot limitations

As of the project's 23 December 2026 record:
- Email verification and reset-email delivery were incomplete.
- MFA/passkeys were not configured.
- Full recovery flows and authenticated end-to-end coverage still needed work.
- Automated payment settlement and refund workflows were not recorded as live.
- Most provider directory entries were not connected.
- Legal and privacy review gates remained outstanding.
- Publisher approval and live ad scripts were not recorded.

These are historical statements. Verify current project state before presenting them as current limitations.

## Sources

- [DEWAWIBU WEB Notion project record](https://app.notion.com/p/43e7a9dcc2cb8110bbc1fb7001010296)
- [DEWAWIBU WEB curated overview](dewawibu-web-universal-digital-universe.md)
- [Full Notion export](../archive/raw/notion-dewawibu-web-universal-digital-universe.md)
