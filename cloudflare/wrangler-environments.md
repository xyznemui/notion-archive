# Wrangler Configuration and Environment Management

## 1. Why configuration deserves its own review

A Worker deployment is more than a JavaScript bundle. Its behavior depends on compatibility settings, routes, bindings, secrets, migrations, triggers, and environment-specific values.

A source change that accidentally removes a binding can be more damaging than a code bug. Review configuration as production code.

## 2. What belongs in configuration

Common categories include:

| Category | Examples | Sensitive? |
| --- | --- | --- |
| Entry point | Worker source file | No |
| Compatibility | Compatibility date and flags | No |
| Non-secret variables | Feature flags, service names, safe limits | Sometimes operationally sensitive |
| Bindings | D1, KV, Queues, R2, Durable Objects, services | IDs may be sensitive depending on context |
| Secrets | API tokens, signing keys, passwords | Yes |
| Routes | Domains and path mappings | Often operationally sensitive |
| Triggers | Cron expressions, Queue consumers | No, but operationally important |
| Migrations | Durable Object class migration tags, D1 migrations | No, but production-critical |

Keep real secret values outside the repository. Do not put account credentials in a Wrangler file.

## 3. Environments

Use separate development, staging, and production targets where appropriate. Each environment should have explicit bindings and secrets.

Cloudflare's Wrangler documentation notes that many configuration settings can be inherited, while bindings and variables may need to be defined explicitly for named environments. Check the current inheritance behavior before assuming a staging configuration automatically receives production bindings.

Recommended principles:
- Keep resource names distinct.
- Avoid pointing staging at production databases or Queues.
- Use separate provider credentials.
- Make production deployment an explicit target.
- Record the active compatibility date.
- Review environment diffs before deployment.

## 4. Example configuration shape

Illustrative only:

```toml
name = "example-worker"
main = "src/index.js"
compatibility_date = "2026-12-25"

[vars]
APP_ENV = "development"

[[d1_databases]]
binding = "DB"
database_name = "example-dev"
database_id = "replace-with-dev-database-id"

[env.staging]
name = "example-worker-staging"

[env.staging.vars]
APP_ENV = "staging"
```

This is a learning example. Do not copy placeholder values into a production project or treat it as a valid RUA configuration.

## 5. Secrets

For local development, use an ignored local secret file such as `.dev.vars` where supported. Keep it out of Git and ensure a strict `.gitignore`.

For production, configure secrets through the Cloudflare platform or approved CLI process. Never export secret values for documentation.

Before adding a secret:
1. Identify the exact Worker and environment.
2. Confirm minimum required permissions.
3. Store the value using the secret mechanism.
4. Verify only its presence or success path—do not print the value.
5. Record the secret name and owner, not the secret itself.

## 6. Configuration drift

A local file may not match the deployed Worker. Production may also contain bindings configured in the dashboard or inherited across versions.

Before deployment, compare:
- Source and package lockfiles.
- Wrangler configuration.
- Dashboard bindings.
- Secret names (not values).
- Durable Object namespaces and migrations.
- Queue producers and consumers.
- Routes and Access policies.
- Compatibility date and flags.
- Traffic allocation and active version.

## 7. Safe command sequence

For an existing project, adapt the exact commands to its package manager and Wrangler version:

```bash
wrangler --version
node --check src/index.js
npm test
wrangler deploy --dry-run
```

A dry run checks the artifact/configuration path; it does not replace a production review. Do not deploy until the exact artifact, environment, bindings, migrations, and change impact have been verified.

## 8. RUA configuration boundaries

RUA has existing Durable Object, KV, Queue, D1, service, and secret bindings. Preserve existing namespace identities and migrations. Never infer that a binding is absent merely because it is missing from one local configuration file.

Keep DEWAWIBU WEB's independent portal Worker and database separate.

## Official references

- [Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/)
- [Wrangler environments](https://developers.cloudflare.com/workers/wrangler/environments/)
- [Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Local development](https://developers.cloudflare.com/workers/development-testing/)
