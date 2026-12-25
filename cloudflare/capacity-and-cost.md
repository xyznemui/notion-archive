# Capacity, Limits, and Cost Engineering

## 1. Measure before optimizing

Estimate cost and capacity from actual workloads. Do not assume a Worker is inexpensive at every scale or that a larger concurrency value always increases throughput safely.

Measure:
- Request volume and burst shape.
- Worker CPU time and execution count.
- Subrequest count and latency.
- D1 query count, duration, and rows scanned.
- Queue producer/consumer volume and backlog.
- R2/KV operation volume where used.
- External provider requests and rate limits.
- Logs/traces volume and retention.
- Storage growth and retention policy.

## 2. Capacity dimensions

| Dimension | Typical bottleneck | Design response |
| --- | --- | --- |
| CPU time | Expensive synchronous work | Bound input, reduce repeated computation, move optional work async |
| Wall-clock latency | Slow dependency | Timeout, retry policy, cache where safe, isolate dependency |
| Subrequests | Too many provider/database calls | Batch, reuse results, remove repeated fetches |
| D1 | Hot queries or high write contention | Index, transaction design, batch where supported |
| Queue consumer | Backlog and retries | Tune concurrency based on downstream capacity |
| Provider API | Rate limit or outages | Per-provider rate policy and circuit breaking |
| Observability | High log/trace volume | Sample and minimize payloads, set retention |

Always check current platform limits in Cloudflare documentation because they vary by product, plan, and time.

## 3. Capacity planning worksheet

For each workload, record:
- Average requests per second.
- Peak requests per second.
- Burst duration.
- Average/p95 payload size.
- Average/p95 CPU time.
- Database reads/writes per request.
- Queue messages generated per request.
- Provider calls per job.
- Required latency SLO.
- Retention/storage growth.
- Expected failure/retry multiplier.

Then load-test a representative synthetic workload.

## 4. Queue throughput

Queue concurrency is constrained by downstream systems too. If a consumer writes to D1 or calls an external provider, increasing consumer concurrency can increase database contention or provider 429s.

Tune:
1. Batch size.
2. Maximum concurrency.
3. Maximum batch wait.
4. Retry delay.
5. Retention.
6. Quarantine/DLQ.
7. Downstream capacity and request budget.

Watch oldest-message age, not only total backlog.

## 5. Subrequest and fan-out control

Avoid N+1 patterns such as one provider request per row in a large batch. Prefer:
- Batch APIs when available.
- Caching reference data.
- Pagination.
- Controlled concurrency.
- Early filtering.
- Per-provider action budgets.

Never allow arbitrary job inputs to trigger unbounded fan-out.

## 6. Cost model

A useful cost model includes:
- Worker requests and compute.
- Database operations and storage.
- Queue operations and retention.
- KV/R2 usage.
- Observability data.
- Paid provider APIs.
- Egress or third-party charges where applicable.

Do not publish a cost estimate without stating date, plan, region, assumptions, and workload shape. Vendor pricing and plan limits change.

## 7. RUA capacity considerations

The recorded RUA sidecar Queue settings include batch sizes 20 and 10 and max concurrency 5 and 2. Treat these as a historical configuration snapshot, not an optimal capacity setting.

Before changing them, assess:
- D1 write throughput and contention.
- Queue backlog age.
- Retry and quarantine rate.
- Event processing latency.
- Provider limits (if adapters become enabled).
- Whether payloads remain privacy-minimized.

## 8. Cost and performance review

- [ ] Current Cloudflare plan and product limits checked.
- [ ] Load profile and peak traffic estimated.
- [ ] CPU and subrequest budgets measured.
- [ ] D1 queries profiled and indexed.
- [ ] Queue concurrency validated against downstream capacity.
- [ ] Provider budgets and rate limits documented.
- [ ] Observability retention and cost reviewed.
- [ ] Alerts for unusual growth configured.

## Official references

- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Queues pricing and limits](https://developers.cloudflare.com/queues/platform/limits/)
