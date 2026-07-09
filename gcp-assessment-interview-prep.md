# GCP Multi-Choice Assessment — Interview Prep Reference

Quick-reference guide from assessment Q&A. Answers listed first, with brief rationale.

---

## 1. Microservices — Inventory Updates (Cloud Run + VPC)

**Requirements:** Auto-scale, service-to-service auth, VPC invocation, low latency.

**Select:**
- Set ingress to `internal-and-cloud-load-balancing` for services
- Authenticate service-to-service traffic using IAM service accounts
- Use VPC connectors to route traffic internally between services

**Do not select:**
- Enable IAP on Cloud Run endpoints (user access, not S2S)
- Assign public IPs to services (works against VPC-internal design)

---

## 2. Online Gaming — Multiplayer Backend HA

**Requirements:** Multi-zone distribution, rolling updates, CPU autoscaling.

**Answer:** **Use a regional managed instance group with a load balancer and autoscaling policies.**

**Why:** Regional MIG distributes across zones; load balancer + autoscaling + rolling updates are built-in.

---

## 3. Compromised Service Account — Contain & Remediate

**Scenario:** Spike in privileged actions (VM creation, firewall changes, KMS access).

**Select:**
- Disable the compromised service account and revoke credentials
- Rotate the encryption keys accessed by the compromised service account
- Use Cloud Audit Logs to trace the source and timeline of compromised actions

**Do not select:**
- Modify firewall rules for ingress/egress logging (visibility only)
- Grant broader roles to break-glass admin (should be pre-provisioned)

---

## 4. Security Audit Team — Read-Only Access in Shared Folder

**Requirements:** Minimal maintenance, no visibility into other departments, existing + future resources.

**Answer:** **Apply the Predefined Security Reviewer role to the audit group at the folder level.**

**Why:** Folder-level inheritance covers future projects; scoped to that folder only. Security Reviewer is purpose-built for audits (better than generic Viewer).

---

## 5. GKE Multi-Tenant — Namespace Isolation & Privileged Containers

**Select:**
- Use PodSecurityPolicies to prevent privileged mode and enforce namespace-level constraints
- Configure network policies to deny ingress traffic by default and permit namespace-specific traffic

**Do not select:**
- IAM Conditions at project level (GCP layer, not pod isolation)
- Assign namespaces a Kubernetes service account (insufficient)
- Binary Authorization at namespace level (image trust, not privilege/network isolation)

> **Note:** PodSecurityPolicy is deprecated (removed K8s 1.25+). Modern equivalent: **Pod Security Standards / Pod Security Admission**.

---

## 6. Cloud SQL PostgreSQL — Performance During Traffic Surge

**Select:**
- Upgrade to a custom machine type with vCPUs and memory
- Enable automatic query plan recommendations to optimize queries
- Increase the storage size to permit IOPS throughput

**Do not select:**
- Restart the instance (temporary, not real mitigation)
- Enable automatic failover to distribute load across replicas (failover ≠ load distribution)

---

## 7. SAP Migration — Hybrid Connectivity HA

**Requirements:** Redundant connectivity, minimal packet loss, latency, throughput, uptime.

**Select:**
- Deploy Dedicated Interconnects with separate edge availability domains and BGP failover
- Use a Dedicated Interconnect with dual VLAN attachments by region

**Do not select:**
- Site-to-site VPN with BGP (lower throughput/higher latency vs Interconnect)
- HA VPN with policy-based routing (GCP HA VPN uses route-based BGP)
- Cloud VPN + Partner Interconnect across regions (inconsistent design)

---

## 8. Cloud Build CI/CD — Medical Device Compliance

**Requirements:** Isolated environment, artifacts, reuse shared build logic, horizontal scaling.

**Answer:** **Custom build steps packaged as reusable Docker containers.**

**Why:** Standard pattern for shared logic across services via custom builder images in `cloudbuild.yaml`.

---

## 9. Cloud Monitoring — Alert on Failed API Calls (>200 in 5 min)

**Answer:** **Define a log-based metric by applying a filter to custom log entries for API failure conditions.**

**Then:** Create an alert policy on that metric.

**Do not select:** Debug Snapshots, GKE metric exporters, BigQuery scheduled queries.

---

## 10. BigQuery — Prevent Full Partition Scans

**Scenario:** Table partitioned by `event_date`; users omit date filter → high cost/latency.

**Answer:** **Use a `require_partition_filter` setting on the table.**

---

## 11. Cloud Storage — Multi-Tenant Bucket Isolation

**Requirements:** Single project, multiple client buckets; each SA accesses only its bucket.

**Answer:** **Create conditional IAM bindings at the bucket level and grant Storage Object Admin to service accounts.**

---

## 12. Pub/Sub — High Throughput, Unacked Messages, Duplication

**Select:**
- Implement flow control and concurrency limits in subscriber clients
- Increase the acknowledgment deadline to accommodate processing times

**Do not select:** Switch Pull→Push, dead-letter topics (poison messages only), ordering keys (increases latency).

---

## 13. Pub/Sub — Consumer Lag & Duplication

**Answer:** **Switch from Push to Pull subscriptions and scale consumers horizontally based on backlog metrics.**

**Why:** Pull gives flow control; multiple pull workers share load; autoscale on backlog.

---

## 14. Cloud Spanner — Query Latency (Without Scaling Cost)

**Select:**
- Use interleaved tables with hierarchy to share related data physically
- Denormalize tables used in complex joins to reduce lookup operations
- Add secondary indexes to filterable columns used in WHERE clauses

**Do not select:** Increase regional replicas (adds cost); move to BigQuery batch exports (not real-time).

---

## 15. Terraform — Maintainability & Reduce Duplication

**Select:**
- Use locals to consolidate used expressions
- Move repeated resource blocks into separate modules

**Do not select:** Hard-coded values, `terraform console` for provisioning, monolithic modules.

---

## 16. Compute Engine — Batch Job Cost Optimization

**Scenario:** High-memory VMs, jobs run 3–5 days/week.

**Select:**
- Use preemptible VMs with fault-tolerant job checkpoints
- Schedule instance start and stop operations to match batch job windows

**Do not select:** Run continuously for SUDs; CUD (pay even when stopped); Cloud Functions (not for multi-day high-memory jobs).

---

## 17. Cloud Storage — Lifecycle for Marketing Assets

**Scenario:** Heavy retrieval month 1, sharp decline after.

**Answer:** **Transition assets to a cost-optimized storage class after the initial demand window passes.**

**Pattern:** Standard during peak → Nearline/Coldline/Archive via lifecycle rule when access drops.

---

## 18. BigQuery IAM — Least Privilege for SQL Queries

**Answer:** **Create a custom role with only the required query permissions and assign it at the project level.**

**Typical permissions:** `bigquery.jobs.create`, `bigquery.tables.getData`, `bigquery.tables.list`.

---

## 19. Compute Engine — Multi-Environment Deployment Consistency

**Requirements:** Single base config; environment-specific startup scripts and metadata.

**Answer:** **Create a base custom image and apply startup scripts by environment using instance metadata.**

---

## 20. Cloud Build + Cloud Deploy — Multi-Service Coordinated Releases

**Select:**
- Coordinate release timing to ensure services are promoted in lockstep
- Manage environment variables for microservices

**Why:** Cloud Deploy handles coordinated promotion + rollout status; env/config per service in deployment config.

---

## 21. Pub/Sub — Ordered Processing by Shipment ID

**Select:**
- Add an `orderingKey` to messages using the shipment ID as the key
- Enable message ordering on the Pub/Sub topic during creation

**Both required** for ordered delivery per shipment ID.

---

## 22. Cloud SQL Read Replicas — Inconsistent Query Results

**Valid explanations (select):**
- The primary instance is under-provisioned, causing replication writes to throttle
- Analytics queries are executed using stale snapshots on read replicas
- Replicas are asynchronously replicating from the primary instance, leading to data lag

**Not valid:**
- Cross-region latency preventing query execution plan propagation (replicas replicate data/WAL, not plans)
- Delayed replication for cost optimization (not standard Cloud SQL PostgreSQL setting)

---

## 23. Cloud Build GitOps Pipeline

**Requirements:** Build/store artifacts, run tests, deploy when tests pass.

**Select:**
- Artifact Registry location and permissions
- Conditional logic using `waitFor` and status checks

---

## 24. GKE — Correlate Latency Spikes with Container Version

**Answer:** **Use log-based metrics including the container version label and visualize metrics in Cloud Monitoring.**

---

## 25. Terraform — Multi-Environment (Prod/Staging/Dev)

**Requirements:** Different VPC settings, shared template.

**Select:**
- Use designated backends by environment (separate state per env)
- Parameterize the VPC module with environment variables

**Do not select:** Separate Git repo per env, workspaces for prod/staging/dev, conditional logic in single `main.tf`.

---

## 26. BigQuery — Table Design for Traffic Logs

**Query pattern:** Filter by `timestamp`, GROUP BY `device_type`.

**Answer:** **Partition the table by `timestamp` and cluster by `device_type`.**

---

## Quick Pattern Cheat Sheet

| Topic | Go-to Answer Pattern |
|-------|---------------------|
| **Cloud Run S2S + VPC** | IAM SA auth + VPC connector + internal ingress |
| **Multi-zone HA VMs** | Regional MIG + LB + autoscaling |
| **Incident response** | Disable SA → Audit Logs → Rotate keys |
| **Folder-scoped audit access** | Security Reviewer at folder level |
| **GKE tenant isolation** | NetworkPolicy + Pod Security (PSP/PSS) |
| **Cloud SQL perf** | Scale up + query recommendations + storage/IOPS |
| **SAP hybrid HA** | Dedicated Interconnect + dual VLAN + BGP |
| **Cloud Build reuse** | Custom builder Docker images |
| **Monitoring alerts from logs** | Log-based metric → alert policy |
| **BigQuery partition abuse** | `require_partition_filter` |
| **Bucket isolation** | Bucket-level IAM (Storage Object Admin) |
| **Pub/Sub overload** | Flow control + increase ack deadline |
| **Pub/Sub consumer lag** | Pull + horizontal scale on backlog |
| **Spanner latency (no cost)** | Interleaved tables + denormalize + secondary indexes |
| **Terraform DRY** | Locals + modules |
| **Batch cost savings** | Preemptible/Spot + scheduled start/stop |
| **Storage lifecycle** | Standard peak → cheaper class after |
| **BigQuery least privilege** | Custom role with minimal permissions |
| **Repeatable VM deploy** | Golden image + metadata startup scripts |
| **Multi-service deploy** | Cloud Deploy lockstep + env vars |
| **Pub/Sub ordering** | Enable ordering on topic + orderingKey |
| **Read replica inconsistency** | Async replication lag / stale reads |
| **GitOps pipeline** | Artifact Registry + `waitFor` chain |
| **Version/latency correlation** | Log-based metrics with version label |
| **Terraform multi-env** | Separate backends + parameterized modules |
| **BigQuery perf** | Partition filter column + cluster GROUP BY column |

---

## Common Wrong Answers to Watch For

- **IAP** — user/browser access, not service-to-service
- **Public IPs** — when question asks for VPC-internal / low latency
- **Automatic failover** — HA, not load distribution
- **Organization Viewer** — when question wants to *limit* cross-department visibility
- **Project-level Storage Admin** — when question wants per-bucket isolation
- **Policy-based routing on HA VPN** — GCP uses route-based BGP
- **Ordering keys for throughput** — serializes delivery, hurts latency at scale
- **BigQuery batch to BigQuery** — when question requires real-time
- **Cloud Functions** — when question involves multi-day or high-memory batch jobs
- **Separate Git repos per environment** — duplicates Terraform code

---

*Generated from GCP assessment review session — Jul 2026*
