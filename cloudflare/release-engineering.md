# Release Engineering — From Commit to Verified Production

## 1. Release states

Use distinct state labels:

| State | Meaning |
| --- | --- |
| Draft | Change is being designed; no release artifact |
| Implemented | Code or config change exists |
| Tested | Named tests ran and results are recorded |
| Staged | Artifact or version was uploaded but not serving production traffic |
| Deployed | Production traffic was changed to the new version |
| Verified | Required post-deploy checks passed |
| Rolled back | Traffic returned to a previous version or a recovery release |
| Superseded | A later release replaced this one |

Never call a staged version "live" unless production traffic is actually routed to it.

## 2. Pre-release review

- Identify the exact source commit and artifact hash.
- Inspect dependency and lockfile changes.
- Review the diff for secrets and personal information.
- Validate every Worker entry point.
- Review compatibility date and flags.
- Review every binding, route, trigger, and environment variable name.
- Confirm secret bindings exist without revealing their values.
- Inspect D1 and Durable Object migrations.
- Confirm the correct Cloudflare account and environment.
- Run tests against the exact release artifact.
- Prepare rollback and recovery steps.

## 3. Test gates

Required tests depend on the change but should include:
- Syntax and type checks.
- Unit tests.
- Workers runtime tests.
- Queue and D1 integration tests.
- Contract tests for provider boundaries.
- Dry-run deployment validation.
- Smoke tests for routes and health.
- Security checks for Access, secrets, and customer-data leakage.

A test result is meaningful only when the command, environment, artifact, and timestamp are recorded.

## 4. Production deployment

A production deployment should be a controlled sequence:

1. Confirm the release candidate and environment.
2. Confirm the change is additive or has a tested migration strategy.
3. Deploy the exact reviewed artifact.
4. Read back the deployment/version record.
5. Confirm traffic allocation.
6. Verify health endpoints.
7. Verify key bindings and triggers.
8. Check logs and errors.
9. Run a bounded smoke test that does not send unintended customer messages.
10. Record outcome and known limitations.

Do not change multiple unrelated infrastructure settings in one release unless the rollback and verification strategy covers all changes.

## 5. Rollback is not always enough

Code rollback does not automatically reverse:
- D1 schema migrations.
- Durable Object storage changes.
- External provider writes.
- Customer messages.
- DNS changes.
- OAuth consent grants.
- Data deletion.

Use backward-compatible migrations and explicit recovery plans. For external side effects, define compensating actions where legally and technically appropriate.

## 6. RUA release safeguards

- Keep Meta Business Agent as the primary customer responder.
- Keep Worker AI replies and customer auto-replies disabled unless a separate reviewed project decision authorizes a change.
- Preserve WABA, phone registration, and WhatsApp Coexistence.
- Preserve existing Durable Object namespaces and migrations.
- Preserve existing KV, Queue, D1, service, and secret bindings unless the reviewed release requires a deliberate change.
- Do not enable provider adapters based on registry membership.
- Do not send marketing messages without valid opt-in and policy approval.

## 7. Post-release record template

```text
Release:
Source commit:
Artifact hash:
Cloudflare account/environment:
Worker name:
Previous active version:
New version:
Deployment ID:
Traffic allocation:
Bindings checked:
Migrations checked:
Test evidence:
Health evidence:
Logs/metrics evidence:
External side effects:
Known limitations:
Rollback target:
Recovery notes:
Verified by:
Timestamp and timezone:
```

## 8. Release quality gate

A release is ready only if:
- The exact artifact is known.
- Required tests passed.
- No unresolved critical security issue remains.
- Bindings/migrations were reviewed.
- The deployment target is correct.
- Rollback/recovery is realistic.
- Post-deployment verification is defined.

## Official references

- [Wrangler deploy](https://developers.cloudflare.com/workers/wrangler/commands/#deploy)
- [Workers versions and deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/)
- [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
