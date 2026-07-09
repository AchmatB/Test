# GCP Assessment Notes — Interview Prep

Hey — here's everything we went through, written the way I'd explain it if we were chatting before your interview. Answers first, then a quick "why" so you can talk through it naturally if they ask you to expand.

---

## 1. Microservices doing inventory updates on Cloud Run

**The setup:** Auto-scaling, services talking to each other, everything running inside a VPC, and you want low latency.

**Pick these three:**
- Set ingress to **internal-and-cloud-load-balancing**
- Authenticate service-to-service traffic with **IAM service accounts**
- Use **VPC connectors** to route traffic internally

**Skip these:**
- **IAP** — that's for human users hitting a web app, not machine-to-machine calls
- **Public IPs** — completely the wrong direction when you're trying to stay internal and fast

---

## 2. Online gaming backend that needs to survive player spikes

**The setup:** Multiplayer backend across zones, rolling updates, scales on CPU when players pile in.

**Answer: D — Regional managed instance group + load balancer + autoscaling policies.**

That's basically the textbook GCP answer. Regional MIG spreads you across zones, the load balancer handles traffic, autoscaling handles spikes, and rolling updates are built in. The other options are either manual (deploy by zone), fragile (unmanaged + Cloud Functions restarts), or the wrong product (App Engine Flexible isn't what they're asking for here).

---

## 3. Compromised service account doing scary stuff

**The setup:** A batch processing SA suddenly starts creating VMs, changing firewall rules, and touching KMS keys.

**Pick these three:**
- **Disable the SA and revoke credentials** — stop the bleeding first
- **Rotate the KMS keys** it accessed — remediation
- **Use Cloud Audit Logs** — figure out what happened and when

**Skip these:**
- Logging firewall ingress/egress — useful for visibility, but it doesn't contain or fix a rogue account
- Granting broader break-glass roles mid-incident — break-glass should already exist; don't expand permissions during an active breach

---

## 4. Audit team that needs read-only access in one folder

**The setup:** Security audit team, shared folder, needs to see existing and future resources, but NOT other departments' stuff. Minimal maintenance.

**Answer: Security Reviewer role at the folder level.**

Folder-level means anything added later is automatically covered — no chasing new projects. Security Reviewer is literally built for audit teams (Viewer works too, but Security Reviewer is the more precise pick). Organization Viewer would expose everything, and manually assigning roles per project is a maintenance nightmare.

---

## 5. GKE multi-tenant — keep namespaces isolated and block privileged containers

**Pick these two:**
- **PodSecurityPolicies** (or Pod Security Standards in modern clusters) to block privileged containers
- **Network policies** — default deny ingress, then allow only within the namespace

**Skip these:**
- IAM Conditions at the project level — that's GCP IAM, not Kubernetes pod isolation
- "Just assign a service account to the namespace" — doesn't solve either problem
- Binary Authorization — that's about trusted images, not cross-namespace access or privileged mode

---

## 6. Cloud SQL PostgreSQL choking during a traffic surge

**Pick these three:**
- **Upgrade the machine type** (more vCPU/RAM)
- **Enable automatic query plan recommendations**
- **Increase storage size** for more IOPS

**Skip these:**
- Restarting the instance — band-aid, not a fix
- Automatic failover for "load distribution" — failover is for when the primary dies, not for spreading read load

---

## 7. SAP migration — hybrid connectivity that actually stays up

**The setup:** Redundant connectivity, low packet loss, good latency and throughput.

**Pick these two:**
- **Dedicated Interconnect** with separate edge availability domains + BGP failover
- **Dedicated Interconnect** with dual VLAN attachments per region

**Skip these:**
- Plain site-to-site VPN — fine for small stuff, not SAP-grade throughput/latency
- HA VPN with "policy-based routing" — GCP HA VPN uses route-based BGP, and the wording is a trap
- Mixing Cloud VPN in one region with Partner Interconnect in another — messy, inconsistent

---

## 8. Cloud Build for a medical device startup

**The setup:** Isolated builds, artifacts, shared build logic across services, scales horizontally.

**Answer: Custom build steps packaged as reusable Docker containers.**

That's how you share logic — build a custom builder image once, reference it in every service's `cloudbuild.yaml`. Cloud Build already isolates each step and scales workers; you don't need Cloud Run jobs or gcloud cache hacks for this.

---

## 9. Alert when failed API calls exceed 200 in 5 minutes

**Answer: Define a log-based metric filtered on your API failure log entries.**

Your app logs the failures → you filter those logs into a metric → you alert when the count crosses 200 in a 5-minute window. Debug Snapshots are for debugging, BigQuery scheduled queries are too slow for real-time alerting, and a GKE metric exporter is overkill when Cloud Logging already covers Cloud Run and GKE.

---

## 10. BigQuery table partitioned by date but nobody filters on it

**Answer: Turn on `require_partition_filter`.**

Forces every query to include a filter on the partition column. No filter, no full-table scan, no surprise bill.

---

## 11. Multiple client buckets in one project — each SA sees only its bucket

**Answer: Bucket-level IAM with Storage Object Admin (optionally with conditions).**

Grant each service account access on its specific bucket only. Project-level Storage Admin would give access to everything — exactly what you don't want. Fine-grained ACLs per object are the old way; uniform bucket-level IAM is the modern approach.

---

## 12. Pub/Sub drowning in throughput — messages not acked, lots of duplicates

**Pick these two:**
- **Flow control and concurrency limits** on the subscriber — stop pulling more than you can chew
- **Increase the ack deadline** — give subscribers more time before Pub/Sub assumes failure and redelivers

Duplicates usually mean messages expired before they were acked. Fix the consumer side, don't just switch Push to Pull and hope.

---

## 13. Pub/Sub consumers falling behind, retries causing duplication

**Answer: Switch to Pull subscriptions and scale horizontally based on backlog metrics.**

Pull gives you flow control. Multiple pull workers on the same subscription share the load. Scale up when the backlog grows. Push doesn't load-balance across consumers the same way, and ordering keys would actually make things worse here.

---

## 14. Cloud Spanner dashboard queries getting slow — but don't spend more money

**Pick these three:**
- **Interleaved tables** for the policy/claims hierarchy (data lives together physically)
- **Denormalize** to cut down on expensive joins
- **Secondary indexes** on columns in your WHERE clauses

**Skip these:**
- Adding regional replicas — that costs money
- Moving to BigQuery with batch exports — kills your real-time fraud detection use case

---

## 15. Cleaning up messy Terraform

**Pick these two:**
- **`locals`** to DRY up repeated expressions
- **Modules** for repeated resource blocks

Hard-coded values and monolithic modules make things worse. `terraform console` is for debugging, not provisioning.

---

## 16. Batch jobs on big VMs, only running 3–5 days a week

**Pick these two:**
- **Preemptible/Spot VMs with checkpoints** — batch work is the perfect use case
- **Schedule start/stop** to match the job windows — don't pay for idle days

Don't run 24/7 just to get sustained use discounts. Don't buy committed use if you're only running part-time. And Cloud Functions definitely can't handle multi-day high-memory batch jobs.

---

## 17. Marketing assets — hot for a month, then nobody touches them

**Answer: Lifecycle rule to transition to a cheaper storage class after the peak.**

Keep them in Standard during the busy first month, then auto-move to Nearline/Coldline/Archive when access drops. Don't put them in cold storage from day one (kills peak performance), and don't delete them after 30 days if you might still need them.

---

## 18. BigQuery IAM — users should only run queries, nothing else

**Answer: Custom role with just the query permissions you need, assigned at project level.**

Think `bigquery.jobs.create`, `bigquery.tables.getData`, `bigquery.tables.list`. JobUser alone can't read data. Data Viewer alone can't run jobs. BigQuery Admin is way too broad.

---

## 19. Same base config across dev/staging/prod, but different startup scripts per env

**Answer: One golden custom image + environment-specific startup scripts via instance metadata.**

Same image everywhere for consistency. Different metadata per environment for the stuff that actually changes. Separate Deployment Manager templates per env duplicates your base config instead of sharing it.

---

## 20. Cloud Build + Cloud Deploy for coordinated microservice releases

**Pick these two:**
- **Coordinate release timing** so services promote in lockstep
- **Manage environment variables** per microservice/environment

That's what Cloud Deploy is for — lockstep promotion, rollout status tracking, and env/config per target. A single Cloud Run revision name across all services doesn't make sense, and Artifact Registry is necessary but doesn't solve the coordination problem by itself.

---

## 21. Pub/Sub — process shipment updates in order per shipment ID

**Pick both:**
- **Enable message ordering** on the topic (at creation time)
- Set **`orderingKey`** to the shipment ID on each message

You need both. One without the other doesn't give you ordering.

---

## 22. Cloud SQL read replicas returning different results

**These three are valid explanations:**
- Primary is **under-provisioned**, so replication falls behind
- Analysts are reading **stale data** on replicas (that's just how read replicas work)
- Replicas use **async replication**, so there's always some lag

**These two are NOT valid:**
- "Cross-region latency blocking query plan propagation" — replicas sync data/WAL, not execution plans
- "Delayed replication for cost optimization" — not a thing in Cloud SQL PostgreSQL

---

## 23. GitOps pipeline — build, test, deploy when tests pass

**Pick these two:**
- **Artifact Registry** location and permissions (where your images live)
- **`waitFor` and status checks** in Cloud Build (deploy only after tests pass)

Pub/Sub approval notifications are optional. Separate triggers for deploy steps is an anti-pattern — one trigger, chained steps.

---

## 24. "Which container version caused that latency spike?"

**Answer: Log-based metrics that include the container version label, visualized in Cloud Monitoring.**

Log the version → metric grouped by version → correlate with latency charts. Profiler is for code hotspots, not version tracking over time. Audit logs won't help here either.

---

## 25. Terraform for prod/staging/dev with different VPCs but same template

**Pick these two:**
- **Separate backends** per environment (isolated state)
- **Parameterized VPC module** with environment-specific variables (via tfvars)

Don't use separate Git repos (code duplication hell). Workspaces aren't great isolation for prod. A single `main.tf` full of conditionals gets messy fast.

---

## 26. BigQuery web traffic logs — filter by timestamp, group by device_type

**Answer: Partition by `timestamp`, cluster by `device_type`.**

Partition on what you filter. Cluster on what you group by. That's the BigQuery golden rule.

---

## Stuff that keeps showing up as wrong answers

When you're stuck between two options, watch out for these traps:

- **IAP** when the question is about service-to-service auth
- **Public IPs** when they want VPC-internal and low latency
- **Automatic failover** when they actually mean load distribution
- **Organization Viewer** when they want to *limit* visibility
- **Project-level Storage Admin** when they want per-bucket isolation
- **Policy-based routing** on HA VPN (GCP uses route-based BGP)
- **Ordering keys** when they want *more* throughput (ordering serializes delivery)
- **BigQuery batch exports** when they need real-time
- **Cloud Functions** for multi-day or high-memory workloads
- **Separate Git repos per environment** in Terraform questions

---

## One-liners if your brain goes blank mid-interview

| If they ask about… | Say this |
|---|---|
| Cloud Run talking inside a VPC | IAM SA auth + VPC connector + internal ingress |
| VMs across zones with autoscaling | Regional MIG + load balancer |
| Compromised account | Disable it → check Audit Logs → rotate keys |
| Audit read-only in one folder | Security Reviewer at folder level |
| GKE tenant isolation | NetworkPolicy + Pod Security |
| Cloud SQL slow under load | Scale up + query recommendations + more storage/IOPS |
| SAP hybrid HA | Dedicated Interconnect + dual VLAN + BGP |
| Reusable Cloud Build logic | Custom builder Docker images |
| Alert from application logs | Log-based metric → alert policy |
| Users skipping partition filters | `require_partition_filter` |
| One SA per client bucket | Bucket-level IAM |
| Pub/Sub overload / duplicates | Flow control + longer ack deadline |
| Pub/Sub consumers lagging | Pull + scale on backlog |
| Spanner slow but no budget | Interleave + denormalize + secondary indexes |
| Messy Terraform | Locals + modules |
| Batch jobs only some days | Spot/preemptible + scheduled start/stop |
| Storage hot then cold | Lifecycle rule to cheaper class |
| BigQuery least privilege | Custom role with minimal permissions |
| Same image, different env config | Golden image + metadata startup scripts |
| Multi-service releases | Cloud Deploy lockstep + env vars |
| Ordered Pub/Sub messages | Enable ordering on topic + orderingKey |
| Replica inconsistency | Async replication lag — it's expected |
| GitOps pipeline | Artifact Registry + waitFor chain |
| Latency vs deploy version | Log-based metrics with version label |
| Terraform multi-env | Separate state backends + parameterized modules |
| BigQuery table design | Partition the filter column, cluster the GROUP BY column |

---

Good luck — you've got this. 🤞

*From our GCP assessment review — Jul 2026*
