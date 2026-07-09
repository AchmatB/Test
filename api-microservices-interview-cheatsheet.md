# Web APIs & Microservices — Interview Cheatsheet (Refined)

> Every section includes the **full question context**, **all options**, what to **pick**, and **why** — so nothing relies on vague memory.

---

## Exam format reminders

- Questions are **multiple choice — select all that apply**
- Many questions cap you at **pick 3** (when noted below)
- Red flags in wrong answers: time-slice hacks, absolutes (“never modify”), test-last development, backwards comparisons

---

## 1. TDD — Detroit (Classical) School

**Question:** *Which steps are part of the classical (Detroit school) TDD approach?*

| Option | ✓/✗ |
|--------|-----|
| Write an automated test defining new functionality that **initially fails** | ✓ **Red step** |
| Refactor to ensure a maximum of pure functions | ✗ Refactor exists, but “maximize pure functions” is not a named TDD step |
| Define external constraints affecting API use | ✗ Requirements/design — happens **before** TDD |
| Create code first, **then** test it | ✗ Test-**after** — opposite of TDD |
| Modify tests and code together until existing tests pass | ✗ Garbled; Green phase changes **production code**, not the test |

**Pick:** Failing test first only (unless they also accept “Refactor” without the pure-functions wording).

**Interview answer:** “Detroit TDD is Red → Green → Refactor: write a failing test, write minimal code to pass, then refactor.”

---

## 2. SLA uptime & annual downtime

**Question A:** *Which are valid approximations of expected downtime for a hosted service in one year?*

Options: 43 min · 52 min · 5 min · 525 min · 4 min

| Value | Uptime tier | Valid? |
|-------|-------------|--------|
| **525 min** | 99.9% (3 nines) ≈ 8.8 hrs/yr | ✓ |
| **52 min** | 99.99% (4 nines) | ✓ |
| **5 min** | 99.999% (5 nines) ≈ 5.3 min | ✓ |
| **4 min** | Rough rounding of 5 nines | ✓ (borderline) |
| **43 min** | **Monthly** allowance for 99.9%, **not** annual | ✗ **Common trap** |

**Formula:** `525,600 min/year × (1 − uptime%)`  
(525,600 = 365 × 24 × 60)

**Question B:** *Which are **NOT** counted against SLA uptime percentage?*

| Option | ✓/✗ |
|--------|-----|
| System capacity overloads | ✗ Counts as downtime |
| Unexpected hardware failures | ✗ Counts |
| Network access failures | ✗ Counts |
| **Downtime due to maintenance** | ✓ **Excluded** (planned maintenance windows) |
| Momentary system glitches | ✗ Counts |

**Pick:** Planned maintenance only.

---

## 3. HTTP request headers for security

**Question:** *Which are valid **HTTP request** header entries associated with request data security?*

| Option | ✓/✗ | Reason |
|--------|-----|--------|
| WWW-Authenticate | ✗ | **Response** header (401 challenge) |
| Accept-Credentials | ✗ | Not a standard HTTP header |
| Proxy-Authenticate | ✗ | **Response** header (407) |
| **Authorization** | ✓ | Client sends credentials (Bearer, Basic, …) |
| Connection-Authorization | ✗ | Not a standard header |

**Pick:** `Authorization` only.

**Related (not in list):** `Proxy-Authorization` is the request-side proxy equivalent.

---

## 4. REST vs SOAP security

**Question:** *Which statements correctly compare REST security to SOAP security?*

| Option | ✓/✗ |
|--------|-----|
| REST relies on server encoding; SOAP on application encoding | ✗ Vague / inaccurate framing |
| REST security is fast; SOAP is less likely to be broken | ✗ Subjective, not a standard comparison |
| **REST uses the underlying transport; SOAP focuses on the message** | ✓ **Best answer** |
| REST alerts on end-to-end transport; SOAP on checksums | ✗ Not how either works |
| **REST relies on SSL/TLS; SOAP relies on WS-Security** | ✓ Accepted shorthand |

**Pick (multi-select):** Transport vs message-level **and/or** SSL/TLS vs WS-Security.

**Interview answer:** “REST typically trusts HTTPS/TLS. SOAP adds WS-Security for signing/encrypting the XML payload itself.”

---

## 5. API key best practices

**Question:** *When using API keys for communication between APIs, which ensure host API security?*

| Option | ✓/✗ |
|--------|-----|
| Allow unlimited data access at any speed | ✗ No rate limits or least privilege |
| Use a single key for all communications | ✗ One breach = total compromise |
| **Store the API key as an encrypted value** | ✓ Never plaintext in code/repos |
| **Key must be random, unique, not guessable** | ✓ |
| **Never display the API key** | ✓ Show once at creation, then hide |

**Pick:** Encrypted storage, random/unique, never display.

---

## 6. HTTP error responses for debugging

**Question:** *When generating HTTP error status output from an API, which help debugging?* **(Pick 3)**

| Option | ✓/✗ |
|--------|-----|
| Send all errors, including unrelated ones | ✗ Noise + info leak |
| **Error message contains an API-specific error code** | ✓ |
| **Use correct 4xx (client) vs 5xx (server) family** | ✓ |
| Use the most specific status code available (404 vs 400) | ✓ Also valid, but not in top 3 if capped |
| **Return the most relevant error when multiple errors exist** | ✓ |

**Pick 3:** API error code in body · correct status family · most relevant error when multiple exist.

---

## 7. RFC 7807 — Problem Details Content-Type

**Question:** *Which are valid `Content-Type` values for error data when using RFC 7807?*

| Option | ✓/✗ |
|--------|-----|
| request/problem+xml | ✗ Invalid media type prefix |
| application/error+json | ✗ Not RFC 7807 |
| **application/problem+xml** | ✓ |
| **application/problem+json** | ✓ |
| request/problem+json | ✗ Invalid prefix |

**Pick:** `application/problem+json` and `application/problem+xml` only.

---

## 8. REST error delivery methods

**Question:** *Which are valid methods for sending error info as part of a REST response?*

| Option | ✓/✗ |
|--------|-----|
| Output a 3xx status code | ✗ 3xx = redirect, not error |
| Add a meta tag to the HTTP header | ✗ Meta tags are HTML, not HTTP |
| Redirect to an FAQ error page | ✗ Not API error handling |
| **Create a special ID code in the response body** | ✓ Correlation / error ID |
| **Human-readable message with context, cause, solution** | ✓ |

**Pick:** Error ID in body + human-readable message (RFC 7807 `type`, `title`, `detail`).

---

## 9. Two microservices sharing one database

**Question:** *Two microservices share the same DB and occasionally overwrite data or error. What helps?*

| Option | ✓/✗ |
|--------|-----|
| First-write-wins to determine record status | ✗ Vague; doesn’t solve concurrency well |
| **Separate DB into partitions; each service owns its partition** | ✓ Database-per-service (or schema ownership) |
| **Rely on standard database locking** | ✓ Optimistic/pessimistic locks |
| **Transaction manager between services and DB** | ✓ Coordinates distributed access |
| One writes on odd seconds, other on even seconds | ✗ Not real engineering |

**Pick:** Partitioning, locking, transaction coordinator.

**Interview answer:** “Shared DB is an anti-pattern. If unavoidable, enforce ownership boundaries and concurrency control.”

---

## 10. Pre-production promotion checklist

**Question:** *Actions taken **before** moving a changeset from sandbox/dev to production?*

| Option | ✓/✗ |
|--------|-----|
| Reconfigure prod to use sandbox setup directly | ✗ Never point prod at sandbox |
| **Create documentation for the changes** | ✓ |
| Develop microservices to interact with new APIs | ✗ That’s build work, not a pre-promotion gate |
| **Verify user rights are set correctly** | ✓ |
| **Determine if dataset changes affect DB design** | ✓ Impact analysis |

**Pick:** Document · verify permissions · assess DB design impact.

---

## 11. Pure functions in microservice design

**Question:** *Which statement describes a pure function?*

| Option | ✓/✗ |
|--------|-----|
| Randomizing output for a given input | ✗ Non-deterministic |
| Different output for same input depending on environment | ✗ Depends on external state |
| Modifying local static variables | ✗ Side effect |
| **Lacking side effects** | ✓ Core definition |
| Mutating shared state | ✗ Side effect |

**Pick:** Lacking side effects only.

**Full definition:** Same input → same output; no side effects; no shared-state mutation.

---

## 12. Why consistency matters in microservice build & test

**Question:** *Why is consistency critical for microservice creation and testing?*

| Option | ✓/✗ |
|--------|-----|
| High speed responses | ✗ Performance, not consistency’s main point |
| **Necessary to reduce overall costs** | ✓ Same patterns = less rework |
| **Reduces complexity costs** | ✓ |
| Extreme precision is required | ✗ Too vague |
| **Elevated availability is needed** | ✓ Predictable deploy/test → fewer outages |

**Pick:** Reduce costs · reduce complexity · availability.

---

## 13. API logging — minimum entries, maximum info

**Question:** *Which approaches keep log entries minimal while maximizing useful information?* **(Pick 3)**

| Option | ✓/✗ |
|--------|-----|
| Display errors in occurrence order | ✗ Ordering ≠ minimal/useful |
| **Log only status code + correlation ID** | ✓ Look up details elsewhere |
| Stop processing errors once problem is clear | ✓ Avoid cascade noise |
| Keep client and server errors together | ✗ Not a logging best practice |
| **Record only domain/business errors** | ✓ Filter infrastructure noise |

**Pick 3:** Status + ID · stop cascading · domain errors only.

---

## 14. Reading an HTTP request (full example)

**Question:** *Which statements are correct about this request?*

```http
POST http://localhost/api/test?name=Stan HTTP/1.1
User-Agent: chrome
Host: localhost
Content-Type: application/json
Content-Length: 13
Accept: application/json
```

| Statement | ✓/✗ | Evidence |
|-----------|-----|----------|
| Response will appear as a JSON attachment | ✓ (sloppy wording) | `Accept: application/json` → client expects JSON body back |
| The parameter for this request is `test` | ✓ (exam wording) | `/api/test` — `test` is the **path/resource segment** (not a query param) |
| Client is a specialized desktop app, not browser | ✗ | `User-Agent: chrome` = browser |
| Request goes to a remote server | ✗ | `Host: localhost` = local |
| Total message length is 130 characters | ✗ | `Content-Length: 13` = **request body only** |

**Pick:** JSON response expected + `test` is the resource/path identifier.

**Note:** Query param is `name=Stan`, not `test`.

---

## 15. Why choose SOAP for a private API

**Question:** *Valid reasons to use SOAP for a private web API?*

| Option | ✓/✗ |
|--------|-----|
| SOAP is more scalable than REST | ✗ Debatable; not a standard reason |
| **XML makes SOAP more portable** | ✓ Platform/language neutral |
| **Component independence makes SOAP extensible** | ✓ WS-* headers/standards stack |
| **SOAP environment is more secure than REST** | ✓ WS-Security at message level |
| Stateful connectivity makes auditing easier | ✗ Stateful is usually a downside |

**Pick:** XML portability · extensibility · WS-Security/message-level security.

---

## 16. REST resource access scheme — risks to consider

**Question:** *When designing a resource access scheme for a REST microservice, which issues should you consider?* **(Pick 3)**

| Option | ✓/✗ |
|--------|-----|
| **Microservice will be chatty** | ✓ Too many round trips |
| Business logic completely hidden | ✗ Hiding logic behind resources is **good** REST |
| Verbs become difficult to understand | ✓ Misused HTTP methods |
| **Data left in inconsistent state** | ✓ Partial failure risk |
| **Microservice becomes hard to maintain** | ✓ Poor modeling cost |

**Pick 3:** Chatty · inconsistent state · hard to maintain.

---

## 17. Node agent model for tracing

**Question:** *Valid reasons to use the **node agent** model (vs sidecar) for tracing microservice components?*

| Option | ✓/✗ |
|--------|-----|
| **Accounts work to a specific application** | ✓ Via process/container metadata |
| **Scales config distribution better than sidecar** | ✓ One agent per node vs one sidecar per pod |
| Disallows stealing resources between applications | ✗ Sidecar isolates **better** |
| **Easily added without central coordination** | ✓ Node-level install |
| Provides easiest environment to secure for tracing | ✗ Sidecar isolation is stronger |

**Pick:** Per-app accounting · config scale · easy node-level add.

---

## 18. Pub/Sub roles

**Question:** *In an event/pub-sub model for sharing data between microservices, which describe each role?*

| Option | Role | ✓/✗ |
|--------|------|-----|
| **Publisher issues event alerting subscribers to data updates** | Publisher | ✓ |
| Subscribers request updates on a polled basis | Subscriber | ✗ That’s polling, not pub/sub |
| Subscriber issues event when it needs an update | Subscriber | ✗ Subscribers consume, not publish requests |
| **Subscribers request access to update events from publisher** | Subscriber | ✓ Subscribe/register |
| **Publisher subscribes units to its event base** | Publisher | ✓ (Awkward wording = publisher manages subscription registry) |

**Pick:** Publisher emits · subscriber subscribes · publisher manages subscriptions.

---

## 19. Going from in-house to public API

**Question:** *Post-release realities when preparing an in-house API for public use?*

| Option | ✓/✗ |
|--------|-----|
| Only essential requests encrypted for scale | ✗ Encrypt **all** traffic (HTTPS) |
| **Modifying API is no longer permissible** | ✓ Means: no casual **breaking** changes — version strictly |
| **Low-probability failures become an issue** | ✓ At scale, rare events happen often |
| **Scheduled outage/maintenance windows required** | ✓ Public SLAs need communicated downtime |
| Clients must know API is unchangeable forever | ✗ You **version**, not freeze |

**Pick:** No casual breaking changes · rare failures matter · maintenance windows.

---

## 20. Contract testing

**Question:** *Valid reasons to perform **contract testing** on a microservice API?*

| Option | ✓/✗ |
|--------|-----|
| Test full application UI output | ✗ E2E/UI testing |
| **Services deliver same output for given input over time** | ✓ Contract stability |
| Determine if database connectivity works | ✗ Integration test |
| **Certify communications between components** | ✓ Core purpose |
| Verify response within time constraints | ✗ Performance test |

**Pick:** Consistent contract output · certify inter-service communication.

---

## 21. Finding memory bugs

**Question:** *Which help locate a memory bug in an API/microservice?*

| Option | ✓/✗ |
|--------|-----|
| Validate outputs for memory-induced errors | ✗ Too indirect |
| **Chart client load times vs number of calls** | ✓ Slow creep suggests leak |
| **Breakpoint in suspected unit; check memory after each call** | ✓ Direct inspection |
| Rely on client-side HTTP error codes | ✗ Won’t expose server memory |
| **Load test with many calls; track API memory use** | ✓ Classic leak detection |

**Pick:** Load time chart · breakpoint + memory check · load test + memory tracking.

---

## 22. Site integrity — public + private on one domain

**Question:** *Which ensure site integrity when public and private features share one domain?*

| Option | ✓/✗ |
|--------|-----|
| **Auditing + alerts for suspicious activity** | ✓ |
| **RBAC — only credentialed users access private parts** | ✓ |
| Hide private elements except at scheduled times | ✗ Security through obscurity |
| Separate authentication for public vs private | ✗ Same auth system + roles is normal |
| **Administrator permissions for private access** | ✓ Human-controlled elevated access |

**Pick:** Auditing · RBAC · admin permissions.

---

## 23. YAML list syntax

**Question:** *Which is a valid YAML list (using colours)?*

```yaml
# Block style ✓
colours:
  - red
  - green
  - blue

# Flow style ✓
colours: [red, green, blue]
```

**Invalid patterns:** tabs for indent · `colours: red, green, blue` without brackets · missing `-` in block style.

---

## 24. Suspicious traffic from specific IPs

**Question:** *Public API sees increased traffic from specific IPs. Likely causes?*

| Option | ✓/✗ |
|--------|-----|
| Router failure causing request echo | ✗ Unlikely / not IP-specific pattern |
| **Developers testing against prod instead of sandbox** | ✓ Very common |
| **API scraped/farmed by third parties** | ✓ Data harvesting |
| **Hackers probing for DoS weaknesses** | ✓ Reconnaissance |
| Authentication increasing errant requests | ✗ Auth reduces unauthorized access |

**Pick:** Devs on prod · third-party scraping · hacker probing.

---

## 25. Service registration requirements

**Question:** *What is required when registering a microservice with a service registry?*

| Option | ✓/✗ |
|--------|-----|
| **Host and port** | ✓ Where to reach the service |
| Customer settings | ✗ Not a registration field |
| **Protocol** (HTTP, gRPC, …) | ✓ |
| **Credentials** | ✓ Auth to the registry |
| Start arguments | ✗ JVM/runtime args, not registry metadata |

**Pick:** Host/port · protocol · credentials.

---

## 26. Sidecar pattern — valid statements

**Question:** *Which correctly describe the sidecar approach?*

| Option | ✓/✗ |
|--------|-----|
| **Sidecars listen for and process requests targeted at them** | ✓ Proxy/intercept traffic |
| **Calling microservice sends request to its local sidecar** | ✓ App → localhost sidecar |
| Server turns off all sidecars except transaction ones | ✗ Not how sidecars work |
| Target microservice sends request to sidecar for verification | ✗ Inbound flow is reversed: request → sidecar → app |
| **Calling sidecar sends request to target microservice** | ✓ Sidecar forwards outbound traffic |

**Pick:** Sidecar listens · caller sends to local sidecar · sidecar forwards to target.

---

## 27. Purpose of mocking in unit tests

**Question:** *What is the purpose of mocking in unit tests?*

| Option | ✓/✗ |
|--------|-----|
| **Test responses to inputs** | ✓ Isolated behavior verification |
| Ensure unit interoperates with other units | ✗ Integration testing |
| Mimic external threats for security | ✗ Penetration testing |
| **Imitate objects surrounding the unit under test** | ✓ Core mock definition |
| Provide controlled DB access | ✗ Fakes/test containers, not mocks |

**Pick:** Test responses to inputs · imitate surrounding dependencies.

---

## 28. RBAC vs ABAC

**Question:** *Which statements correctly compare RBAC and ABAC?*

| Option | ✓/✗ |
|--------|-----|
| **RBAC = tasks/roles entity performs; ABAC = attributes of entity + resources** | ✓ |
| RBAC mandatory for all web apps; ABAC optional | ✗ Neither is mandatory |
| RBAC only for general web apps; ABAC only for government | ✗ Both used broadly |
| **RBAC = coarse-grained; ABAC = fine-grained in specific situations** | ✓ |
| RBAC = automated auth; ABAC = manual auth | ✗ Both are **authorization**, not authentication |

**Pick:** Roles vs attributes · coarse vs fine-grained.

---

## 29. WS-Enumeration (SOAP)

**Question:** *Valid statements about WS-Enumeration in SOAP request management?*

| Option | ✓/✗ |
|--------|-----|
| **Request traverses a sequence of XML information items** | ✓ Pull items in sequence |
| Data source issues invalid context fault when client sends Release | ✗ Fault when using **expired/invalid** context, not on Release itself |
| **Client specifies max wait time while data source assembles info** | ✓ `MaxTime` on Pull |
| Client creates enumeration context | ✗ **Server** creates context on Enumerate |
| **Consumer must know enumeration context to use XML data** | ✓ Context token required for Pull |

**Pick:** XML sequence traversal · max wait time · context required.

---

## 30. REST query string example

**Question:** *Which are correct about this request?*

```
GET /users/posts?q=sometext&fq=state:published,tags:info
```

| Statement | ✓/✗ |
|-----------|-----|
| Invalid because of colons | ✗ `field:value` in filter queries is valid (Solr-style) |
| Request modifies posts to tag `info` | ✗ GET is read-only |
| **Output filtered to published posts only** | ✓ `state:published` |
| Query looks for only specific users | ✗ `/users/posts` is the resource; no user ID filter |
| **Query searches entries containing `sometext`** | ✓ `q=sometext` |

**Pick:** Filtered to published · search text `sometext`.

---

## 31. Load-pattern “missing information” errors

**Question:** *API randomly errors that required information is unavailable, but errors follow a pattern with server load. Likely causes?*

| Option | ✓/✗ |
|--------|-----|
| Errant request parameter | ✗ Usually fails consistently, not load-dependent |
| User security rejection | ✗ Usually consistent |
| **User session timing out too quickly** | ✓ Slow responses under load → timeout |
| **External data source overwhelmed by call volume** | ✓ Classic load failure |
| **Processing async data before call completes** | ✓ Race condition worsens under load |

**Pick:** Session timeout · external source overload · async timing race.

---

## 32. Breaking changes requiring version bump

**Question:** *Which represent breaking changes requiring an API version update?*

| Option | ✓/✗ |
|--------|-----|
| Adding new response parameters | ✗ Non-breaking if additive/optional |
| Increasing data quality | ✗ Non-breaking if same schema |
| Adding a new endpoint | ✗ Additive |
| **Changing response data format for existing calls** | ✓ **Breaking** |
| New server capabilities | ✗ Non-breaking if new endpoints/options |

**Pick:** Changing existing response format only.

---

## 33. Containers vs VMs

**Question:** *Which correctly compares containers and VMs for microservices?*

| Option | ✓/✗ |
|--------|-----|
| Containers use multiple OSes; VMs use one | ✗ **Backwards** — containers share one host kernel |
| Containers limited performance; VMs native performance | ✗ Containers are lighter; less overhead |
| **Containers start faster; VMs offer better OS-level resource access** | ✓ **Only correct comparison** |
| Containers standard tools; VMs limited custom tools | ✗ Both have mature tooling |
| Containers better separation; VMs better security | ✗ **Backwards** — VM isolation is stronger |

**Pick:** Faster container starts vs fuller VM OS access.

---

## 34. Cookie auth → two-factor authentication

**Question:** *Cookie-based auth upgraded to TFA — which techniques can set up 2FA?*

| Option | ✓/✗ |
|--------|-----|
| **Introduce HOBA authentication** | ✓ Stronger origin-bound auth |
| Basic authentication over SSL | ✗ Single factor (password only) |
| **Rely on API tokens** | ✓ Can be second factor after login |
| **Rely on mutual authentication (mTLS)** | ✓ Cert + password = two factors |
| Digest authentication over SSL | ✗ Still single factor |

**Pick:** HOBA · API tokens · mutual auth.

---

## 35. Hardware concerns when splitting monolith → microservices

**Question:** *Hardware/server issues needing special consideration?*

| Option | ✓/✗ |
|--------|-----|
| **Network: each process needs its own communication channel** | ✓ More inter-service traffic |
| Hard drive: each process needs its own partition | ✗ Overstated |
| **Memory: each process needs its own runtime environment** | ✓ Memory multiplied per service |
| **Fans/cooling: increased load produces more heat** | ✓ More processes = more heat |
| CPU: each process needs its own core | ✗ Processes share cores; total CPU demand increases |

**Pick:** Network · memory · cooling/heat.

---

## 36. Resilience when microservices fail under stress

**Question:** *Microservice fails under rare high load. What keeps the app usable?*

| Option | ✓/✗ |
|--------|-----|
| **Circuit breaker — fail fast after N failures** | ✓ |
| Bulkhead — next microservice automatically brought online | ✓ **Concept correct** (exam wording conflates bulkhead with failover; bulkhead = **resource isolation**) |
| Train pattern — decouple cars when disabled | ✗ Not a real pattern |
| Kick start — auto reboot failed service | ✗ Not graceful degradation |
| **Service mesh + sidecar — isolate services** | ✓ Contain blast radius |

**Pick:** Circuit breaker · bulkhead (isolation intent) · service mesh.

---

## 37. Microservices increased costs — how to fix

**Question:** *Moved monolith → microservices to cut costs, but ops overhead and manual deploy errors increased costs. Solutions?*

| Option | ✓/✗ |
|--------|-----|
| **Automate testing and deployment** | ✓ |
| **CI/CD to improve operational flow** | ✓ |
| Allocate more server resources | ✗ Increases cost |
| **Review right mix of monolith vs microservice** | ✓ Don’t over-split |
| Enhance auditing for stakeholders | ✗ Visibility helps but doesn’t cut cost directly |

**Pick:** Automate · CI/CD · right-size the split.

---

## 38. Risks of failure/chaos testing

**Question:** *Issues that may arise during failure testing for risk analysis?*

| Option | ✓/✗ |
|--------|-----|
| **Unexpected event makes components temporarily unavailable** | ✓ That’s the point — can go too far |
| Unexpected failure triggers weaker failover, reducing speed | ✓ Also valid |
| **Incorrect input causes cascade bringing down entire service** | ✓ |
| **Customer data affected; users lose confidence** | ✓ If tested in prod-like env |
| Endless fail/failover loop causes hardware failure | ✓ Extreme but possible under stress |

**Pick 3 (if capped):** Component unavailable · cascade failure · customer impact.

---

## 39. Dynamic configuration management

**Question:** *Requirements for dynamic configuration management?*

| Option | ✓/✗ |
|--------|-----|
| **Specific config file per microservice deployment phase** | ✓ Dev/staging/prod separation |
| Config contains service start info in correct order | ✗ Startup order ≠ dynamic config |
| **Define config in environment-independent manner** | ✓ 12-factor: config in environment |
| Keep config bundled with code | ✗ Opposite of dynamic external config |
| No change documentation required | ✗ Changes must be audited |

**Pick:** Per-phase config · environment-independent definition.

---

## 40. SOAP request returns HTTP 404

**Question:** *HTTP 404 after a SOAP request — what can fix it?*

| Option | ✓/✗ |
|--------|-----|
| Look for data length errors | ✗ Usually 400/413/SOAP fault |
| **WSDL port/endpoint URL is correct** | ✓ Wrong URL = 404 |
| **Operation name spelled and capitalized correctly** | ✓ |
| **SOAPAction header is correct** | ✓ Wrong SOAPAction → 404 on some servers |
| Check numeric input range | ✗ Validation fault, not 404 |

**Pick:** WSDL port · operation name · SOAPAction.

---

## 41. Performance test returns indefinite wait

**Question:** *What causes a web API performance test to hang indefinitely?*

| Option | ✓/✗ |
|--------|-----|
| **API misconfiguration** (timeouts off, wrong endpoint) | ✓ |
| Caches | ✗ Usually speeds things up |
| Hosting services | ✓ Possible but less specific |
| **Message queues** backing up | ✓ Consumer blocked → API waits |
| **Database access** slow/deadlocked/pool exhausted | ✓ Most common |

**Pick 3:** Misconfiguration · message queues · database access.

---

## 42. API test types

**Question:** *Test types used to test APIs?*

| Type | ✓/✗ |
|------|-----|
| **Interactive** (Postman/manual) | ✓ |
| **Penetration** (security) | ✓ |
| **Functional** | ✓ |
| **Load** (performance) | ✓ |
| Consequential | ✗ Not a standard test category |

**Pick:** Interactive · penetration · functional · load.

---

## 43. Testing third-party API when direct access unavailable

**Question:** *Performance testing against a third-party API when direct access isn’t feasible — what works?*

| Option | ✓/✗ |
|--------|-----|
| **Hosted API test console** (vendor sandbox) | ✓ |
| Third-party testing tool alone | ✗ Still needs an endpoint |
| **Mocking tool** | ✓ Substitute behavior |
| **Faking** (working substitute) | ✓ Better for perf realism |
| **Stubbing** (canned responses) | ✓ |

**Pick:** Hosted console · mocking · faking · stubbing.

---

## 44. XML validity

**Question A — invalid XML:**

```xml
<Items>
  <Item>
    <ID>22</ID>
    <Qty>1</Qty>
  </ Item>      <!-- space before Item = INVALID -->
</ Items>       <!-- space before Items = INVALID -->
```

**Answer:** Elements **not properly nested** — closing tags must exactly match opening tags (`</Item>`, not `</ Item>`).

**Question B — well-formed but incomplete:**

```xml
<Items>
  <!--Generated Automatically-->
  <Item>
    <ID>22</ID>
    <Qty>1</Qty>
  </Item>
</Items>
```

**Answer:** **XML declaration is missing** — add:

```xml
<?xml version="1.0" encoding="UTF-8"?>
```

Element text (`22`, `1`) does **not** need quotes — only **attributes** do.

---

## 45. TLS properties for public APIs

**Question:** *Correct statements about TLS securing public API communications?*

| Option | ✓/✗ |
|--------|-----|
| **Each message includes integrity check (MAC/AEAD)** | ✓ |
| Use of advanced certificate types | ✗ Vague; not a core TLS property |
| **Unique session keys negotiated at handshake** | ✓ ECDHE/DHE forward secrecy |
| **Server verifies message content for tampering** | ✓ (Both sides verify, not server only) |
| Connection private because of server-side encryption only | ✗ TLS encrypts **both directions** |

**Pick 3:** MAC integrity · per-session keys · tamper detection.

---

## 46. Distributed tracing — signal trace start to backend

**Question:** *When using distributed tracing, which techniques signal the start of a trace to a backend service?*

| Option | ✓/✗ |
|--------|-----|
| **Modify attribute in application layer logic** | ✓ Create/start span in app code |
| Create separate log on server with trace data | ✗ Export/logging, not propagation |
| Send separate message to backend | ✗ Context rides on the **same** request |
| **Attach header to RPC/HTTP call** | ✓ `traceparent`, B3 headers |
| **Add metadata field to request** | ✓ gRPC metadata / message fields |

**Pick:** App span creation · headers · request metadata.

**Flow:** Edge service creates trace/span → injects trace ID into outbound headers → backend continues the trace.

---

## Quick reference tables

### HTTP status families

| Range | Meaning |
|-------|---------|
| 2xx | Success |
| 3xx | Redirect — **not** errors |
| 4xx | Client fault |
| 5xx | Server fault |

### Resilience patterns

| Pattern | What it does |
|---------|--------------|
| **Circuit breaker** | Stop calling failing dependency; fail fast |
| **Bulkhead** | Isolate resource pools (threads, connections) |
| **Sidecar** | Helper proxy beside each service instance |
| **Service mesh** | Sidecars + control plane for traffic/security/telemetry |
| **Pub/Sub** | Publisher emits events; subscribers listen (no polling) |
| **Contract test** | Consumer/provider agree on API shape |
| **Saga** | Multi-step distributed transaction with compensations |

### Annual downtime cheat sheet

| Uptime | Downtime/year |
|--------|---------------|
| 99.9% | ~525 min |
| 99.99% | ~52 min |
| 99.999% | ~5 min |

---

## Interview one-liners

- “Auth goes **out** on `Authorization`; challenges come **back** on `WWW-Authenticate`.”
- “REST trusts **TLS on the wire**; SOAP adds **WS-Security on the message**.”
- “Shared DB → **distributed monolith**. Prefer database-per-service or strict ownership.”
- “Public API errors: **HTTP status + stable error code + correlation ID**; details in logs.”
- “Breaking change = anything that breaks existing clients — usually **response shape**, not new optional fields.”
- “Contract tests protect **independent deployability**; integration tests protect **wiring**.”

---

*Good luck — you’ve seen the traps once already.*
