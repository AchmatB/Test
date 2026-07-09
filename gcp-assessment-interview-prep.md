# GCP Assessment Notes — Interview Prep

Hey — here's everything we went through, written the way I'd explain it if we were chatting before your interview. Each section includes the actual question scenario so you can match it to what they're asking, then the answer and why.

---

## 1. Cloud Run microservices — inventory updates inside a VPC

**Question:** A microservice architecture handles inventory updates. The service must auto-scale with demand, authenticate requests between services, be invokable from within a VPC, and maintain low latency between services. Which configurations must be implemented?

**Pick these three:**
- Set ingress to **internal-and-cloud-load-balancing**
- Authenticate service-to-service traffic with **IAM service accounts**
- Use **VPC connectors** to route traffic internally

**Skip these:**
- **IAP** — that's for human users hitting a web app, not machine-to-machine calls
- **Public IPs** — works against staying internal and keeping latency low

---

## 2. Online gaming — multiplayer backend across zones with rolling updates

**Question:** A gaming company deploys a multiplayer backend across zones in a region. Architecture must support rolling updates and CPU-based autoscaling during player spikes. Which approach ensures instances are distributed across zones and available for scaling?

**Answer: Use a regional managed instance group with a load balancer and autoscaling policies.**

Regional MIG spreads instances across zones automatically. The load balancer distributes traffic, autoscaling handles player spikes, and rolling updates are built in. Zonal instances with static routes, unmanaged instance groups, App Engine Flexible, and manual per-zone deploys don't give you all of that together.

---

## 3. FinTech — compromised batch processing service account

**Question:** A batch data processing service account shows a spike in privileged actions: creating VMs in regions, altering firewall rules, and accessing KMS keys. Which actions must be executed to contain and remediate?

**Pick these three:**
- **Disable the service account and revoke credentials**
- **Rotate the encryption keys** it accessed
- **Use Cloud Audit Logs** to trace the source and timeline

**Skip these:**
- Modifying firewall rules just to log ingress/egress — visibility only, doesn't stop the account
- Granting broader break-glass roles mid-incident — break-glass should already exist

---

## 4. Security audit team — read-only access in a shared folder only

**Question:** A security audit team needs read-only access to existing and future resources within a shared folder, with minimal ongoing maintenance, and must NOT see resources managed by other departments. What must be implemented?

**Answer: Apply the Predefined Security Reviewer role to the audit group at the folder level.**

Folder-level inheritance covers future projects automatically. Security Reviewer is purpose-built for audits. Viewer at folder level also works in principle, but Security Reviewer is the more precise pick. Organization Viewer exposes everything; manual per-project role assignment is high maintenance; IAM Conditions add complexity you don't need when the folder already defines scope.

---

## 5. GKE multi-tenant — isolate business units and block privileged containers

**Question:** A financial services firm runs a multi-tenant GKE cluster with business units isolated in namespaces. The admin must ensure workloads in one namespace cannot access workloads in other units, AND restrict developers from running privileged containers cluster-wide. Which configurations must be executed?

**Pick these two:**
- **PodSecurityPolicies** to prevent privileged mode and enforce namespace-level constraints *(modern equivalent: Pod Security Standards / Pod Security Admission)*
- **Network policies** — default deny ingress, then permit only namespace-specific traffic

**Skip these:**
- IAM Conditions at the GCP project level — that's cloud IAM, not Kubernetes isolation
- Assigning a Kubernetes service account to a namespace — doesn't enforce either requirement
- Binary Authorization at namespace level — controls trusted images, not cross-namespace access or privileged mode

---

## 6. Cloud SQL PostgreSQL — latency and timeouts during a traffic surge

**Question:** A SaaS app uses Cloud SQL for PostgreSQL. During a traffic surge, users hit increased latency and timeout errors. Which actions must be executed to mitigate bottlenecks while planning query optimizations?

**Pick these three:**
- **Upgrade to a custom machine type** with more vCPUs and memory
- **Enable automatic query plan recommendations**
- **Increase storage size** to improve IOPS throughput

**Skip these:**
- Restarting the instance — temporary fix, not real mitigation
- Enabling automatic failover to "distribute load across replicas" — failover is for HA when the primary fails, not load distribution

---

## 7. SAP migration — redundant hybrid connectivity with minimal packet loss

**Question:** An enterprise migrates SAP workloads to GCP and needs redundant hybrid connectivity for high availability and minimal packet loss, addressing latency, throughput, and uptime when connecting on-premises to GCP regions. Which configurations must be implemented?

**Pick these two:**
- **Dedicated Interconnect** with separate edge availability domains and BGP failover
- **Dedicated Interconnect** with dual VLAN attachments per region

**Skip these:**
- Site-to-site VPN with BGP — lower throughput and higher latency than Interconnect; not ideal for SAP
- HA VPN with policy-based routing — GCP HA VPN uses route-based BGP; wording is a trap
- Cloud VPN in one region + Partner Interconnect in another — inconsistent, not standard HA design

---

## 8. Health-tech startup — Cloud Build for regulated medical device software

**Question:** A health-tech startup builds a CI/CD pipeline with Cloud Build for Python microservices. To comply with medical device software standards, builds must run in an isolated environment and generate artifacts. Which Cloud Build features must be implemented to reuse shared build logic across services and scale horizontally?

**Answer: Custom build steps packaged as reusable Docker containers.**

Build shared logic (compile, test, package) into custom builder images and reference them across services in `cloudbuild.yaml`. Cloud Build already isolates each step and scales workers — you don't need shared persistent volumes, gcloud cache forcing, Cloud Run jobs for concurrency, or "limited VM environments" for this.

---

## 9. Logistics company — alert when external API failures exceed 200 in 5 minutes

**Question:** A logistics company runs microservices on Cloud Run and GKE. The order-tracking team logs custom error messages when calls to external APIs fail. Which action must be executed to configure alerting in Cloud Monitoring when failed API calls exceed 200 within a 5-minute window?

**Answer: Define a log-based metric by applying a filter to custom log entries for API failure conditions.**

Flow: app logs API failures → filter those logs into a metric → alert when count > 200 in 5 minutes. Debug Snapshots are for live debugging, GKE metric exporters are unnecessary when Cloud Logging covers both platforms, structured logs mapped to custom metrics is a different path, and BigQuery scheduled queries aren't real-time alerting.

---

## 10. BigQuery — analysts skip the date filter on a partitioned table

**Question:** A marketing team runs weekly segmentation queries against a table with 5 years of transaction data, partitioned by `event_date`. The team doesn't include a date filter, causing high query costs and latency. What must be implemented to reduce full-scan risk and improve performance?

**Answer: Use a `require_partition_filter` setting on the table.**

Forces every query to filter on the partition column. Repartitioning to `customer_id`, splitting datasets by year, rejecting all queries without WHERE, or table-level access policies won't enforce this the way `require_partition_filter` does.

---

## 11. Cloud Storage — one project, many client buckets, strict isolation per SA

**Question:** Cloud Storage buckets for different clients live in a single project. Only designated service accounts should read/write their own client's bucket without seeing or modifying other buckets. Which must be activated?

**Answer: Create conditional IAM bindings at the bucket level and grant Storage Object Admin to service accounts.**

Grant each SA access on its specific bucket only. VPC Service Controls are for perimeter/exfiltration control, not per-bucket SA isolation. Project-level Storage Admin exposes all buckets. Deny policies are overly complex here. Fine-grained per-object ACLs are the legacy approach.

---

## 12. Pub/Sub — high-throughput sensor stream with unacked messages and duplication

**Question:** A logistics company streams vehicle sensor data globally via Pub/Sub. High throughput causes messages to go unacknowledged and the system experiences duplication. Which actions must be executed to reduce latency, improve stability, and guarantee delivery?

**Pick these two:**
- **Implement flow control and concurrency limits** in subscriber clients
- **Increase the acknowledgment deadline** to accommodate processing times

Unacked messages usually mean subscribers can't keep up or ack in time — Pub/Sub redelivers, causing duplicates. Switching Push to Pull doesn't fix that root cause. Dead-letter topics handle poison messages, not main throughput. Ordering keys serialize delivery and hurt throughput at scale.

---

## 13. News aggregation — Pub/Sub consumers falling behind with retry duplication

**Question:** A news company ingests headlines via APIs and distributes them through Pub/Sub. Publishers write to topics by content category; microservices subscribe to topic combinations for classification, filtering, and rendering. Consumer services are falling behind and retries cause message duplication. Which subscription strategy must be executed to reduce consumer load without losing messages?

**Answer: Switch from Push to Pull subscriptions and scale consumers horizontally based on backlog metrics.**

Pull gives flow control. Multiple pull workers on the same subscription share load. Autoscale when backlog grows. Combining into one topic with attribute filters doesn't fix lag. Ordering keys make backlog worse. A shared Push subscription doesn't load-balance the same way. Firestore streams aren't a Pub/Sub subscription strategy.

---

## 14. Insurance company — Cloud Spanner fraud dashboard queries getting slow

**Question:** An insurance company uses Cloud Spanner for policy and claims data. The fraud detection dashboard reports latency spikes. What must be executed to reduce query latency without scaling costs, while keeping Spanner's real-time benefits?

**Pick these three:**
- **Interleaved tables** with hierarchy (policy + claims co-located physically)
- **Denormalize tables** used in complex joins
- **Secondary indexes** on columns used in WHERE clauses

**Skip these:**
- Increasing regional replicas — adds cost
- Moving analytical queries to BigQuery with scheduled batch exports — not real-time; breaks the fraud detection use case

---

## 15. Terraform — refactoring GKE, IAM, and logging bucket provisioning

**Question:** Which actions must be implemented to refactor Terraform code provisioning GKE clusters, IAM roles, and logging buckets to increase maintainability and reduce duplication?

**Pick these two:**
- **Use locals** to consolidate repeated expressions
- **Move repeated resource blocks into separate modules**

Hard-coded values hurt maintainability. `terraform console` is for debugging, not provisioning. Merging unrelated services into one monolithic module makes things worse.

---

## 16. Batch jobs on high-memory VMs — only running 3–5 days per week

**Question:** A company spins up high-memory Compute Engine instances for batch jobs running 3–5 days per week. Which actions must be implemented to reduce compute costs without compromising job completion times?

**Pick these two:**
- **Preemptible/Spot VMs with fault-tolerant job checkpoints**
- **Schedule instance start/stop** to match batch job windows

Don't run 24/7 for sustained use discounts when jobs only need 3–5 days. Committed use discounts mean paying even when stopped — poor fit for part-time batch. Cloud Functions can't handle multi-day high-memory workloads.

---

## 17. Marketing design assets — heavy access month 1, then nothing

**Question:** Design image assets are uploaded to Cloud Storage. Monitoring shows heavy retrieval in the first month, then a sharp decline. Which configuration must be executed to lower long-term storage costs while maintaining performance during the peak period?

**Answer: Transition assets to a cost-optimized storage class after the initial demand window passes.**

Use a lifecycle rule: Standard during the busy first month, then auto-move to Nearline/Coldline/Archive. Low-access tier from upload hurts peak retrieval. Moving to cold storage within a week is too early. Auto-deleting after 30 days removes assets you may still need. Multi-region buckets cost more, not less.

---

## 18. BigQuery IAM — users should only run SQL queries, nothing more

**Question:** When migrating workloads to GCP, IAM roles for users must grant only the designated permissions to run SQL queries on BigQuery tables. Which approach must be implemented?

**Answer: Create a custom role with only the required query permissions and assign it at the project level.**

Typical permissions: `bigquery.jobs.create`, `bigquery.tables.getData`, `bigquery.tables.list`. JobUser alone can't read data. Data Viewer alone can't run query jobs. BigQuery Admin is far too broad. VPC Service Controls are perimeter security, not query permission granularity.

---

## 19. Custom app servers — one base config, different startup scripts per environment

**Question:** A company deploys custom application servers across dev/staging/prod. Environments must share a single base configuration but allow environment-specific startup scripts and metadata. Which technique must be implemented for consistency and repeatability?

**Answer: Create a base custom image and apply startup scripts by environment using instance metadata.**

One golden image for consistency. Different metadata per environment for what actually changes. Project-level startup script overrides, per-instance MIG API overrides, and separate Deployment Manager templates per environment all break the "single base config" requirement.

---

## 20. Financial services — coordinated multi-service releases with Cloud Build + Cloud Deploy

**Question:** A financial services firm uses Cloud Build and Cloud Deploy for microservices that must deploy in coordination during releases, with environment variables, config files, and deployment status tracking. Which must be implemented?

**Pick these two:**
- **Coordinate release timing** so services are promoted in lockstep
- **Manage environment variables** for microservices

Cloud Deploy handles lockstep promotion and rollout status tracking. Env/config per service lives in the deployment config (Skaffold/manifests). Cloud Functions targets, a single Cloud Run revision name across services, and Artifact Registry alone don't solve coordinated multi-service deployment.

---

## 21. Supply chain — process shipment updates in publish order per shipment ID

**Question:** A supply chain company broadcasts shipment tracking updates via Pub/Sub. The team must ensure update messages for each shipment ID are processed in the order they were published. Which actions must be executed?

**Pick both:**
- **Enable message ordering** on the Pub/Sub topic during creation
- Set **`orderingKey`** to the shipment ID on each message

Both are required — one without the other doesn't work. Message expiration, pull subscriptions without ack deadlines, and retry delay settings don't enable ordering.

---

## 22. Cloud SQL PostgreSQL read replicas — analysts seeing inconsistent results

**Question:** A firm uses Cloud SQL PostgreSQL with regional read replicas for analytics during peak trading hours. Analysts report inconsistent query results across replicas. Which of the following are valid explanations?

**These three are valid:**
- The **primary is under-provisioned**, causing replication writes to throttle
- Analytics queries run against **stale snapshots** on read replicas
- Replicas use **async replication**, leading to data lag

**These two are NOT valid:**
- Cross-region latency preventing propagation of **query execution plans** — replicas sync data/WAL, not execution plans
- **Delayed replication for cost optimization** — not a standard Cloud SQL PostgreSQL setting

---

## 23. GitOps pipeline — build, store artifacts, test, deploy on pass

**Question:** A software company requires a GitOps model using Cloud Build to build and store artifacts, run tests, and deploy when tests pass. Which components must be implemented?

**Pick these two:**
- **Artifact Registry** location and permissions
- **Conditional logic using `waitFor` and status checks** in Cloud Build

Artifact Registry is where images live; the build SA needs push permissions. `waitFor` chains steps so deploy only runs after tests succeed. Pub/Sub approval notifications are optional. IAM deny policies on manual deploys are security hardening, not pipeline definition. Separate triggers for deploy steps is an anti-pattern.

---

## 24. Payment service on GKE — correlate latency spikes with container version

**Question:** A payment service runs on GKE. Which action must be implemented to identify the correlation between latency spikes in Cloud Monitoring and the version label of the container?

**Answer: Use log-based metrics including the container version label and visualize them in Cloud Monitoring.**

Log the version label → create a log-based metric grouped by version → correlate with latency charts in Monitoring. Third-party APM isn't required. Cloud Profiler finds code hotspots, not version-over-time correlation. Synthetic monitoring doesn't tie GKE deployment versions to latency. Kubernetes audit logs track API changes, not request latency.

---

## 25. Terraform multi-environment — prod/staging/dev with different VPCs, shared template

**Question:** Which practices must be implemented to organize Terraform for prod/staging/dev, where each environment uses different VPC settings but follows a shared template?

**Pick these two:**
- **Designated backends by environment** (separate state per env)
- **Parameterize the VPC module** with environment-specific variables (via tfvars)

Separate state prevents environments from stepping on each other. One shared VPC module with different variable values per environment is the DRY approach. Separate Git repos duplicate code. Workspaces aren't strong enough isolation for prod. A single `main.tf` full of conditionals gets messy.

---

## 26. BigQuery web traffic logs — filter by timestamp, group by device_type

**Question:** A data analytics team designs a BigQuery table for web traffic logs with fields for timestamp, user_id, url_path, and device_type. Daily entries. Which table configuration must be implemented to optimize queries filtered by timestamp and grouped by device_type?

**Answer: Partition the table by `timestamp` and cluster by `device_type`.**

Partition on what you filter. Cluster on what you group by. Partitioning by ingestion time, sharding by device type, clustering by url_path, or partitioning by device_type (low cardinality) all miss the actual query pattern.

---

## Trap answers that keep showing up

When you're stuck between two options, watch out for these:

| Trap | Why it's wrong |
|---|---|
| **IAP** | User/browser access — not service-to-service auth |
| **Public IPs** | Opposite of VPC-internal, low-latency design |
| **Automatic failover** | HA when primary dies — not load distribution |
| **Organization Viewer** | Exposes everything when question wants to *limit* visibility |
| **Project-level Storage Admin** | All buckets visible when question wants per-bucket isolation |
| **Policy-based routing on HA VPN** | GCP HA VPN uses route-based BGP |
| **Ordering keys for throughput** | Serializes delivery — hurts latency at scale |
| **BigQuery batch exports** | Not real-time when question needs live dashboards |
| **Cloud Functions** | Can't handle multi-day or high-memory batch jobs |
| **Separate Git repos per environment** | Duplicates Terraform code |
| **Restart the database** | Band-aid, not a performance strategy |
| **Break-glass role expansion mid-incident** | Should be pre-provisioned |

---

## One-liners if your brain goes blank mid-interview

| If the question mentions… | Reach for… |
|---|---|
| Cloud Run + VPC + service-to-service | IAM SA auth + VPC connector + internal ingress |
| VMs across zones + autoscaling + rolling updates | Regional MIG + load balancer |
| Compromised service account | Disable it → Audit Logs → rotate keys |
| Audit read-only in one folder, not other depts | Security Reviewer at folder level |
| GKE namespace isolation + no privileged containers | NetworkPolicy + Pod Security |
| Cloud SQL slow under load | Scale up + query recommendations + more storage/IOPS |
| SAP / enterprise hybrid HA | Dedicated Interconnect + dual VLAN + BGP |
| Reusable Cloud Build logic across services | Custom builder Docker images |
| Alert when app logs show failures | Log-based metric → alert policy |
| Users skip partition/date filters on BigQuery | `require_partition_filter` |
| One SA per client bucket in one project | Bucket-level IAM (Storage Object Admin) |
| Pub/Sub overload, unacked, duplicates | Flow control + longer ack deadline |
| Pub/Sub consumers lagging behind | Pull + scale horizontally on backlog |
| Spanner slow but can't spend more | Interleave + denormalize + secondary indexes |
| Messy Terraform with duplication | Locals + modules |
| Batch jobs only run some days per week | Spot/preemptible + scheduled start/stop |
| Storage hot first month then cold | Lifecycle rule → cheaper storage class |
| BigQuery users need query-only access | Custom role with minimal permissions |
| Same image, different env startup scripts | Golden image + instance metadata |
| Multi-service coordinated releases | Cloud Deploy lockstep + env vars |
| Pub/Sub messages in order per key | Enable ordering on topic + orderingKey |
| Read replica returns different data | Async replication lag — expected |
| GitOps: build, test, deploy on pass | Artifact Registry + waitFor chain |
| Which deploy version caused latency spike | Log-based metrics with version label |
| Terraform prod/staging/dev, shared VPC template | Separate backends + parameterized module |
| BigQuery: filter one column, group by another | Partition the filter column, cluster the GROUP BY column |

---

Good luck — you've got this.

*From our GCP assessment review — Jul 2026*
