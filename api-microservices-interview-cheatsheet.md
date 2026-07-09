# Web APIs & Microservices — Interview Cheatsheet

> Based on your practice session. Written to be quick to scan, but with enough *why* behind each answer to sound good in an interview.

---

## How to use this

- Most of your exam questions were **“select all that apply”**, often **pick 3**.
- When in doubt: preferential security, transport vs message-level, test-first, and “what breaks at scale?”** are recurring themes.
- If an option sounds like a hack (`odd/even seconds`), an absolute (`never modify API`), or test-last dev — it’s usually wrong.

---

## TDD — Detroit (Classical) School

**Question pattern:** Which step belongs to classical TDD?

**Pick:** Write an automated test that **initially fails**.

**Why:** Detroit/classical TDD is the **Red → Green → Refactor** loop:
1. **Red** — failing test first  
2. **Green** — minimal code to pass  
3. **Refactor** — clean up without changing behavior  

**Not TDD:**
- Write code first, then test → that’s test-**after**
- “Define external constraints” → requirements/design, not the TDD loop
- “Maximize pure functions” → nice refactor goal, not a named TDD step

---

## SLA Uptime & Downtime

**Memory hook (annual downtime):**

| Uptime | Rough downtime/year |
|--------|---------------------|
| 99.9% (3 nines) | ~**525 min** (~8.8 hrs) |
| 99.99% (4 nines) | ~**52 min** |
| 99.999% (5 nines) | ~**5 min** |

**Trap:** ~**43 min** is often the **monthly** allowance for 99.9%, not annual.

**Uptime exclusions:** **Planned maintenance** is typically **excluded** from SLA uptime calculations. Hardware failures, network issues, glitches, and overloads usually **count against** uptime.

---

## HTTP Security Headers

**Request headers (client → server) for credentials:**
- **`Authorization`** ✓ — sends credentials (Bearer, Basic, etc.)
- **`Proxy-Authorization`** ✓ — same idea for proxies (not always listed)

**Response headers (server → client):**
- **`WWW-Authenticate`** — “how to authenticate” (401)
- **`Proxy-Authenticate`** — same for proxies (407)

**Not real / not request-side:** `Accept-Credentials`, `Connection-Authorization`

**Interview line:** “Auth credentials go **out** on `Authorization`; challenges come **back** on `WWW-Authenticate`.”

---

## REST vs SOAP Security

**Pick both of these if multi-select:**
- REST uses **transport-level** security (HTTPS/TLS)
- SOAP focuses on **message-level** security (WS-Security)

**Shorthand version also accepted:**
- REST → SSL/TLS  
- SOAP → WS-Security  

**Why:** REST leans on the HTTP stack. SOAP can encrypt/sign the **XML message itself**, independent of transport.

---

## API Keys — Best Practices

**Pick:**
- Store keys **encrypted** (never plaintext in repos)
- Keys must be **random, unique, unguessable**
- **Never display** keys again after creation (show once, then hide)

**Avoid:**
- Single key for everything
- Unlimited access / no rate limits

---

## HTTP Error Handling & Debugging

**Good practices (typical pick-3):**
- Include an **API-specific error code** in the response body
- Use the correct **4xx vs 5xx** family
- Return the **most relevant** error when multiple things.js exist

**Also valid in some questions:**
- Use **specific** status codes (404 vs generic 400) when appropriate

**RFC 7807 (Problem Details):**
- Valid `Content-Type`: **`application/problem+json`** and **`application/problem+xml`**
- Not `application/error+json` or `request/problem+*`

**REST error body methods:**
- Add a **correlation/error ID** in the response
- Provide a **human-readable** message (context, cause, hint)

**Not how REST APIs do errors:** 3xx for errors, HTML meta tags, redirecting to an FAQ page

---

## Logging — Minimum Noise, Maximum Signal

**Pick:**
- Log **status code + correlation ID** (look up details elsewhere)
- **Stop cascading** errors once root cause is clear
- Log **domain/business errors** that matter

**Why:** You want traceability without dumping stack traces on every line.

---

## Two Microservices, One Database

**Problem:** overwrites / inconsistent data under concurrent writes.

**Pick:**
- **Partition** data so each service owns its slice
- Use DB **locking** (optimistic/pessimistic)
- **Transaction manager / coordinator** between services and DB

**Avoid:** “First write wins” as a vague policy, or time-slicing writes by odd/even seconds

**Interview line:** “Shared databases are an anti-pattern; if you must share, enforce **ownership boundaries** and **concurrency control**.”

---

## Pre-Prod Checklist (Sandbox → Production)

**Pick:**
- **Document** the changes
- **Verify user rights / permissions**
- Assess whether **dataset changes affect DB design**

**Not pre-prod promotion steps:**
- Point prod directly at sandbox
- “Reconfigure prod to use sandbox setup”

---

## Pure Functions (Microservice Design)

**A pure function:**
- Same input → same output
- **No side effects**
- Doesn’t mutate shared/static state
- Doesn’t depend on environment/randomness

**Only clear positive option:** “A function **lacking side effects**” (determinism is implied in a good answer).

---

## Consistency in Microservice Creation & Testing

**Why consistency matters:**
- Cuts **complexity** when you have many services
- Reduces **cost** (fewer surprises, less rework)
- Supports **availability** (predictable deploys/tests)

**Interview line:** “Ten services with ten different test/deploy patterns is where microservices get expensive.”

---

## Reading an HTTP Request (Example)

```
POST http://localhost/api/test?name=Stan
User-Agent: chrome
Host: localhost
Content-Type: application/json
Content-Length: 13
Accept: application/json
```

**Likely correct:**
- **`test`** is the resource/path segment (exams loosely call this “the parameter”)
- **`Accept: application/json`** → client expects JSON back (wording may say “JSON attachment” sloppily)

**Wrong:**
- `localhost` → not remote
- `User-Agent: chrome` → browser, not a custom desktop app
- `Content-Length: 13` → **body only**, not total message length

---

## SOAP for Private / Enterprise APIs

**Valid reasons teams still pick SOAP:**
- **XML portability** across platforms
- **Extensibility** via WS-* headers/standards
- Stronger **message-level security** (WS-Security)

**Weak claims:** “SOAP is always more scalable,” “stateful = easier auditing”

---

## REST Resource Access Scheme — What to Watch For

**Consider / avoid:**
- **Chatty** APIs (too many round trips)
- **Inconsistent state** after partial failures
- **Hard to maintain** resource modeling
- Confusing **verbs** (misused GET/POST/PUT/DELETE)

**Hiding business logic** behind resources is usually **good**, not a problem.

---

## Node Agent vs Sidecar (Tracing)

**Node agent wins when you need:**
- **Less config fan-out** than one sidecar per pod
- **Easy node-level** install without central orchestration per app
- Per-app attribution still possible via process/container metadata

**Sidecar wins for:** stronger **isolation** and per-service policy — not “easiest to secure” for the node agent.

---

## Pub/Sub Roles

**Publisher:**
- **Emits events** when data changes
- Manages who is subscribed (worded oddly as “subscribes units to its event base” in exams)

**Subscriber:**
- **Subscribes** to the publisher’s events
- Does **not** poll (that’s a different pattern)
- Does **not** publish when it “needs an update”

---

## Public API Realities (In-House → Public)

**Expect:**
- **Rare failures matter** at scale (law of large numbers)
- **Maintenance windows** must be communicated
- **Breaking changes** are tightly controlled → often worded as “modifying API is no longer permissible” (meaning: no casual breaking edits)

**Wrong:**
- “Only encrypt essential requests” (encrypt broadly)
- “API is unchangeable forever” (you **version**, not freeze)

---

## Contract Testing

**Purpose:** prove **services agree on their interface** and can **communicate correctly**.

**Pick:**
- **Certify communications** between components
- Services return **consistent outputs** for the same contract over time

**Not contract testing:**
- Full **UI** output
- **DB connectivity** checks
- **Performance** / response-time certification

**Interview line:** “Contract tests protect **independent deployability**; integration tests protect **wiring**.”

---

## Memory Bug Hunting

**Pick:**
- **Breakpoints** + inspect memory after calls
- **Load test** + track memory over many calls
- Chart **latency vs call count** (slow creep can mean leaks)

**Won’t find server memory bugs:** client-side HTTP status checks alone

---

## Site Integrity (Public + Private on One Domain)

**Pick:**
- **Auditing** suspicious activity
- **RBAC** — roles/credentials for private areas
- **Admin-controlled** access for sensitive parts

**Weak alone:** “hide private UI except at certain times”

---

## YAML Lists (Colours Example)

Valid:

```yaml
colours:
  - red
  - green
  - blue
```

Or: `colours: [red, green, blue]`

**Rules:** `-` list items or `[ ]` flow style; **spaces not tabs** for indent.

---

## Suspicious Traffic from Specific IPs

**Likely causes:**
- Devs hitting **prod instead of sandbox**
- **Scraping / farming** data
- **Reconnaissance** probing for weaknesses

**Less likely:** router echo loops; “authentication increases errant requests”

---

## Service Registration (Registry)

**Typically required:**
- **Host & port**
- **Protocol** (HTTP, gRPC, …)
- **Credentials** (for secure registry access)

**Not standard registration fields:** customer settings, JVM start arguments

---

## Sidecar Pattern

**Correct flow:**
- Sidecar **listens/proxies** traffic
- Calling service sends to **local sidecar**
- Sidecar forwards toward **target service** (often via target sidecar in a mesh)

**Wrong:** turning off all unrelated sidecars mid-transaction; target app “sends to sidecar for verification” (inbound hits sidecar **first**)

---

## Mocking in Unit Tests

**Purpose:**
- **Imitate dependencies** around the unit
- Test **responses to inputs** in isolation

**Not mocking’s job:** prove real inter-service integration, provide real DB access, or mimic hackers

---

## RBAC vs ABAC

**Correct comparisons:**
- **RBAC** = roles/tasks; **ABAC** = attributes of user, resource, environment, action
- **RBAC** = coarser; **ABAC** = finer-grained, policy-driven

**Wrong:**
- Either is “mandatory for all web apps”
- RBAC = automated auth, ABAC = manual auth (both are **authorization**, not authentication)

---

## WS-Enumeration (SOAP)

**Pick:**
- Traverses a **sequence of XML items**
- Client specifies **max wait time** while data is assembled
- Consumer must know the **enumeration context** to pull more data

**Nuances:**
- Server usually **creates** the enumeration context (not the client)
- **Invalid context fault** when using expired/released context — not simply “because you sent Release”

---

## REST Query Example

```
GET /users/posts?q=sometext&fq=state:published,tags:info
```

**Correct:**
- `q=sometext` → search text
- `fq=state:published` → filter to published
- Colons in `field:value` filter syntax are **valid** (Solr-style)

**Wrong:** GET modifies data; “invalid because of colons”

---

## Load-Related “Missing Information” Errors

**Pattern tied to server load → think resource exhaustion & timing:**

**Pick:**
- External **data source overwhelmed**
- Processing **async results too early** (race under load)
- **Session timeout** if responses slow down under load

**Not load-pattern:** one bad parameter value (usually consistent failure)

---

## Breaking API Changes (Version Bump)

**Breaking → bump version:**
- **Changing response format** for existing calls

**Usually non-breaking:**
- New optional fields
- New endpoints
- Better-quality data **same shape**

---

## Containers vs VMs (Microservices)

**Valid comparison:**
- **Containers** start faster
- **VMs** give fuller **OS-level isolation/resource access**

**Backwards/wrong in exams:**
- “Containers use multiple OSes” (they share the **host kernel**)
- “VMs are always faster”
- “Containers are more secure than VMs” (VM isolation is stronger)

---

## Cookie Auth → Two-Factor (2FA)

**Possible additions:**
- **Mutual TLS** (something you have + something you know)
- **API tokens** as a second step
- **HOBA** / stronger auth mechanisms (less common in practice)

**Not 2FA by themselves:** Basic or Digest over SSL (still one factor: password)

---

## Monolith → Microservices: Hardware Considerations

**Think about:**
- **Network** — many more service-to-service calls
- **Memory** — each service/runtime adds overhead
- **Cooling/heat** — more concurrent processes

**Overstated:** each process needs its own **CPU core** or **disk partition**

---

## Resilience Under Load

**Pick:**
- **Circuit breaker** — fail fast after repeated failures
- **Bulkhead** — isolate resources so one failure doesn’t sink the ship  
  *(exam wording about “next microservice brought online” is sloppy — bulkhead = isolation, not active/passive failover)*
- **Service mesh + sidecar** — isolation, retries, traffic policy

**Not standard:** “train pattern,” “kick start reboot pattern”

---

## Microservices Cost Blowout — Fix It

**Pick:**
- **Automate** test/deploy
- **CI/CD** for repeatable releases
- Re-evaluate **monolith vs microservice** split (don’t microservice everything)

**Wrong answer for cost reduction:** “allocate more server resources”

---

## Failure / Chaos Testing Risks

**Real risks:**
- Components actually go **down**
- **Cascade failures**
- **Customer impact** → trust loss

**Interview line:** “Chaos experiments belong in controlled blast radius with rollback — prod needs guardrails.”

---

## Dynamic Configuration Management

**Pick:**
- Define config in an **environment-independent** way (12-factor)
- Often **per-service / per-phase** config files — but values come from env/secrets at runtime

**Avoid:**
- Config **bundled immutably with code** (opposite of dynamic)
- “No change documentation required”

---

## SOAP Returns HTTP 404

**Check:**
- **WSDL port / endpoint URL** (WDL = typo for WSDL)
- **SOAPAction** header
- **Operation name** spelling/casing

**404 is not usually caused by:** numeric range validation or body length issues (those tend toward 400/SOAP faults)

---

## Performance Testing Hangs / Infinite Wait

**Common culprits:**
- **API misconfiguration** (timeouts disabled, wrong endpoints)
- **Message queues** backing up
- **Database** slow queries / pool exhaustion / deadlocks

**Caches** usually speed things up; they’re rarely the primary “infinite wait” cause.

---

## API Test Types

**Use:**
- **Functional**
- **Load / performance**
- **Penetration / security**
- **Interactive** (Postman/manual exploration)

**Not a standard type:** “Consequential”

---

## When You Can’t Hit a Third-Party API Directly

**Use test doubles / substitutes:**
- **Hosted API console** (vendor sandbox)
- **Mocking**
- **Faking** (working substitute)
- **Stubbing** (canned responses)

**Interview line:** “Perf test against a **fake** with realistic latency — not a stub that returns instantly unless that’s what you’re measuring.”

---

## XML — Common Exam Traps

### Bad snippet (spaces in closing tags)

```xml
</ Item>   <!-- invalid -->
</ Items>  <!-- invalid -->
```

**Answer:** elements **not properly nested** / invalid closing tags (must match opening names exactly).

### Fixed snippet (no XML declaration)

```xml
<Items>
  <!--Generated Automatically-->
  <Item>
    <ID>22</ID>
    <Qty>1</Qty>
  </Item>
</Items>
```

Well-formed, but exams often say: **XML declaration is missing**  
Add: `<?xml version="1.0" encoding="UTF-8"?>`

**Remember:** element text like `22` doesn’t need quotes — **attributes** do.

---

## TLS for Public APIs

**Correct properties:**
- **MAC / AEAD** provides **integrity** per record/message
- **Session keys** are negotiated per connection (ECDHE/DHE → forward secrecy)
- **Tamper detection** on received messages

**Wrong:** “server-side encryption only” — TLS is **bidirectional**

---

## Distributed Tracing — Signal Trace Start to Backend

**How context propagates:**
- **HTTP/gRPC headers** (`traceparent`, B3 headers, etc.)
- **Metadata fields** on the request
- App layer creates/updates **span attributes** when initiating the trace

**Not standard:** separate out-of-band message just to start a trace; “create a separate log file” is export, not propagation

**Interview line:** “Trace starts at the edge; downstream calls inherit the same **trace ID** via headers/metadata.”

---

## Quick Pattern Cheat Sheet

| Pattern | One-liner |
|---------|-----------|
| **Circuit breaker** | Stop calling a sick dependency; fail fast |
| **Bulkhead** | Isolate pools so one failure doesn’t drain everything |
| **Sidecar** | Helper proxy/container beside each service instance |
| **Service mesh** | Sidecars + control plane for traffic/security/telemetry |
| **Pub/Sub** | Publisher emits; subscribers listen (not poll) |
| **Contract test** | Consumer/provider agree on the API shape |
| **Saga** | Multi-step transaction across services with compensations |
| **Strangler fig** | Gradually replace monolith by routing to new services |

---

## HTTP Status Codes — Rapid Fire

| Code | Meaning |
|------|---------|
| 2xx | Success |
| 3xx | Redirect — **not** errors |
| 4xx | Client fault |
| 5xx | Server fault |

---

## Interview Phrases That Land Well

- “I’d **externalize config** and keep secrets out of the image.”
- “Public APIs need **versioning**, **rate limits**, and **backward compatibility** by default.”
- “Shared databases create **distributed monoliths** — I’d rather share events than tables.”
- “For errors I like **HTTP status + stable error code + correlation ID**; details in logs, not necessarily in the body.”
- “**TLS protects the wire**; for SOAP-heavy estates you may also need **WS-Security** at the message layer.”

---

*Good luck in the interview — you’ve already seen most of the traps once.*
