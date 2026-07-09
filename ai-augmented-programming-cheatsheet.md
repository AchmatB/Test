# AI Augmented Programming — Interview Cheatsheet

A plain-language guide to the key ideas from our session. Each section gives you the situation in a sentence, then what to actually remember.

---

## The Big Ideas (Read These First)

**Coverage is not correctness.** Just because a line ran during a test doesn't mean anyone checked it was doing the right thing. AI-generated tests are especially good at hitting code paths with weak or wrong assertions.

**AI fills in the blanks from patterns, not from your system.** If you don't specify input formats, operational requirements, audience, or business rules, the model will guess — and the guess will sound confident.

**Treat AI output as a draft, not a decision.** Whether it's code, architecture, docs, or a diagnosis — you still need human review, especially in regulated, financial, or safety-critical contexts.

**More AI output ≠ more productivity.** Extra lines of code can mean boilerplate, rework, and shallow reviews. Watch for reviewers who skim AI code because it "looks fine."

**Match the control to the risk.** Lightweight review for low-risk code; expert, legal, and fairness review when AI touches eligibility, payments, or patient data.

---

## Testing & Coverage

### Bug found in "covered" code after 85% line coverage
The tests might be stale — code changed after they were generated and nobody re-ran them. AI coverage numbers can also be inflated estimates. And even when a line truly ran, the test may never have checked the right expected result.

### 84% branch coverage but a bug from two inputs never combined
Branch coverage only tells you paths ran separately. Two conditions can each pass on their own while no test ever exercises them together. That's the gap.

### 90% branch coverage — is the AI test suite enough to ship?
Not on its own. You still need to check edge cases (empty cart, expired codes, payment failures) that metrics won't show. High branch coverage doesn't prove each assertion is checking the right thing.

### AI test suite with no specs written — certify for a compliance audit?
No. Decline until every assertion is traced to a documented requirement. Passing tests without specs might be asserting the wrong values — an auditor can't validate what you can't trace.

### Insurance validation after two AI-related incidents (null check missing, hardcoded rate)
Use static analysis to flag hardcoded numbers in business logic. Have reviewers deliberately test null, empty, and boundary inputs on AI code. And require traceability — every acceptance criterion should map to an implementation.

---

## Prompts & Output Quality

### "Help me with the database thing" → useless SQL overview
The prompt never said which database, what symptoms you're seeing, what tables matter, or what output you need. Without that, the model can't narrow scope.

### Kubernetes deploy prompt with no ops details → unstable production manifest
The YAML was structurally valid but missing replicas, resource limits, and health checks because the prompt never asked for them. Valid syntax isn't production-ready.

### Low stock function with a single threshold of 10, but categories need different limits
The prompt was underspecified. Refine it with the category thresholds, the data shape, and an example input — then validate before merging. A config file for thresholds is a good idea too.

### External API docs using internal names and skipping auth
Tell the AI the audience is external developers, give public-facing service names, and explicitly require sections on auth, rate limiting, and error handling.

### Inconsistent AI code reviews from a vague system prompt
Replace "You are a code reviewer. Review the code." with a structured spec: review domains, categories (security, performance, maintainability, coverage), required output format, and an example of a good review.

### Team-wide prompt problems: inconsistent quality, missing error handling, too much rework
Build shared, validated prompt templates that encode your standards and error-handling patterns. Maintain a curated library of prompts that actually work on real tasks.

---

## AI-Generated Code Bugs

### Discount function breaks when `discount_pct` is 20 instead of 0.20
The prompt never said whether the percentage should be a whole number or a decimal. The formula is fine — the assumption wasn't.

### API docs say a param is optional; code returns 400 if you omit it
The AI inferred behavior from naming conventions, not from the actual validation logic. Always review generated docs against the code before publishing.

---

## Performance & Debugging

### AI optimizations with no profiling data → zero production improvement
Without profiling, the AI can only spot structurally "bad-looking" code. If that code isn't on the hot path, fixing it won't move latency. Sound changes, no measurable impact.

### AI flags full-table queries and full-queue sorts before profiling
These are predictable structural risks: cost grows with table/backlog size and runs on high-frequency events. You don't need runtime data to see why they're dangerous.

### When AI debugging is much worse than a real debugger
Use a debugger for transient runtime issues — heap state, use-after-free, double-free, object lifecycle bugs that you can't reconstruct from static code alone.

### Loan regression at credit score boundaries; AI suggests off-by-one
Good use of AI: treat it as a hypothesis. Write boundary tests (619, 620, 680, 681), compare against pre-release expected outputs, check if rejections cluster in the 620–680 band, and diff pre/post threshold logic. Don't push a fix straight to prod.

### Checkout latency spike 2:00–2:15 PM — scheduled job or memory leak?
Check telemetry across incident days: steady memory growth points to a leak; a sharp spike at 2 PM that drops back points to a scheduled job. Cross-reference cron and deployment schedules for that window.

---

## Security & Compliance

### Context window risks in AI coding tools
Open IDE files can send secrets to a cloud vendor without you realizing it. Pasted stack traces and logs can leak env vars, hostnames, and partial credentials.

### HIPAA-specific risks for AI-generated code
Training data may be behind on recent guidance — compliance needs to validate patterns. Code can look correct but miss audit logging, RBAC, or encryption. Generated logging can accidentally write PHI to unprotected files.

### Auth code gets senior review; authorization defects go up
The review gate only covers authentication, not downstream authorization. Everyone assumes "security is handled" and scrutinizes authz less than before.

### Medical device docs generated by AI for regulators
The real risk isn't informality — it's submitting a false compliance claim. If AI describes safety behavior wrong and nobody catches it, that's a legal and patient safety problem.

---

## Architecture & Refactoring

### AI recommends 8 microservices; 4 devs, no DevOps, 6-week MVP → failure
The model recommended a scaled architecture without knowing team size, ops maturity, or deadline. The team accepted it without asking if they could actually build and run it.

### AI says event-driven design is great — can that be your validation?
No. It's a useful input, not a substitute for evaluation. The AI didn't know your failure modes, team experience, throughput needs, or operational complexity.

### NumPy vectorization suggested for 200-record batches, stable legacy code, no NumPy experience
Skip it unless the benefit is real. At 200 records, performance gain is negligible. You'd add a dependency and learning cost for code that's already stable. Refactor for clarity without new libraries if that's the goal.

### 8,000-line module; AI wants full 5-way split in one sprint
Too risky. Hidden coupling, weak test coverage, and six years of implicit design knowledge mean you want phased extraction — add tests before each phase, not a big-bang rewrite.

### AI refactoring on a 200K-line Java codebase with 34% coverage
Before AI touches a section, bring that section to a coverage threshold. Validate manually against known behavior. Use feature branches and full test gates. Start with high-coverage modules; defer low-coverage ones until they're safer.

---

## Documentation & Communication

### Technical writer submits raw implementation files for external API docs
Specify external audience, public service names, and required sections (auth, rate limits, errors). Internal variable names and missing auth aren't fixable with "write simpler."

---

## Ethics, Fairness & Team Health

### Juniors stop questioning AI and lose independent reasoning
That's skill erosion from over-reliance. When AI does the thinking and nobody pushes back, judgment atrophies — that's a long-term risk for people and the org.

### Content moderation flags certain regions 3× more often
Don't accept "it's just more violations." Investigate whether the model learned a geographic proxy or the policy is applied unfairly — before you keep deploying.

### Responsible AI framework for government benefits eligibility (300 engineers)
Use risk-tiered review: light touch for infra, mandatory expert + legal review for eligibility logic. Do annual vendor assessments for IP and data terms. Require fairness testing with underrepresented groups and check for disproportionate denial rates.

### AI design program: 3 teams succeed, 5 struggle
Winners generate alternatives and score them against requirements. Losers take the top suggestion and run. Fix: make the evaluation workflow mandatory — alternatives, scoring, written rationale.

---

## Operations & SRE

### 847 alerts, 31 real — engineers ignore everything by day 5
Tune baseline learning and per-metric sensitivity from the false-positive analysis. Suppress noisy, low-signal metrics. Keep alerting on what actually caught incidents.

### Fintech incident response: faster detection, human oversight required
Use AI anomaly detection on key payment metrics, but route alerts to engineers with context — no auto-remediation without a human. Allow only pre-approved reversible actions (cache clear, pool refresh) autonomously; require approval for rollbacks, scaling, and anything touching transactions. Give on-call an AI-built context panel (correlated events, service graph, recent deploys, similar past incidents).

---

## Deployment & Tooling Choices

### On-prem vs cloud AI tools — real tradeoffs
**Cloud:** always-updated models, no infra to manage — but you accept vendor data handling and retention terms (can conflict with compliance).

**On-prem:** code stays in your infrastructure (less IP exposure) — but you own model updates, hardware, and scaling.

### AI onboarding: 2-hour video vs 4-week embedded program
The embedded program wins. Developers learn to accept or reject suggestions in real sprint work. Peer review and tracking what each person accepts/rejects catches bad habits early. Video alone doesn't build judgment.

---

## Peer Review & Productivity Metrics

### AI code reviewed in 4 minutes vs 11 for manual; 3× more defects
Reviewers anchor on fluent AI output — they skim for style and miss logic gaps. Or they treat AI review as a formality while holding manual code to a higher bar. Both are training and process problems.

### 28% more lines of code = 28% more productivity?
Not necessarily. AI can inflate LOC with boilerplate, redundant logic, and code that needed heavy editing afterward. Output metrics aren't outcome metrics.

---

## Quick "Wrong Answer" Radar

If you see these in the options, be skeptical:

| If the option says… | Why it's usually wrong |
|---|---|
| "80% coverage = release ready" | No universal threshold; coverage ≠ correctness |
| "Raise coverage to 95%" | Won't force untested input combinations |
| "AI is inherently unsuitable for X" | Too absolute — usually a process/context problem |
| "Apply the AI fix to prod immediately" | Never without verification |
| "Ban cloud AI / require on-prem only" | Ignores nuanced tradeoffs |
| "Microservices for everything" | Ignores team size, maturity, timeline |
| "Tool name/version = compliance evidence" | Provenance isn't correctness |
| "Ethical impact statement on every PR" | Unsustainable — tier by risk instead |
| "Autonomous rollback or partner paging" | Breaks human oversight in regulated fintech |

---

*Good luck with your interview — you've got this.*
