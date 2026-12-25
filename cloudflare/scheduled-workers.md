# Scheduled Workers and Cron Triggers

## 1. Scheduled execution

A scheduled Worker runs in response to a configured schedule rather than a user request. Typical tasks include cleanup, periodic reconciliation, digest generation, and bounded maintenance.

Scheduled jobs should be safe to run more than once. A scheduler can invoke work later than expected, and retries or overlapping executions may occur depending on design and runtime behavior.

## 2. Design a safe scheduled task

A scheduled task should define:

- Purpose and owner.
- Schedule and timezone interpretation.
- Maximum work per invocation.
- Cursor or checkpoint for pagination.
- Idempotency strategy.
- Locking/coordination if overlap is unsafe.
- Retry and partial failure behavior.
- Maximum runtime and resource usage.
- Metrics and alert conditions.
- Data retention and deletion implications.

Never write a maintenance job that scans an unbounded table or performs a mass external action without a limit and checkpoint.

## 3. Example

A simple example:

```js
export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(runBoundedMaintenance(env, {
      scheduledTime: controller.scheduledTime,
      cron: controller.cron
    }));
  }
};

async function runBoundedMaintenance(env, metadata) {
  // Keep work bounded, resumable, and idempotent.
  // Use configured bindings; never expose secret values in logs.
}
```

This is a structural example, not production RUA code. Define failure handling and checkpoint persistence before running a real cleanup job.

## 4. Timezones

Cron expressions are commonly interpreted in UTC unless a platform feature explicitly states otherwise. Convert schedules carefully and account for daylight-saving changes when scheduling for users in regions that observe them.

Document both:
- The cron expression as configured.
- The local time it represents for the intended audience.

## 5. Overlap and idempotency

Suppose a scheduled cleanup starts slowly and another run begins. Without coordination, both runs might delete or update the same rows.

Strategies include:
- Partition work by stable key ranges.
- Persist a job-run ID and cursor.
- Use transactions and uniqueness constraints.
- Use a coordination primitive appropriate to the data model.
- Make each item operation idempotent.

Do not depend on a module-level boolean or in-memory timestamp as a distributed lock.

## 6. RUA and DEWAWIBU

The RUA source snapshot does not list a Cron Trigger as part of its current sidecar inventory. Do not add one to the production diagram without evidence.

The DEWAWIBU WEB project notes a daily scheduled maintenance handler, recorded as `0 17 * * *` UTC (00:00 WIB on the next calendar date). It is documented for bounded cleanup of expired sessions and old operational records, not for updating code, DNS, plugins, or customer entitlements automatically.

These projects have separate schedules, resources, and deployment boundaries.

## 7. Operations checklist

- [ ] Schedule documented in UTC and local time.
- [ ] Work is bounded and resumable.
- [ ] Job operations are idempotent.
- [ ] Overlap behavior is understood.
- [ ] Errors and duration are observable.
- [ ] Partial progress is persisted safely.
- [ ] Retention and deletion scope is reviewed.
- [ ] A manual recovery path exists.

## Official references

- [Scheduled Workers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)
- [Scheduled handler API](https://developers.cloudflare.com/workers/runtime-apis/handlers/scheduled/)
