# Cloudflare R2 — Object Storage Guide

## 1. What object storage is for

R2 is object storage for files and binary objects: images, exports, documents, media, generated artifacts, and backups. It is not a relational database and should not be used as a substitute for D1 or Durable Objects.

## 2. Common architecture

```mermaid
flowchart LR
    U[User or service] --> API[Worker API]
    API --> AUTH[Authorization and validation]
    AUTH --> R2[(R2 bucket)]
    API --> DB[(D1 metadata)]
    CDN[Public delivery layer] --> R2
```

A common design stores:
- File bytes and object metadata in R2.
- Ownership, permissions, upload status, and searchable business metadata in D1.
- Short-lived upload/download permissions in signed URLs where appropriate.

## 3. Object key design

Use opaque, structured keys such as:

`uploads/<tenant-id>/<yyyy>/<mm>/<random-object-id>`

Do not use names or email addresses in public object keys. Avoid exposing predictable customer identifiers. Define whether keys are immutable, versioned, or overwritten.

## 4. Upload validation

Before accepting an upload:
1. Authenticate the user.
2. Authorize the user for the target collection.
3. Enforce a maximum size.
4. Validate the allowed media type from both request metadata and file content where possible.
5. Generate the object key server-side.
6. Apply malware scanning or content inspection where the risk requires it.
7. Store a metadata record and upload state.
8. Define cleanup behavior for incomplete uploads.

Do not trust the filename or Content-Type header by itself.

## 5. Public and private objects

Public delivery should be a deliberate product decision. Private documents should not become public merely because the bucket is configured for easy access.

Use a Worker authorization layer or controlled signed URLs for private content. Consider caching, revocation delay, origin access, and URL leakage in the threat model.

## 6. Lifecycle and retention

For each object category, specify:
- Owner and purpose.
- Maximum size and permitted formats.
- Retention period.
- Deletion behavior.
- Backup and recovery requirements.
- Whether legal or audit retention applies.

Keep metadata consistent when objects are deleted. Design cleanup jobs to be idempotent and observable.

## 7. RUA and DEWAWIBU boundary

The 25 December 2026 RUA resource inventory does not list an R2 bucket. Do not add R2 to the RUA inventory or claim it is connected without live evidence.

DEWAWIBU WEB has its own independent architecture. Any future object storage for that portal must be reviewed separately and must not reuse RUA's credentials or data boundary.

## 8. Security checklist

- [ ] Private by default for user uploads.
- [ ] Server-generated opaque object keys.
- [ ] Authentication and object-level authorization.
- [ ] Size and content-type validation.
- [ ] Short-lived access links where suitable.
- [ ] No secrets or personal identifiers in public URLs.
- [ ] Retention, deletion, and orphan cleanup defined.
- [ ] Access logs and errors do not expose private content.

## Official references

- [Cloudflare R2](https://developers.cloudflare.com/r2/)
- [R2 Workers API](https://developers.cloudflare.com/r2/api/workers/workers-api-reference/)
- [R2 presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/)
- [R2 lifecycle rules](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)
