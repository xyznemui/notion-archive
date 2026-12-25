# Testing Cloudflare Workers and Building CI Pipelines

## 1. Why test in the Workers runtime?

A Worker runs in a runtime with APIs, event handlers, and bindings that differ from a regular Node.js process. A unit test that passes in Node.js may still fail when it runs with the actual Worker runtime or configured bindings.

Cloudflare's Workers Vitest integration runs tests in a local Workers runtime and can exercise bindings such as D1, KV, R2, Durable Objects, and Queues through local simulation. It is a useful default for Worker unit and integration testing.

## 2. A layered test strategy

| Layer | Test target | Typical checks |
| --- | --- | --- |
| Static | Source and config | Syntax, type checks, lint, dependency audit |
| Unit | Pure functions | Validation, normalization, classification, policy rules |
| Runtime unit | Worker runtime | Request handlers, bindings, compatibility flags |
| Integration | Multiple components | Queue consumer, D1 writes, service binding behavior |
| Contract | External boundaries | Meta webhook signature, event schema, provider adapter |
| End-to-end | User/business journey | Test message, protected admin path, verified result |
| Operational | Deployed environment | Health, logs, deployment version, Queue backlog |

Do not call a test "end-to-end" if it only checks a function return value.

## 3. Suggested test pyramid

```mermaid
flowchart TD
    E2E[Small number of end-to-end tests]
    INT[Component and integration tests]
    UNIT[Many focused unit and runtime tests]
    STATIC[Static analysis and config checks]
    STATIC --> UNIT --> INT --> E2E
```

Keep tests fast and deterministic at the bottom. Use external test accounts and sandbox endpoints for provider contract tests. Avoid sending real customer messages in CI.

## 4. What to test in a webhook

- Valid signature and invalid signature.
- Missing signature header.
- Body at and above the configured size limit.
- Malformed JSON and unexpected payload shapes.
- Wrong HTTP method and unknown path.
- Duplicate event delivery.
- Multiple events in one callback.
- One bad event beside one valid event.
- Queue publish failure.
- Safe error responses and sanitized logs.

## 5. What to test in a Queue consumer

- Valid and invalid schema versions.
- Duplicate event IDs.
- Partial batch failure.
- D1 unavailable or constraint failure.
- Consumer retry and acknowledgement behavior.
- Quarantine after bounded failure.
- Idempotent replay.
- Maximum concurrency and downstream rate limits.

## 6. D1 and Durable Object tests

Test migrations from both:
- A clean database.
- A database representing the previous release.

For Durable Objects, test multiple requests to one object identity, restart behavior, durable state, alarms, and migration compatibility.

Never use production customer data as test fixtures. Use fabricated identifiers and synthetic content.

## 7. Cloudflare Vitest example

An illustrative Vitest configuration:

```ts
import { cloudflareTest } from "@cloudflare/vitest-pool-workers";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    cloudflareTest({
      // Configure the Wrangler project and environment used by tests.
      wrangler: { configPath: "./wrangler.jsonc" }
    })
  ]
});
```

Cloudflare's Workers testing integration evolves. Follow the current official setup instructions and package name for the date you implement this; use the official docs rather than blindly copying this illustrative fragment.

## 8. CI pipeline stages

A safe pipeline can follow this sequence:

1. Checkout the exact commit.
2. Install dependencies using a lockfile.
3. Run formatting, lint, type checks, and syntax checks.
4. Run unit and runtime tests.
5. Run integration tests against isolated resources.
6. Scan dependencies and repository content for exposed secrets.
7. Build the exact deployment artifact.
8. Run a dry-run or configuration validation.
9. Require an authorized production release step.
10. Deploy and verify active version, traffic, health, and logs.

Separate credentials for CI from personal developer credentials. Use a narrowly scoped Cloudflare API token and protect it as a repository/environment secret. Avoid giving pull-request code access to production deployment secrets.

## 9. CI security

- Run untrusted pull requests without production secrets.
- Pin third-party GitHub Actions to reviewed versions or immutable references.
- Set minimal workflow permissions.
- Protect production environments with required reviewers where appropriate.
- Avoid printing environment variables.
- Store artifacts with controlled retention.
- Keep staging and production credentials separate.
- Audit who can modify workflows and deploy branches.

## 10. RUA test plan

The project record describes syntax checks, local tests, signed-webhook tests, duplicate-event checks, invalid-signature checks, health checks, synthetic Queue processing, and dry-run integration jobs.

A future maintainer should preserve those checks and extend them with:
- Queue failure and replay tests.
- D1 migration compatibility tests.
- Authenticated Access + Worker admin-guard tests.
- Service-binding contract tests if direct calls are used.
- Regression tests for no duplicate customer replies.
- Tests that prove provider adapters cannot execute while dry-run is enabled.

## 11. Evidence format

For each release, record:

- Commit SHA and artifact hash.
- Tool versions.
- Test command.
- Test environment.
- Test result and timestamp.
- What was not tested.
- External dependencies mocked or real.
- Any manual test performed.

## Official references

- [Workers testing](https://developers.cloudflare.com/workers/testing/)
- [Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)
- [Workers best practices](https://developers.cloudflare.com/workers/best-practices/)
- [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
