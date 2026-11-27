---
title: AI Governance Project Compendium
organization: Digital Realty
date: 2026-10-15
source: Slide images in this folder (Slide1.jpg–Slide84.jpg)
slides: 84
copyright: © 2026 Digital Realty Trust, Inc.
prepared_with: BCG analysis (cited on multiple slides)
status: Text transcription of the slide deck for AI and QA use
---

# AI Governance Project Compendium

Digital Realty. October 15, 2026.

This file is a structured transcription of the 84-slide deck. Visual branding, section-divider slides, and mockup screenshots are omitted. Diagrams are written as flows, lists, and tables. Examples marked **illustrative** on the slides stay illustrative.

The deck’s own table of contents (slide 2) is the structure below. Slide 82 shows a later contents variant that inserts “A. Strategy” and shifts the letters. No Strategy section appears in the body of this export. An appendix is referenced (workshop schedule; deep dive on ideation lenses B and C) and is not in these 84 slides.

## How to read this file

- Headings follow the deck sections. Each content block cites its slide number.
- Form questions, checks, scores, thresholds, owners, and dates are requirements-level detail.
- Dollar figures, weights, and RACI cells are taken from the slide images. Confirm a cell against the source image before using it as an audit record. RACI consulted/informed marks are the easiest to mis-assign in a dense grid; accountable and responsible roles are called out in prose under each RACI slide.
- “Not exhaustive” and “illustrative” labels from the slides are preserved.

## Glossary

| Term | Meaning in this deck |
| --- | --- |
| BU | Business unit |
| BU AI lead | Named owner of the BU’s ideas, ranked backlog, value case, and results |
| CDO | Corporate Data Office — central team that owns the front door, tooling, and guardrails |
| CTO org | Technology organization whose parallel intake paths this process replaces |
| AI CoE | AI center of excellence; runs intake, triage, catalog, certification, and platform engineering |
| AI Council | Decision body for requests that hit a Council trigger. CTO chairs. Members cited on the cadence slide: CTO, VP of AI, CFO, CHRO, GC |
| STEP | Services and Technology Enablement Process. DLR review for new suppliers, technology, integrations, and data classes. Questions appear inside the intake form only when a prior answer triggers them |
| PCT | Project / cost tracking identifier. Seat requests ask for a PCT or project ID. Build cost rolls up to the PCT number |
| Praxo | Existing DLR platform (personas, APIs, control plane, connectors) referenced throughout the agent stack |
| AI Router | Model and tool gateway (quotas, cost metering, policy routing) |
| Request ID | One identifier for a request from intake through retirement |
| Dossier | One-page Council approval package generated from the intake record |
| String of pearls | Ideation technique for chaining related use cases on a technical, process, or role thread |
| Archetype | Priority bucket from the value × feasibility matrix: Quick win, Lighthouse, Moonshot, Long-term consideration, Low-value |

## Contents

1. Governance framework
   - A. Process — Overall (slides 4–6)
   - B. Process — Ideation (slides 8–18)
   - C. Process — Intake (slides 20–36)
   - D. Process — Triage (slides 38–47)
   - E. Process — Build (slides 49–54)
   - F. Process — Value tracking (slides 56–61)
   - G. Process — Governance (slides 63–74)
   - H. Process — Tooling (slides 76–81)
2. Next steps (slides 82–83)

Section-divider slides: 3 (Overall), 7 (Ideation), 19 (Intake), 37 (Triage), 48 (Build), 55 (Value tracking), 62 (Governance), 75 (Tooling), 82 (Next steps). Slide 84 is “Thank you.”

---

# 1. Governance framework

## A. Process — Overall

### Slide 4 — BU ownership with CDO enablement

Title: In the updated AI intake process, BUs will have a greater degree of ownership with more robust enablement from CDO.

| Stage | BU AI leads — own the ideas, value case, and results | CDO — owns the front door, tooling, and guardrails |
| --- | --- | --- |
| Ideation | Runs regular ideation sessions. Keeps one ranked BU backlog. | Flags overlap and reuse across BUs. Offers office hours and support. |
| Intake | Shapes the use case and submits it in the portal. BU AI lead approves or sends it central. | Runs the single front door for all requests. Routes requests through reviews. |
| Triage | Fills any gaps sent back. Pitches its top asks to AI Council. | Checks, scores, and ranks each request using the evaluation framework. Prepares a one-page dossier for Council. |
| Build | Builds with approved tools and kits (if self-serve). Registers its agents with CDO. | Maintains the tool catalog and build kits. Certifies agents before go-live. |
| Value tracking | Owns and updates value after launch. Flags misses early. | Provides the spend and usage dashboard. Reports on results to Council. |

### Slide 5 — Future-state process

Title: Every AI request follows one path from BU ideation to measured value, with a named owner at each step.

One request ID is tracked from intake through retirement.

Legend on the slide: AI-assisted steps vs human-led steps. The legend is visual only; this transcription does not assign a color to each cell.

#### 2. Ideation

| | 2.1 Opportunity identification | 2.2 Shaping and BU approval |
| --- | --- | --- |
| Detail | BU runs ideation on a regular cadence and keeps a single ranked backlog. AI CoE flags overlap and reuse across BUs. | Problem, value case, and KPIs are defined. BU AI lead approves BU-level requests or promotes them to central, using the approval framework. |
| Primary owner | BU AI lead | BU AI lead |
| Key contributors | BU leader, team leads, AI CoE | BU AI engineer, team lead |
| Enabling tools and artifacts | BU backlog | Approval framework; office hours |

#### 3. Intake

| | 3.1 Guided submission | 3.2 Request tracking |
| --- | --- | --- |
| Detail | Single front door in the portal, one request ID. Form branches by request type. Value fields (baseline, target, KPIs) are mandatory. | Requester and BU see status at every step. Gaps are sent back to the BU to fill before scoring. |
| Primary owner | BU AI lead | Intake owner |
| Key contributors | Requester, BU AI analyst | BU AI analyst |
| Enabling tools and artifacts | Intake portal; intake agent | Request tracker |

#### 4. Triage

| | 4.1 Checks | 4.2 Scoring and prioritization | 4.3 STEP review (when triggered) | 4.4 Decision routing | 4.5 AI Council decision (when triggered) |
| --- | --- | --- | --- | --- | --- |
| Detail | Duplicate and reuse, routing, STEP trigger, data, and architecture checks. Existing solutions are redirected to the catalog. | Scored on value and feasibility (8 criteria, 0–4) and plotted to an archetype. Placed in the central backlog. | Runs only for a new vendor, data class, or integration. Only the triggered review teams take part, in parallel. | Highest approval threshold sets the route. Below Council level, the BU approves. Council requests get a dossier. | Council selects, sequences, and declines, and allocates shared funding and capacity. BU AI leads present their top asks. |
| Primary owner | Triage lead | Triage lead | STEP coordinator | Triage lead | AI Council (CTO chair) |
| Key contributors | Data steward, enterprise architecture | BU AI lead, CDO team | Procurement, legal, privacy, security | Council and portfolio PM, BU AI lead | VP of AI, AI CoE lead, BU leaders, Finance |
| Enabling tools and artifacts | Triage agent + catalog | Central backlog | STEP in the portal | Use case dossier | Use case dossiers |

#### 5. Build

| | 5.1 Build path | 5.2 Build, certify, and launch |
| --- | --- | --- |
| Detail | Enters its build path (self-service, BU pod, or central) with an owner, funding, and resourcing. Completing training unlocks more capable tools. | Built and tested in short cycles. Every agent is registered and certified by the AI CoE before go-live. |
| Primary owner | Delivery lead / BU AI lead | BU pod or central builder |
| Key contributors | BU AI engineers, AI CoE | Certification specialist, product owner |
| Enabling tools and artifacts | Catalog, build kits, AI Router, upskilling hub | Agent registry, eval sets, tokenomics |

#### 6. Value tracking

| | 6.1 Value tracking | 6.2 Continue, fix, scale, or retire |
| --- | --- | --- |
| Detail | Owners and KPIs are set at intake. Value tracking for personal, BU-built, and central tools. Build and token cost tracked per use case. | Checkpoints at 30, 90, and 180 days and 12 months. Central solutions report to the AI Council quarterly. |
| Primary owner | BU AI lead / product owner | BU AI lead / AI Council |
| Key contributors | Finance, FinOps and value | Product owner, Finance, AI CoE |
| Enabling tools and artifacts | Value and cost dashboard | Quarterly one-pager |

### Slide 6 — What changes vs the previous intake process

Not exhaustive.

| # | Stage | Previous intake process | Improved process delivered by this project |
| --- | --- | --- | --- |
| 1 | Ideate | No consistent approach across BUs for use case development | BU AI lead (named in this project) runs structured recurring ideation workshops |
| 2 | Intake | 4+ entry paths across Praxo, STEP, others | One portal, one request ID |
| 3 | Intake | All use cases submitted directly to the CDO team | BU AI lead collects ideas into the BU backlog first and uses the approval framework to decide what to route to CDO |
| 4 | Intake | BU sponsorship lined up late, after CDO triages and scopes the use case | BU AI lead approves use cases as BU priorities, prior to CDO submission |
| 5 | Intake | Value fields are optional | Value fields are mandatory. Additional KPI data is collected up front: metrics, baselines, targets |
| 6 | Triage | AI requests are under-developed; many cycles spent by CDO backfilling details | BU AI leads refine ideas before submitting to CDO. The intake form collects an additional problem statement and feasibility details |
| 7 | Triage | No prioritization framework | Value × feasibility scoring model with a prioritization matrix |
| 8 | Triage | Limited guidance on what must be presented to AI Council | Clear criteria for triggering AI Council review, with templates for presenting use cases |
| 9 | Build | No established process for promoting BU-built agents to production | Defined process: CDO certifies the agent and verifies quality and safety standards |

---

## B. Process — Ideation

### Slide 8 — Three activities every BU must run

Banner: As a BU lead, you drive top-down strategy while channeling bottom-up ideation.

1. **Establish a top-down strategy.** BU leadership sets an AI vision that is understood and disseminated in the BU.
2. **Lead BU ideation workshops.** BU leadership hosts discovery workshops to generate use case ideas.
3. **Track new ideas and manage the backlog.** The BU adds ideas to the backlog and keeps a prioritized view.

Callout: When this works, it produces higher-quality requests that move faster through intake and approvals.

Embedded thumbnails point at later slides: AI strategy elements, string of pearls, discovery lenses, and backlog management.

### Slide 9 — Ideation workshop

BU lead prepares and facilitates ideation workshops quarterly.

| Topic | Guidance |
| --- | --- |
| Participants and stakeholders | Identify SMEs across the full breadth of processes in scope. Mandatory attendance: BU champions, BU SMEs, BU engineers and data owners, requesters, and CDO if necessary. |
| Logistics and scheduling | Block 2 hours. Schedule follow-ups within the next week. In person or Zoom, set up for breakouts and brainstorming. Footnote: a sample workshop schedule is in the appendix (not in this export). |
| Content and facilitation readiness | Choose the ideation source (next slide: process documentation, pain-point interviews, capability mapping, or system landscape). Gather the matching artifacts. |
| Alignment and support | Brief participants in advance. Ask for facilitation or content support early if needed. |
| Session output | Capture finalized ideas in the BU backlog after the workshop. Assign owners to pursue the inputs required to build out use cases. Align on the next workshop (quarterly or bi-quarterly). |

Facilitator note: The workshop succeeds when participants think in pain points, not solutions. Focusing on a solution too early misses the full problem scope.

### Slide 10 — Sample ~2 hour agenda

Framed around pain-point identification.

Participants, required: BU AI champion, BU sponsors, BU engineers or AI-savvy employees. Optional: CDO.

Format: 2-hour workshop with breakout groups.

| # | Activity | Duration (min) |
| --- | --- | --- |
| 1 | Opening — welcome, goals, boundaries | 5 |
| 2 | Potential and pain-point identification | 45 |
| 2a | Introduction to discovery logic and the ideation template | 5 |
| 2b | Group work: identify and cluster potentials and pain points | 30 |
| 2c | Gallery walk: each group presents top pain points | 10 |
| 3 | Use case ideation | 40 |
| 3a | Group work: develop use cases on the structured template | 30 |
| 3b | Group presentations to the plenary | 10 |
| 4 | Identification of strings of pearls | 60 |
| 4a | Map use cases on the end-to-end process flow | 20 |
| 4b | Find connections across tech, process, and org lenses | 20 |
| 4c | Validate clusters, and name strings of pearls | 20 |
| 5 | Closing | 10 |
| 5a | Template completion guidance and submission deadline | 5 |
| 5b | Next steps: KPI thinking, longlist consolidation, next workshop | 5 |

Durations on the slide sum above 120 minutes (the string-of-pearls block alone is 60). Treat the agenda as the slide’s template, not a reconciled timetable.

### Slide 11 — Eight lenses for use case ideation

Discussion prompt: Do any of your BUs actively employ any of these strategies?

Footnote: see appendix for a deep dive on B (process mapping) and C (capability mapping). Appendix is not in this export.

Columns: Scalability (repeatable across BU ideas), Speed (how fast it runs and produces output), Actionability (how close the output is to a submittable case). Ratings: High / Medium / Low.

| Lens | What it is | Scalability | Speed | Actionability |
| --- | --- | --- | --- | --- |
| A. Outside-in benchmarks | Best-practice AI applications and ambitions at other AI leaders | Medium | High | Medium |
| B. Process mapping | Friction in existing processes that AI could improve | High | Medium | High |
| C. Capability mapping | AI potential alongside a capability model | High | High | High |
| D. Workforce and roles | AI productivity potential across roles, capacities, bottlenecks, and functions | Medium | Medium | Medium |
| E. System landscape | Systems and interfaces: manual work, system breaks, agent automation | High | Medium | Low |
| F. Pain points | Expert assessment of current pain, possibly scaled through AI-enabled interviews | Medium | Low | Medium |
| G. Existing initiatives across the organization | Ongoing AI initiatives: reuse potential and duplication | High | Medium | High |
| H. Suggestion box for ad-hoc requests | BU-level intake form for ideas outside a workshop | Medium | High | High |

### Slide 12 — Measuring impact

Use cases from ideation must tie back to a core measure of value for the BU.

| | Lever | Examples | EBITDA link |
| --- | --- | --- | --- |
| A | Topline acceleration | Increase deal conversion across the sales pipeline. Unlock new revenue streams at scale. Enhance customer engagement. | Margin uplift and new revenue streams |
| B | Internal productivity | Automate routine admin. Streamline workflows end to end. Optimize decision-making across teams. | FTE / direct cost savings |
| C | Spend optimization | Optimize energy consumption or cooling. Predictive tools that prevent maintenance spend. | Reduced external spend |
| D | Customer / employee satisfaction | Personalized experiences. Speed, quality, and responsiveness. Transparency and trust through performance reporting. | No direct EBITDA impact; can improve topline indirectly |
| E | Speed / time to market | Faster data center design and construction. Shorter lead time for capacity reservation. Faster response to customer and market demand. | No direct EBITDA impact; can improve productivity indirectly |

### Slide 13 — String of pearls

Test whether related ideas should be chained. Three threads:

**Technical thread.** Use cases belong together when they share a data source, system, or model; one built AI solution can serve multiple process steps; the technical foundation holds different cases together.

- Which use cases read from the same data source or write to the same system?
- Where could one AI model, once trained, serve multiple steps?

**Process thread.** Use cases belong together when the output of one is the direct input of the next; resolving one pain point creates the conditions for the next; the process flow is the thread.

- Does resolving this pain point create the conditions for resolving the next one?
- Which use cases would deliver more value together than separately?

**Role thread.** Use cases belong together when they require the same team or role to change how they work; rolling them out separately would ask that team to change their day-to-day workflow more than once; the organizational change is the thread.

- Which use cases require the same team to change their way of working?
- Where are two use cases solving different symptoms of the same root problem for the same person?

These threads also identify collaboration across BUs and enterprise-wide initiatives.

### Slide 14 — Twelve tips for AI use case development

Discussion prompt: For those who have run ideation workshops — what worked, and what advice do you have?

1. **Let outcomes guide how you rethink work.** Clarity on outcomes informs how work gets done.
2. **Start with value.** High pain points, business impact, and value potential.
3. **Zoom out while you zoom in.** Process mapping needs bottom-up depth, and a top-down pass in parallel to inspire, steer, and avoid getting stuck.
4. **Promote employee engagement.** Quality and engagement levers unlock impact.
5. **Build for what’s seen in the field, with centralized steering.** Solve real user problems. Ground redesign in the needs of the people who do the work.
6. **Reimagine, don’t just optimize, with personas at the heart.** Challenge legacy mindsets, starting from outcomes.
7. **Look beyond AI.** AI is not always the automatic answer. Explore other levers: simplify, share.
8. **Process reinvention = role and skills reinvention.** Define roles, responsibilities, and skills early.
9. **Test and deliver real value as you design.** Run a set of no-regret moves that inform the future state.
10. **Adoption and upskilling start in design.** Involve people early. Persona-based learning embeds new ways of working, build skills, and willingness to adopt.
11. **Redesign doesn’t stop at process.** Include org and operating model. Build springboards for organization, governance, and operating model.
12. **Measure beyond cost savings.** Experimentation protocols, leading and lagging indicators, value created and disrupted, and control risks.

### Slide 15 — Manage the backlog

One tracker, visible to relevant stakeholders. Implementation varies with BU capability. Non-exhaustive. All three approaches are owned by the BU lead. Ordered by implementation effort.

| Approach | Effort | How it works |
| --- | --- | --- |
| Running list | Easy | Manually fill an Excel tracker from ideation templates or ad-hoc ideas. Re-order by hand as priorities shift. No scoring. |
| Dynamic collection (form + spreadsheet) | Middle. Marked “Deep dive” on the next slide. | An intake form extracts criteria into a dynamic list. The list sorts by the impact provided in the form. |
| Robust automation (Smartsheet, Monday.com, or similar) | Advanced | Automated intake collects information and artifacts. A custom BU dashboard tracks requests. Sorts by impact criteria the BU provides. |

### Slide 16 — Dynamic list and five checks

Use cases enter the backlog only if they meet a minimum information threshold and can pass the intake checklist. The Excel template is provided after the workshop. A template or a dynamic form can auto-fill the ideation backlog.

Beyond required fields, an idea must clear five checks:

1. Is this idea directly related to our AI vision?
2. Are there ways to track and quantify the value created by this use case?
3. Does this conflict with any no-fly zones (for example data privacy constraints)?
4. Is the required data available?
5. Is this duplicative against other ideas already in the backlog?

The slide shows an example spreadsheet with columns in the spirit of: ID, date, use case, problem statement, target outcome, impact, risks, status, sponsor, and a potential-for-centralization flag. Exact column headers are small on the image; use the template on slides 17–18 as the field list.

### Slide 17 — Use case template for BU backlog meetings

Four blocks.

**1. Problem description.** What is the core problem this use case solves, and why does it matter today?

**2. Target description**

- What is the target state for the AI solution?
- What is the user journey? How do they interact with the solution?
- What is the underlying AI capability?

**3. Impact assessment**

- How does this solution impact topline, external spend, or profitability?
- Is this initiative directly related to our BU’s AI vision?
- Speed and time efficiency
- Effort and cost savings
- Customer impact and business value
- Scalability potential

**4. Risk and challenges**

- Is the required data available, accessible, and of sufficient quality?
- Are there known integration dependencies that could block or delay implementation?
- Are there data privacy, compliance, or regulatory constraints?
- Is there a risk that this duplicates an existing solution or ongoing initiative?

### Slide 18 — Template example: HR GenAI employee chatbot

Example to fill during workshops, or to assign a BU to complete beforehand.

**Problem.** HR People Services runs a 36,000 ticket/year caseload for benefits, policy, and payroll. Most of it is routine and repetitive. The case-and-queue model consumes People Services capacity, slows response times, and pulls product owners into ticket triage instead of higher-value HR work.

**Target state.** A GenAI employee self-service chatbot, backed by a centralized, already-cleaned ServiceNow policy repository, paired with WalkMe’s guided-action library for transactional steps.

**User journey.** The employee asks the chatbot a benefits or policy question. Informational questions are answered from the policy repository. Transactional requests (for example reporting sick leave) are not executed by the chatbot. It recognizes the existing WalkMe guided workflow and hands the employee off, keeping sensitive actions inside the system of record.

**Underlying AI capability.** A retrieval-augmented knowledge agent trained on the centralized ServiceNow policy repository, with skill-based logic to decide when to answer directly versus when to trigger an existing WalkMe guided action.

**Impact**

- Directly enables HR employees to redirect time to people-facing tasks. Aligns with the BU AI vision.
- Speed: about 30 minutes of labor recovered per deflected case.
- Effort: target to reduce HR ticket volume from 36,000/year to 26,000/year (about 20%) within roughly 12 months of program start.
- Customer and business value: frees People Services capacity currently consumed by triage across compensation, benefits, and payroll case types.
- Scalability: applicable across all regions.

**Risk**

- Data: yes, HR has already centralized and scrubbed policy content into one repository.
- Integration: yes, relies on WalkMe and possibly Oracle (needs approval).
- Privacy: data is internal to the company, so no regulatory constraints (as stated on the slide).
- Duplication: coordination across BUs is needed. Potential overlap with other BUs that field tickets and inquiries.

---

## C. Process — Intake

### Slide 20 — Tiered intake

Previous approach: centralized AI request aggregation. All opportunities come through a single intake point, regardless of requester level or type of AI initiative. Flow shown: functions (Accounting, FP&A, Fin ops, Paralegal, Contract mgmt, Compliance, Engineer, Architect, Talent acq, HR ops, and others) go straight to central intake, then prioritization.

- Plus: simple, one enterprise intake point.
- Minus: all levels can submit without sign-off, which pollutes the backlog with individual and one-off use cases.
- Minus: leads cannot prioritize against BU strategy or control their own backlog.

Establishing now: tiered aggregation. BU AI leads own and prioritize their backlog and decide what advances centrally. Each function’s ideas pass a BU prioritization step (shown with a BU AI lead / champion) before central intake, which then prioritizes again.

- BU leads own and prioritize their use case backlog based on BU strategy and value.
- BU teams can execute use cases that fall within BU-level approval thresholds.
- Central intake receives fewer, better-developed requests.

### Slide 21 — Intake today

Title: Opportunity to streamline parallel intake processes across the CTO org.

Technology request types (left column):

- Seat or license on an approved tool
- New AI solution, agent, or automation
- New in-house application (no AI)
- New vendor or 3P tool (AI capable)
- New vendor or 3P tool (no AI)
- Enhancement to existing solution (AI)
- Enhancement to existing solution (no AI)
- Data domain build or enhancements
- Vendor contract renewal

Intake forms in use (illustrative): DigitalONE post-R3 intake form, data request, AI intake form, STEP.

Routing targets: IT, Legal, Procurement / compliance, AI Council, CDO, BU, various backlogs. Auto resolution is drawn as a dashed box that nothing cleanly reaches.

Pain points (red paths on the slide):

1. Requesters submit the wrong intake form.
2. Requesters are routed to more forms to satisfy additional requirements.
3. Requests stagnate in backlogs without prioritization and routing rules.
4. Auto resolution does not exist. No established thresholds for pre-approval.
5. Multiple manual refinement cycles with BUs.
6. AI Council receives partially developed requests, forcing iteration.

### Slide 22 — Intake future state

A single intake pathway across CTO teams for all technology requests.

Banner: Implementation plan under development with CTO stakeholders; to be finalized next week (relative to 15 Oct 2026).

All nine request types enter one **Technology intake portal**, then route to:

1. Single entry point. Less confusion, less duplicate form completion.
2. Defined thresholds auto-route simple requests and low-risk use cases (auto resolution, then IT and CDO as needed).
3. Procurement, legal, and data review are all routed centrally. No separate forms. (Procurement / compliance, Legal, Privacy.)
4. AI Council receives a concise, decision-ready case.
5. Reporting is one source of truth on AI investments.

Also routed: BU.

### Slide 23 — One front door, five paths

Users answer only the questions relevant to their request. Completed requests route to the necessary teams.

| # | Path | Includes |
| --- | --- | --- |
| 1 | New AI solution / automation / tool | New AI agent or assistant. Automation of an existing workflow. New AI-enabled internal solution. |
| 2 | Seats, licenses, or access to tools | New seat or license for an approved tool. Access or permission changes. Additional users or capacity. |
| 3 | New tool or vendor solution | New software or technology purchase. New third-party vendor solution. Replacement of an existing tool. |
| 4 | Changes to an existing technology solution | New functionality or features. Changes to an existing application or AI solution. Expansion to new users, teams, or workflows. |
| 5 | Adds, changes, connections to data | New data access or reporting need. Changes to existing data sources or flows. New connections between systems. |

### Slide 24 — Form logic

All five paths are built out. Each path asks what is needed to assess the request. STEP questions are folded into each form and shown only when a prior answer triggers them.

STEP = Services and Technology Enablement Process. DLR’s review for new suppliers, technology, integrations, and data classes. Source: BCG analysis.

| Path | What the form asks |
| --- | --- |
| 1 New AI solution | Problem, expected value, build path and readiness, risks and dependencies, cost |
| 2 Seats and licenses | Which approved tool and access level, what it is for, whether data or controls are affected, cost |
| 3 New tool or vendor | Need and value, options already considered, vendor risk and data handling, cost |
| 4 Change to an existing solution | What is changing, value of the change, scope and effort, new risks or approvals, cost |
| 5 Data connections | What data is needed, which systems are involved, data risk and access, cost |

### Slide 25 — Path 1 form: New AI solution / tool

Header fields: Owner (name, title), BU / function, Sponsors (names, titles), target start / end date.

Request type is selected as “Build a new AI / automation solution.” The other type checkboxes on the mock are: Request a seat or license; Data, reporting, or system connection; Request a vendor or tool; Change an existing solution; Other.

A lock icon marks STEP-triggering questions. A star on the right-hand callouts marks sections that have a deep dive (slides 31–36).

| Section | Questions | What the section is for |
| --- | --- | --- |
| 1 Request type | Determines routing and which questions appear | |
| 2 Problem description | What problem or opportunity are you addressing? How is it handled today? What will the solution help you do differently? Which BU / org priority does this support? Explain if it aligns with the BU vision. | Current state, business need, intended outcome |
| 3 Expected value | Where will value come from (revenue, cost / productivity, risk reduction, experience)? What KPI(s) or metric(s) will measure success? What is the current baseline across the levers impacted? What improvement do you expect, and at what rough scale? | Value levers, baseline, business case |
| 4 Feasibility and build path | What systems or tools are involved? What data is required, and are there known data-quality issues? Is there an existing tool, capability, or solution that could be reused? What is the planned build path (3P vendor, self delivery in BU, centrally)? What resources and personnel are required? How intensely? How long would this take to implement? | Whether required technology and data are in place |
| 5 Risk and dependency | Is sensitive, customer, employee, or regulated data involved? Is a third-party tool / vendor involved, or will data leave DLR? Will AI outputs be externally visible, influence decisions, or take actions? What controls or safeguards will be used to mitigate the identified risks? | Control requirements and external dependencies (STEP) |
| 6 Funding and cost | Has funding been identified? Yes / No / TBD. What is the expected funding source? BU / Central / TBD. What is the expected cost of delivery? Steady-state operation? | Funding readiness and critical delivery dates |
| 7 Supporting documents | Upload all supporting documentation | Business case, process diagram, SOW draft, rules of engagement |

### Slide 26 — Path 2 form: Seats, licenses, or access

Header: Requester (name, title), BU / function, Approver (name, title), target start / end date.

Request type: Request a seat or license. Short form so approved tools can be provisioned quickly. Routes to fulfillment rather than full triage.

| Section | Questions | What the section is for |
| --- | --- | --- |
| 2 Tool and access | Which approved tool (pick list; unlisted tools route to New tool)? What is needed: new seat / access change / more users or capacity? Who needs access (names or team, number of users)? What access level: Standard / Builder / Admin? | Gives the tool administrator what is needed to provision without follow-up |
| 3 Business need | What will the tool be used for? Is it tied to an approved use case or project? Add PCT or project ID. | Links each license to a role or use case so seat demand can be tracked |
| 4 Data and controls | Will users work with confidential, customer, employee, or regulated data? Will the tool connect to other systems or data sources? Yes / No. Will users build or publish agents or apps that others will use? Yes / No. | Any Yes adds a targeted review before access is provisioned |
| 5 Funding and cost | Which cost center pays: Central (baseline usage) / BU cost center? For capacity or credits, what monthly usage do you expect? Has your manager or budget owner approved? Yes / No. When is access needed, and is it time-bound or ongoing? | Who pays, and that the budget owner approved before provisioning |
| 6 Supporting documents | Not required for standard requests | Only for exceptions, such as admin access or large seat counts |

### Slide 27 — Path 3 form: New tool or vendor

Header: Owner, BU / function, Sponsors, target go-live date.

Request type: Request a new vendor or tool. Brings architecture and supply chain in early, alongside value triage.

| Section | Questions | What the section is for |
| --- | --- | --- |
| 2 Business need | What need will the tool address? Describe the need, not the product. How is it handled today, and with which tools? Which BU / org priority does this support? Who will use it (teams, number of users, regions)? | Defines the need before the product so alternatives can be considered |
| 3 Expected value | Where will value come from? Revenue / Cost / Risk / Experience. What improvement do you expect, and which KPI(s) will show it? Will it replace existing tools or contracts? What savings would result? | Value case, including savings from tools or contracts retired |
| 4 Options and fit | Which product is proposed, and what alternatives were considered? Could an existing DLR tool, contract, or approved vendor meet the need? Is there redundancy with DigitalONE or other inflight solutions? Which DLR systems will it connect to? Does it support Entra ID sign-on? Who will own and administer the tool after go-live? BU / IT / CDO. | Checks existing tools, contracts, and DLR standards before a new purchase |
| 5 Vendor risk and data | What DLR data will the vendor access, store, or process, and where? Is sensitive, customer, employee, or regulated data involved? Does the tool include AI features you plan to use? Yes / No / Unsure. Is the vendor new to DLR or already under contract? Can the vendor provide compliance evidence (for example SOC 2, PCI)? | Sets which STEP reviews apply: privacy, security, AI, legal |
| 6 Funding and cost | Has funding been identified, and from where? BU / Central / TBD. What are the one-time and annual costs (licenses, implementation, support)? Where is the vendor decision? Exploring / Quote received / Ready to sign. | Budget, total cost, and how far the vendor decision has gone |
| 7 Supporting documents | Upload all supporting documentation | Vendor quote, product and security documents, draft SOW or contract |

### Slide 28 — Path 4 form: Change to an existing technology solution

Header: Owner, BU / function, Solution owner (name, title), needed-by date.

Request type: Change an existing solution. Routes to the solution owner first. New funding or capacity still goes to triage. Reviews focus only on what is new.

| Section | Questions | What the section is for |
| --- | --- | --- |
| 2 Change description | Which solution is affected, and who owns it today? Type of change: New feature / Change to how it works / Expansion. Why is the change needed, and what happens if it is not made? Which processes, teams, or systems will be affected? | What is changing, who it affects, and why |
| 3 Expected value | What value will the change add beyond the current solution? How is the current solution performing (usage, value vs original case)? Which KPI(s) will show the change worked? | Added value, and whether the current solution is delivering |
| 4 Scope and effort | What changes: Configuration / Code / Integrations / Data / Model or prompts? Does it need new data or integrations? If yes, data questions are added. Could existing functionality or another solution meet the need? Who would deliver the change, and roughly how large is it? S / M / L. | Sizes the change and flags new data, integrations, or delivery needs |
| 5 Risk and approvals | Was it approved through STEP or AI intake? Add reference if known. Does the change add new data types, users, regions, or external access? For AI solutions, does it change the model, data sources, or autonomy level? Does it require a vendor contract change or more licenses? | Reviews only what differs from the approved scope (STEP) |
| 6 Funding and cost | Is the change funded within the solution’s current budget? Yes / No / TBD. What is the expected cost of the change, and will run costs change? When is it needed? Any dependencies (release windows, DigitalONE)? | Budget, run-cost impact, release timing |
| 7 Supporting documents | Upload all supporting documentation | User stories, process diagram, solution owner sign-off, vendor change order |

### Slide 29 — Path 5 form: Adds, changes, connections to data

Header: Owner, BU / function, Sponsors, needed-by date.

Request type: Data, reporting, or system connection. Routes to the CDO data team and the source data owner.

| Section | Questions | What the section is for |
| --- | --- | --- |
| 2 Data need | What decision, report, or process will the data support? How is it handled today (manual extracts, spreadsheets, reports)? What is needed: Access / Report or dataset / Flow change / New connection? Will the data feed an AI solution? Yes / No (add PCT reference if known). | Starts from the business purpose so the simplest data solution can be chosen |
| 3 Expected value | What will improve, and by how much (time saved, accuracy, speed)? Which use cases, reports, or teams depend on this data? | Links the request to decisions, reports, and use cases |
| 4 Data and systems | What are the source systems and datasets, and where should data go? Who owns the source data, and have they agreed to the request? How fresh must the data be? Real-time / Daily / Monthly. Expected volume? Could an existing dataset, report, or connector be reused? Are there known data-quality issues? | Sources, owners, refresh, reusable datasets or connectors |
| 5 Risk and access | Data type: Operational / Financial / Employee / Customer / Regulated. Who should have access, and at what level (roles; read or write)? Will data cross regions or leave DLR (vendor, external cloud, partner)? Does it extend an approved data flow? Add its STEP reference and new fields. | Classification, access rules, and which STEP reviews apply |
| 6 Funding and cost | Has funding been identified, and from where? BU / Central / TBD. What are the build and ongoing costs (integration, storage, platform)? When is it needed? Any dependency on other data work (for example DigitalONE)? | Who funds build and ongoing data costs, and key dependencies |
| 7 Supporting documents | Upload all supporting documentation | Report mock-up, field list, data flow diagram, data owner approval |

### Slide 30 — STEP review block

Existing STEP form collects solution, data, cost, and compliance details that review teams need. Banner: before submitting, procurement approval is received and all required fields are complete.

Header: Requestor (name), Business owner (name), Tech lead / PM (names), go-live date.

| Section | Questions | What the section is for |
| --- | --- | --- |
| 1 Solution overview | What is the service or technology name? What does it do, and what are the business benefits or impact? Which department(s) will use or benefit from it? Which category is it? Where will it be implemented or used (geographic scope)? | Solution, users, regions |
| 2 AI and vendor | Is the solution AI specific or AI centric? Does it include AI features you plan to implement? Is a vendor involved? | Flags CDO AI review and vendor-related reviews |
| 3 Data and integration | Will it integrate with the DLR network or other DLR applications or systems? What data types will be stored, processed, or transmitted? What data sensitivity level(s) are involved? | Architecture, security, data protection, privacy |
| 4 Cost and compliance | What is the annual cost of the service or technology? Has spend been approved by Finance and the business owner? Is SOX compliance in scope? Which Level 1 business process(es) may be affected? | Budget approval; SOX and business-process impact |
| 5 Documents and sign-off | Upload all supporting documentation | Security (architecture, SOC reports), privacy (data flow), legal (agreement, SOW), plus sign-off |

### Slide 31 — Deep dive: Problem description (section 2)

Purpose: potential business impact, so requests can be prioritized consistently.

What the section covers:

- 2.1 Problem or opportunity: what it is, and who it affects.
- 2.2 How it’s handled today: current process, teams, and tools, and where it breaks down.
- 2.3 What changes with the solution: what people will do differently.
- 2.4 BU / enterprise priority: which priority it supports, and how it fits the BU vision.

How to prepare:

- Map the current process with the people who do the work. Gather documents or visualizations.
- Describe the change in terms of what users will do differently, before the technology.
- Link to priorities: BU AI strategy and ideation outputs.

Illustrative example — AI-enabled GTM platform (data, automation, seller workflows):

- Problem: capacity is not always sold to its highest-value use, and sellers spend much of their time on work that does not generate revenue.
- Today: mostly by hand. Records are entered and copied manually across several CRM instances, and are often stale or duplicated. Capacity and pricing exceptions pass back and forth.
- With the solution: sellers work from one app with a single data model. Research, data entry, status chasing, and reporting are automated. Each deal is matched to the best-fit capacity.
- Priority: growing revenue on supply-constrained capacity, operating efficiency and margin, and consolidating the technology estate.

### Slide 32 — Deep dive: Expected value (section 3)

What the section covers:

- 3.1 Value levers: topline acceleration, internal productivity, spend optimization, customer/employee satisfaction, speed/time to market.
- 3.2 Metrics/KPIs tied to quantitative outcomes.
- 3.3 Baseline: current performance and scale.
- 3.4 Expected impact: improvement scale and key assumptions.

How to prepare:

- Use an approved BU or Finance business-case template.
- Work with SMEs and BU technical / data resources to validate assumptions and identify data needed.
- Callout: BU-level technical talent is crucial to develop viable use cases and enable self-delivery.
- Finance and CDO can support where BU resources are lacking.

Illustrative GTM value case (placeholders are on the slide as XX / $XXM):

- Value from: revenue (better net effective rate, higher capacity utilization, shorter deal cycles) and cost/productivity (seller and ops time released, lower outsourced cost, CRM consolidation).
- Baseline: $XXBn ABR. New-order sales cycle of XX days. XXX GTM positions. $XXM in outsourced GTM spend and $XXM in CRM and software spend each year.
- Expected impact: $XXM gross and $XXM net over 2026–30, with payback in 2028. Run rate $XX–XXM a year by 2030.
- KPIs: net effective rate (bps), capacity utilization (kW leased), new-order cycle time (days), FTE time released by role, software/CRM spend.

### Slide 33 — Deep dive: Feasibility and build path (section 4)

Assesses whether the use case is technically viable and has a credible path to delivery.

What the section covers:

- 4.1 Systems and tools involved, including integrations.
- 4.2 Data readiness and known data-quality issues.
- 4.3 Reuse: existing tools, capabilities, or solutions.
- 4.4 Build path: third-party, BU delivery, or central, and expected ownership after delivery.

How to prepare:

- BU resources assess the data environment, technical constraints, and viable technology options, including Copilot Studio.
- Same callout: BU-level technical talent is crucial for viable use cases and self-delivery.
- Cross-check with CDO for shared data sources, existing solutions, and similar efforts across BUs.
- Outline the expected build path with input from technical teams.

Illustrative GTM feasibility:

- Systems: a new CRM instance, legacy CRM instances, the bookings system, ERP/billing, data enrichment tools, cloud AI services.
- Data: accounts, opportunities, bookings, supply/capacity, and pricing. Known issues: accounts duplicated across CRM instances; account hierarchies inconsistent.
- Reuse: yes. Existing AI outbound-sales POCs (demand generation tool) and established architectures being extended.
- Build path: delivered centrally by GTM Strategy & Ops, with a 3P CRM vendor and a systems integrator.

### Slide 34 — Deep dive: Risk and dependencies (section 5)

What the section covers:

- 5.1 Data sensitivity: sensitive, customer, employee, or regulated data.
- 5.2 Third-party exposure: third-party tool or vendor, or data leaving DLR.
- 5.3 AI impact: outputs externally visible, influence decisions, or take actions.
- 5.4 Controls and safeguards.

How to prepare:

- Validate sensitivity, integrations, external tools/vendors, and likely controls with BU technical resources and CDO.
- Follow approved paths: reference architectures, approved platforms, and recommended delivery patterns before committing to a build approach.
- Callout: CDO can guide teams to approved platforms, reference architectures, and established delivery patterns.

Illustrative GTM risk:

- Sensitive data: yes. Customer data, commercial and pricing terms, and employee data.
- Third party / data leaving DLR: yes. CRM vendor, data enrichment provider, and cloud AI services.
- AI outputs: they influence decisions (prioritization, pricing, next-best action) and, in later phases, take actions (agents, email intake). Anything customer-facing goes through a seller for review.
- Safeguards: role-based access and security in the data model. AI actions run within set decision rules, with exceptions escalated. Third-party vendors go through InfoSec and data-processing agreements.

### Slide 35 — Deep dive: Funding and cost (section 6)

What the section covers:

- 6.1 Funding readiness: identified and approved, being discussed, or TBD.
- 6.2 Funding source: BU, Central, across BUs, or a mix.
- 6.3 Cost: one-time to build (people, vendors, data work) and yearly run cost (licenses, AI usage, support).

How to prepare:

- Shape who will use the solution and how far it reaches: inside the BU, across BUs, or enterprise-wide. Does the BU already have the technical talent to build it?
- Estimate one-time build and yearly run cost with BU technical teams and Finance/CDO.
- Callout: ranges are sufficient at this stage. Provide a low and high estimate and note the factors that could increase cost.

Illustrative GTM funding:

- Readiness: initial POC was self-funded by Sales & Marketing from existing budget. Funding for full rollout is not yet secured and will need a mix of BU and Central funding.
- Source: BU and Central. Sales & Marketing will fund the seller workflows, since the benefits land there. The shared CRM and data foundation will be reused by other BUs, so Central co-funding is proposed for that part.
- Cost: build $xx–xxM over 3–4 years, estimated per workflow (~40 workflows, 4 shared enablers). Mostly partner and integrator fees, plus xx–xx person-weeks of internal DLR effort. Run: $xx–xxM a year for cloud, AI usage, and x–x support staff, partly offset by retiring older Salesforce instances.

### Slide 36 — Supporting documentation

Not required, but they strengthen the case and accelerate next steps. Not exhaustive. Together they show current state, opportunity, proposed solution, and expected value.

| # | Material | Contents |
| --- | --- | --- |
| 1 | Current state documents | Process maps, workflows, system/data views, and other artifacts of how work happens today |
| 2 | Preliminary solutioning documents | Bottlenecks, gaps, and improvement opportunities in the current state |
| 3 | Preliminary solution architecture documents | Early solution concepts, target-state workflows, reference architectures, and other design artifacts |
| 4 | Ideation and business case | Ideation template, preliminary business case, value assumptions, and supporting estimates |

---

## D. Process — Triage

### Slide 38 — How a use case moves through scoring

Three stages. Focus of “today” (the working session this deck supported) is the middle stage.

1. **Starts with the intake form.** An agent or dynamic form captures the details required to evaluate the use case.
2. **Process: framework application.**
   - Checks flag overlaps and routing requirements.
   - Scoring rates the request on the framework.
   - An approval package summarizes the request.
3. **Ends with prioritization.** The backlog receives all request packages and prioritizes by archetype and evaluation score.

### Slide 39 — Current, near-term, and best-in-class triage

Source note: DLR Confluence (AI Delivery space); Praxo intake export (Sep 10, 2026); DLR interviews (Sep 2026); BCG analysis.

Legend: manual step vs automated step. Human effort falls from high (current) to medium (near term) to low (best-in-class). The deep-dive box is checks, scoring, and approval package.

| | Intake form | 1 Checks | 2 Scoring | 3 Approval package | Prioritization | Owner pattern |
| --- | --- | --- | --- | --- | --- | --- |
| Current state. Highly manual. | Praxo form requires minimal details. Owner: BU requester / lead. | Technical team reads each request, then holds a ~1-hour call to gather details. Owner: technical team. | No standard evaluation or ranking. Owner: technical team. | Approval package written after the call. Requester and BU lead sign off. Owner: technical team, BU lead. | Limited cross-BU comparison. Decided case by case, largely by level of advocacy. Owner: technical team. | |
| Near term. Dynamic form. | One dynamic form for every request type. Branches by type and captures all inputs needed to score. Owner: BU requester / lead. | CTO team checks the intake form for any violations. Owner: technical team reviews. | CDO team scores by hand on the value × feasibility rubric and plots the archetype. Owner: technical team. | Form auto-generates a request package with the score (a reference sheet that replaces the confluence packet). Owner: automated, technical team reviews. | CTO team confirms backlog position matches the score and archetype, then assigns the build path. Owner: technical team. | |
| Best-in-class. Intake agent. | Agent interviews the requester, asking follow-ups until the request is complete. Owner: BU requester / lead. | Agent runs the same checks and explains each flag at a human review gate. Owner: automated, technical team reviews. | Agent scores on the same rubric and shows its reasoning per criterion, waits for human approval, then plots the archetype. Owner: automated, technical team reviews. | Agent writes the one-pager with the score, plus STEP materials if triggered. Owner: automated, technical team reviews. | Agent recommends priority and build path. CTO and BU lead approve. Owner: automated, technical team reviews. | |

### Slide 40 — Six checks before scoring

Illustrative request in the portal: PCT-712, “Field technician assistant,” requested by Global Operations, submitted Oct 9, 2026, assigned to the CTO team, status In triage. In the mock, 2 of 6 checks are cleared. Actions: Request information, Reject, Advance to scoring. Route shown: “AI build, delivered centrally.” Review chips: Data access (SharePoint and …), STEP AI review (required for AI builds), STEP security review (vendor portal access), Site operations safety review (added by this check), Architecture review (standards for AI builds).

| # | Check | Looks for | If flagged |
| --- | --- | --- | --- |
| 1 | Information gap | Missing details scoring needs, such as users, expected value, and data sources | Sent back to the requester with specific questions |
| 2 | Risk and no-fly zone | Use cases or data that hit a no-fly zone or a risk threshold | A no-fly match ends the request. Other risks add reviews to the route |
| 3 | Duplication | Open requests, pilots, and existing tools that already cover the same need | Requesters are connected to combine or extend the existing work |
| 4 | Data availability | Whether the data exists, has a named owner, and can be accessed | Requester confirms access before the request is scored |
| 5 | Architecture and feasibility | Whether the request can be built on approved patterns and platforms | Sent back to rework the approach, or rejected if it cannot be built |
| 6 | Route | The right delivery path and every review the request must clear | CTO team corrects the route before the request is scored |

Illustrative PCT-712 outcomes on the mock:

1. Information gap — needs information. No estimate of how many technicians would use the tool or how much time it would save. Next step: ask the requester for both figures so expected value can be scored.
2. Risk and no-fly zone — review required. Not a no-fly use case, but answers would guide work on live power and cooling equipment. Next step: add a site operations safety review to the route.
3. Duplication — possible match. A similar runbook assistant is being piloted at one site (PCT-055). Next step: contact the pilot owner to see whether this request can extend the pilot.
4. Data availability — needs information. Runbooks are in SharePoint, but equipment manuals sit in vendor portals DLR does not manage. Next step: confirm with vendors that the manuals can be accessed and used.
5. Architecture and feasibility — cleared. Fits the approved document-search pattern. No new vendor or platform is needed. Next step: no action needed.
6. Route — AI build, delivered centrally. The request waits until it is approved. Edit route is available.

### Slide 41 — Evaluation framework design

Two axes.

**Expected value.** Anticipated long-term benefits of an AI use case to DLR’s goals:

1. Strategic alignment to the core business
2. Revenue potential
3. Productivity and cost savings
4. Scale and reuse

**Feasibility.** Practicality of successfully implementing the use case:

1. Technical viability
2. Data availability / quality
3. Resource intensity
4. Implementation timeline

### Slide 42 — Eight criteria, scored 0 to 4

Intake form data feeds the criteria. Each criterion is scored 0 (low) to 4 (high). Weights are from discovery interviews, business cases, and BCG best-in-class cases.

**Expected value weights**

| Criterion | Weight |
| --- | --- |
| Strategic alignment | 40% |
| Revenue potential | 40% shared with productivity (see rule) |
| Productivity and cost savings | 40% shared with revenue (see rule) |
| Scale and reuse | 20% |

Revenue and productivity rule:

- If the case has both revenue and cost impact: combined score = bigger score + (0.25 × smaller score). That combined factor carries the 40% weight.
- If the case has only one of the two: score that one and give it the 40%. The other is N/A.
- Footnote: a single weight factor is used for revenue and cost savings because their combined effect is what matters. A case with only one of them still gets that single criterion at 40%.

**Feasibility weights**

| Criterion | Weight |
| --- | --- |
| Technical viability | 30% |
| Data availability / quality | 30% |
| Resource intensity | 20% |
| Implementation timeline | 20% |

Each axis produces a 0–4 weighted score.

### Slide 43 — Expected value rubric (0–4)

Score runs from low / no value impact (0) to highest value impact (4).

**Strategic alignment.** Alignment to the BU’s mission and long-term goals. If not applicable, alignment to DLR’s goals.

| Score | Statement |
| --- | --- |
| 0 | No clear connection to the BU’s mission or core business activities. The use case addresses a peripheral need with no identifiable link to how the BU creates or enables value. |
| 1 | General support tool with limited connection to the BU’s mission. Improves an administrative or supporting activity but is largely independent of the BU’s core work. |
| 2 | Indirectly enables the BU’s mission. Improves a supporting capability or process that contributes to delivery of the BU’s core work, but is not itself part of the core workflow or customer value proposition. |
| 3 | Directly enables execution of the BU’s core mission. The use case improves a process or capability that is integral to how the BU delivers its primary services or outcomes. |
| 4 | Directly delivers or materially shapes the BU’s core mission or customer value proposition. The AI capability is embedded in the core product, service, or business activity through which the BU creates value. |

**Revenue.** To what extent can this initiative increase revenue (after cost of the solution is factored).

| Score | Statement |
| --- | --- |
| 0 | No plausible effect on revenue |
| 1 | Weak revenue effect; primarily an internal use case where revenue can be impacted as a side effect and is less than $100k |
| 2 | Indirect improvements to revenue are likely, but cannot be directly attributed to the tool; impact is between $100–500k |
| 3 | Solution directly affects revenue, but limited in scope or impact (one segment or region, $500k+) |
| 4 | Direct, quantifiable impact on revenue on the core business. The causal mechanism is clear and the impact of the revenue increase is high ($10M+) |

**Productivity and cost savings.** To what extent can capacities / budget be freed up (where productivity means speed or cost savings, after cost of the solution).

| Score | Statement |
| --- | --- |
| 0 | No expected productivity improvement that can be tied to either cost savings or labor efficiency |
| 1 | Expected productivity improvement is narrow and primarily supports individual-level conveniences; cost savings are minimal |
| 2 | Expected productivity potential affects an entire team’s or a BU’s work scope. Clearly measurable relief while most of the work remains manual; cost savings are measurable |
| 3 | Expected productivity potential of a section, or an entire capability within a BU’s work scope, where substantial parts of the workflow are automated or accelerated; cost savings are high |
| 4 | Productivity potential of multiple sections or capabilities or processes within the BU. The workflow is mostly automated; human role shifts to review and exceptions; cost savings are extremely high |

**Scale and reuse.** To what extent can this process provide impact or be effective elsewhere in the org.

| Score | Statement |
| --- | --- |
| 0 | One-off / highly bespoke. Use case is specific to a single team, process, or situation with little opportunity for reuse elsewhere |
| 1 | Repeatable within a narrow scope. The workflow occurs repeatedly within the immediate team or process, but the solution has limited applicability outside that context |
| 2 | Reusable within the BU or similar processes. The solution or components could be applied to multiple teams or workflows, but would require meaningful adaptation |
| 3 | Reusable across multiple BUs or functions. The solution establishes capabilities, components, or standards that can be adopted elsewhere with limited adaptation effort |
| 4 | Broadly reusable enterprise capability. Solution creates a standard capability that can be replicated across the organization and reduces the effort, cost, or time required to implement future cases |

### Slide 44 — Feasibility rubric (0–4)

Score runs from heavy lift (0) to lower implementation effort (4). A higher feasibility score means easier to implement.

**Technical viability.** Availability of technology / systems and solution development needs.

| Score | Statement |
| --- | --- |
| 0 | Required tech or capability does not currently exist. Solution would require substantial custom development or foundational tech changes |
| 1 | Requires major changes to existing infrastructure. Joint effort by IT and BU to bring it to the level required, or requires implementing a new technology/platform |
| 2 | Existing solution can be used but needs significant investment, resources, or custom modifications |
| 3 | Existing tech can support the use case with limited customization, configuration, or integration. Needs some support to configure |
| 4 | Can use existing tech and platforms with limited to no modifications. Limited support to configure |

**Data availability.** Access to necessary data in type, quantity, and quality.

| Score | Statement |
| --- | --- |
| 0 | Data is not available in the source system. It must be created or sourced externally |
| 1 | Data has not been extracted from source systems. Joint effort by IT and BU is required to create a data product |
| 2 | The data building blocks are centrally available (for example in a database or platform). Some data enrichment is required |
| 3 | Data exists and is usable. Access for the AI tool needs to be developed |
| 4 | Data product exists and access for the AI tool is already provisioned |

**Resource intensity.** Resource requirements, including budget, personnel, and infrastructure. Higher score = lower intensity.

| Score | Statement |
| --- | --- |
| 0 | Very high resource requirement. Requires substantial dedicated capacity across multiple teams, significant funding and/or infrastructure, and sustained specialized support to implement and operate |
| 1 | High resource requirement. Requires meaningful dedicated personnel and funding, with significant reliance on specialized internal or external resources |
| 2 | Moderate resource requirement. Requires dedicated resources and funding from the BU and support functions, but much of the work can be absorbed within existing teams, capabilities, and infrastructure |
| 3 | Low resource requirement. Can largely be delivered using existing personnel, capabilities, and infrastructure, with limited incremental funding or specialized support |
| 4 | Minimal resource requirement. Can be delivered and sustained primarily within existing capacity and infrastructure, with little incremental personnel, funding, or external support |

**Implementation timeline.** Realistic time frame for development, testing, and deployment.

| Score | Timeline |
| --- | --- |
| 0 | More than 12 months |
| 1 | 6–12 months |
| 2 | 3–6 months |
| 3 | 1–3 months |
| 4 | Within 1 month |

### Slide 45 — Worked example and archetypes

Scoring is manual by the CDO team. AI-enabled evaluation is on the CDO roadmap. Weights reflect DLR’s current need to focus more on value and strategic alignment, from delivery interviews, and were reviewed with BU AI leads and CDO.

Illustrative calculation:

Expected value

| Criterion | Score | Weight | Contribution |
| --- | --- | --- | --- |
| Strategic alignment | 2 | 40% | 0.8 |
| Revenue potential | 2 | — | combined with productivity |
| Productivity and cost savings | 3 | — | combined with revenue |
| Revenue and productivity combined | 3.5 | 40% | 1.4 |
| Scale and reuse | 3 | 20% | 0.6 |
| **Expected value** | | | **2.8** |

Combined revenue/productivity: bigger score 3 + (0.25 × smaller score 2) = 3.5.

Feasibility

| Criterion | Score | Weight | Contribution |
| --- | --- | --- | --- |
| Technical viability | 3 | 30% | 0.9 |
| Data availability | 1 | 30% | 0.3 |
| Resource intensity | 4 | 20% | 0.8 |
| Implementation timeline | 2 | 20% | 0.4 |
| **Feasibility** | | | **2.4** |

Plot: x = feasibility (0 higher effort → 4 lower effort), y = expected value (0 low impact → 4 greater revenue gain, cost reduction, or strategic impact).

| Archetype | Meaning on this slide | Rough region |
| --- | --- | --- |
| Quick wins | Easy to implement; drive near-term value | High feasibility, high value |
| Lighthouses | Larger programs that create competitiveness in the core business | Mid/high feasibility, high value |
| Moonshots | Long-term big bets into innovative use cases | Lower feasibility, high value |
| Long-term considerations | Transformative but complex programs that require significant resources | Lower feasibility, mid value |
| Low-value use cases | Deprioritized | Low expected value, any feasibility |

The worked example (value 2.8, feasibility 2.4) is marked as use case 1 inside Lighthouses.

### Slide 46 — Matrix with numbered use cases

Illustrative. Same five archetype definitions. A thumbnail shows the scoring sheet behind the matrix.

Axis labels: Expected value 0–4 (low impact → greater revenue gain, cost reduction, or strategic impact). Feasibility 0–4 (higher effort or complexity → lower effort or resources, easier to implement).

Approximate placement of numbered use cases (read from the plot, not exact coordinates):

| Archetype | Use case numbers shown |
| --- | --- |
| Moonshots | 20, 11, 15 |
| Long-term considerations | 12, 16, 3 |
| Lighthouses | 10, 9, 6, 8, 7, 18 |
| Quick wins | 17, 2, 4, 1, 14 |
| Low-value | 13, 23, 21, 19, 22, 5 |

Use case 5 sits in low-value despite high feasibility. Use case 1 sits at the high-value, high-feasibility corner of Quick wins.

### Slide 47 — Use case dossier

A single page replaces Confluence documents and is the AI Council approval document. End state: one concise approval package.

Current state: a 10–20+ page Confluence document. Key details and value take time to find.

Future state:

- Confluence content is packaged into a single page that is easy to read.
- Includes the problem statement, value and feasibility score, and where it falls in the backlog.
- Linked to the request’s backlog position.
- Purpose-built for the AI Council.

Dossier contents called out on the mock (example titled along the lines of an MSFT Fabric data agent, archetype Lighthouse):

- Archetype and number in the backlog
- Sponsor to track
- Problem statement and solution
- Decision needed from AI Council
- Solution’s intended outcome
- Value tracking and risk mitigation
- Value and feasibility score
- Cost and value of the use case

---

## E. Process — Build

### Slide 49 — Two sets of shared enablers

Not exhaustive.

**1. Catalog of reusable capabilities.** What users can find, copy, or request instead of building from scratch.

| Group | Items |
| --- | --- |
| Agents and logic | Agents, Praxo personas, skills, prompt library |
| Tools and data access | MCP servers, DLR system connectors, Praxo APIs, certified datasets (Purview) |
| Patterns and quality | Build kits, shared builds, reference architectures, golden sets and evaluators |

Why it matters: builders start from what DLR has already approved, so each new agent is faster to build, cheaper to run, and compliant.

**2. Infrastructure that enables builds and governance.** What every run sits on, so teams can build quickly and tools are governed.

| Group | Items |
| --- | --- |
| Build and run | Endorsed tools (CDO list), AI Router (live), BU build environments, three-tier model catalog |
| Identity and registries | Persona and agent registry, Entra ID and Key Vault secrets, MCP and tool registry, Purview and Profisee MDM |
| Governance and observability | AI intake form, STEP, ARB, runtime guardrails, OpenTelemetry and audit, tokenomics cost tracking |

Why it matters: one shared platform gives every BU the same identity, gateway, and controls, so central governance is possible.

### Slide 50 — Catalog in the technology portal

Recommend a dedicated space in the technology portal to find, request, and reuse what DLR has built. Putting the catalog in the intake portal reinforces that it is the one-stop shop for all things AI. Screens are from a clickable HTML mock (shared separately). All records are illustrative.

| Step | Behavior |
| --- | --- |
| 1 Find it | User searches the catalog for agents, connectors, MCP servers, datasets, tools, and build kits |
| 2 Request access or download | Agents: request access, approved by the asset’s owner. Datasets and MCP connectors: request access, approved by CDO. Build kits and templates: download the files directly |
| 3 Tracked in My requests | Every access request and download is logged, so owners and central teams see who uses what |
| 4 Kept current | Owners manage versions. Everyone who pulled an asset is emailed when it changes or is retired |

Illustrative records on the mock: “Summarize ServiceNow work orders for site leads”; access request for “Site and asset master” with Operations as data steward and a standard data-access reason; use case PCT-714; “Record summarizer over a system of record,” v1.4 published, evaluation set enabled 7 Oct 2026; ServiceNow connector “new read tool get_change_requests,” inherited by agents already approved for read tools, enabled 4 Oct 2026.

### Slide 51 — Current agentic stack

Today DLR has many components in place or in flight. Legend: Current, Partial, Gap, To confirm. Status words below are only where the slide labels them. Untagged items are present on the slide without a status callout in this transcription.

**User build experience**

- AI chat (harnesses): M365 Copilot, Teams, Copilot Cowork, LibreChat, ChatGPT Enterprise, DXM chat, Rovo
- Web apps and portals: AI Intake Form, Praxo UI, AI Dev Portal, DXM chat
- APIs: AI Router API, APIM (legacy chat)
- Dashboards: Power BI, Cursor + HTML
- Agents: Copilot Studio agents, Praxo personas

**Agent build and runtime**

- Low-code builder: Copilot Studio, Agent Builder
- Automation: n8n, Power Automate
- Pro-code build: AI Foundry, OSS frameworks, EasyDeploy PaaS
- Coding agents: Cursor, cloud agents, GitHub Copilot

**Guardrails, routing, models**

- Runtime controls: Praxo control plane. Audit, human approval live. Guardrail hooks: target.
- Model router: AI Router, LiteLLM. Policy routing: target.
- Model providers: Azure OpenAI, Anthropic Claude, private GPU. Decision (choice still open).

**Control and governance plane**

- User and agent identity: Entra ID, Entra Agent ID
- AI Router and tool gateway: Entra sign-in, Key Vault secrets, quotas, cost metering. Disclosed fallback. Registered tools only.
- Access policies: persona scopes, Graph passthrough
- Agent registry: persona registry (gap), Agent 365
- MCP and tool registry: tool registry (demo), MCP registry
- Other catalogs: model catalog (gap), skills marketplace (gap), prompt library. SAP and similar: to define.
- Data catalog: Purview catalog, certification

**Tools and data plane.** Shared, built once, certified data only.

- Systems of record: ServiceNow, Oracle, Microsoft Graph
- MCP servers: Magellan (23 tools), certified-data MCP
- Enterprise APIs: Praxo 1.5 API. OpenAI-compatible: target.
- RAG on certified data: Praxo. Citations and evals built in.
- Data platform and MDM: Fabric, Profisee, Purview
- Knowledge: SharePoint, Confluence

**Governance and observability**

- Tokenomics
- OpenTelemetry — partial
- App Insights
- LangSmith — eval
- Logs and traces per agent — partial: OpenTelemetry
- Metrics and alerts — partial: no on-call yet
- Cost by agent, team, and BU — current: BU showback; target stated
- Evaluation and testing — target: CI eval gates
- Audit trail for reviews — current: audit-before-action

### Slide 52 — Tooling by persona

Draft for discussion. Tools follow DLR’s endorsed list and agentic stack. Tiers follow the portal’s learning paths.

Training tiers:

1. **AI practitioner.** Uses approved AI tools every day. Training: AI essentials and RAI. Access: AI assistants, published agents, catalog requests.
2. **AI automator.** Builds agents and flows for their team. Training: Copilot Studio maker training (half day), then the maker assessment. Access: low-code agents and flows; sharing with more than 25 people.
3. **AI multiplier.** Builds solutions all of DLR can reuse. Training: developer courses — Cursor or GitHub Copilot, the AI Router, Praxo. Access (with relevant approval): coding tools, AI Router keys, certified data and MCP, publishing to all of DLR.

| Capability | Business user — everyone at DLR | Maker — low-code, self or team | Developer — engineers in BUs, P&E, and IT | CDO AI team — shared platform |
| --- | --- | --- | --- | --- |
| AI chat and assistants | M365 Copilot (1), Copilot Cowork (1), ChatGPT Ent. (1), Claude (1) | | | LibreChat (CDO) (1) |
| Agents to use | Published Copilot Studio agents (1), Praxo personas (1) | | | |
| Low-code build and automation | Agent Builder, personal (1) | Copilot Studio (2), Power Automate (2), n8n (2) | | |
| Pro-code and coding agents | | | Cursor (3), GitHub Copilot (3), EasyDeploy (3), AI Foundry (3) | OSS frameworks (3), cloud agents (3) |
| Models and APIs | | | AI Router API (3), AI Dev Portal (3) | Model catalog and routing (3) |
| Data and tool access | Certified data via agents (1). Find and request in catalog (1) | Approved connectors, read only (2) | Certified-data MCP (3), Magellan (3). Write tools require approval (3) | Tool and MCP registries (3) |
| Share and govern | | Share with your team (2). Publish to 25+ users (2) | Publish to the enterprise (3). Register the agent (3) | Certify agents (3). Tokenomics and traces (3) |

### Slide 53 — Builder paths

To validate with the CDO team and IT. Tier numbers match slide 52.

| If you select | You can build | Pick it when you need | Where it runs / who sets it up | Tier |
| --- | --- | --- | --- | --- |
| M365 Copilot and Copilot Cowork | Personal drafts, summaries, and answers over your M365 work. No shared builds | Everyday work done faster | Microsoft 365, seat from IT | 1 |
| ChatGPT Enterprise and Claude | Personal assistants and projects, within each tool’s data limits | Write, analyze, or research with a vetted vendor tool | Vendor tool; seat request | 1 |
| Copilot Studio | Team agents and chat assistants over SharePoint and Teams content | A team assistant on M365 content | BU environment, set up by IT | 2 |
| Power Automate | Approvals, forms, notifications, and scheduled flows | Automate a routine process | BU environment, set up by IT | 2 |
| Cursor and GitHub Copilot | Code, static web apps, and HTML dashboards | A simple page or dashboard for your team | SharePoint page or Azure static web app | 3 |
| EasyDeploy PaaS | Hosted full-stack apps. Database support coming | An app with its own backend | P&E platform | 3 |
| AI Router API | Any app or agent that calls approved models, with usage tracked per key | Add AI to an app you are building | AI Dev Portal keys; CDO AI Engineering | 3 |
| Praxo personas and certified-data MCP | Governed assistants and agents on certified data | Work with sensitive or certified data | CDO AI Engineering | 3 |

- Not sure which tool? The portal’s guided route sends you to Learn and office hours first, so seats go to people who will use them.
- Need a tool that is not on the endorsed list? Submit a new tool request.

### Slide 54 — Agent delivery cycle

Proposed end-to-end build path requires CDO capacity that is not yet resourced to support engineers.

Starting point: the requester has been approved to build the agent.

Steps 2–4 are a cycle that re-runs until certification is achieved. Steps 5–7 are a cycle where engineers monitor, iterate, and share.

| Step | What a BU engineer does | Where the CDO team guides |
| --- | --- | --- |
| 1 Build with approved tools | Request a seat for an approved tool. Start from catalog templates and kits. | Maintains approved tools in the portal. Shares build kits with guardrails built in. |
| 2 Configure and test | Connect approved tools and data. Iteratively test and promote across environments. | Sets up tokenomics and traces. |
| 3 Register and classify | Submit the agent to CDO for registration. Name the owner, purpose, and data. | Iterates with engineers on their request. |
| 4 Review and certify | Provide additional information as needed. | Reviews the agent’s evals and design. Renders the certification decision. |
| 5 Deploy and monitor | Watch usage, cost, and KPIs. Act on the alerts. | Reviews KPIs with the BU AI lead. |
| 6 Share with the enterprise | Publish to the portal with docs, version, and test set. | Helps list the agent in the portal. |
| 7 Improve or retire | Provide update and change logs to end users. Retire the agent cleanly. | Applies DLR’s agent release standards. Guides clean retirement and access removal. |

Callout: additional CDO roles are likely needed to have capacity to engage in step 4.

---

## F. Process — Value tracking

### Slide 56 — Three tracking views

Every live use case is tracked on what it costs to build, what it costs to run, and the value it returns.

**Build cost tracking.** What does it cost to build?

1. Use case tracking by PCT number, registry ID, and phase.
2. Cost type tracking by person, team, resource type, and vendor.
3. Actual, budgeted, and forecasted costs.
4. Who sees which metrics.

**Token cost tracking.** What does it cost to run?

1. Individual tracking by person, agent, and use case.
2. Group tracking by team and BU.
3. Tool tracking by vendor, model, and contract.
4. Actual, budgeted, and forecasted costs.
5. Who sees which metrics.

**Value tracking.** What kind of value is it delivering?

1. Personal vs BU-built vs centrally tracked solutions.
2. Adoption metrics vs KPI baseline, telemetry, and survey.
3. Stakeholders involved and tracking cadence.
4. AI Council one-pager.

### Slide 57 — Build cost tracker

Target state: all metrics tracked. Legend: Have / Partial / Not yet.

Build costs DLR tracks today: vendor fees are Partial for actual, budget, and forecast. Use-case and labor rows are Not yet. Note on the cost rows: labor is allocated retroactively.

| Level | Tracked by | In the build cost tracker |
| --- | --- | --- |
| Use case | PCT number | Set at intake, with budget. All costs roll up to it. |
| Use case | Registry ID | The built agent or tool. Carries maintenance and reuse. |
| Use case | Build phase | By phase of build. Overspend by X% triggers re-approval. |
| Cost | Person | Weekly % of time per PCT. Actual figures logged after the week. |
| Cost | Team | Rolls up to CDO, BU engineering, or IT. |
| Cost | Resource type | Employee or contractor, each at its own rate. |
| Cost | Vendor fees | Invoices, license, and build tokens per PCT. Partial today. |

Who sees which metrics (check = has visibility):

| Metric | Requester | BU AI lead | CDO | Finance business partner | Product owner | AI Council |
| --- | --- | --- | --- | --- | --- | --- |
| Build estimate and actual, by use case | Yes | Yes | Yes | Yes | Yes | Yes |
| Effort by person | | Yes | Yes | | Yes | |
| Overruns past X% of the estimate | Yes | Yes | Yes | Yes | Yes | Yes |
| Bill-back to the BU | Yes | Yes | Yes | Yes | | |
| Build cost across use cases, by BU | | Yes | Yes | Yes | | Yes |

### Slide 58 — Token cost tracking

DLR already tracks AI spend. Scope should expand and integrate into the new portal. Target state: all metrics tracked.

| Level | Tracked by | Actual | Budget | Forecast | In the token cost tracker |
| --- | --- | --- | --- | --- | --- |
| Individual | Person | Have | Partial | Partial | Per-user spend on Cursor and Claude |
| Individual | Agent | Partial | Not yet | Not yet | Partial agent view today |
| Individual | Use case | Not yet | Not yet | Not yet | Not tracked by use case |
| Group | Team | Have | Partial | Partial | Manager and VP org roll-ups, from Active Directory |
| Group | BU | Have | Partial | Partial | VP-org roll-up from Active Directory. BU budgets planned for 2027 |
| Tool | Vendor | Have | Have | Have | Six platforms, each with contract budget and forecast |
| Tool | Model | Have | Not yet | Have | Model detail from ChatGPT, Azure, and AI Router, which report the same data |
| Tool | Contract | Have | Not yet | Have | Burn-down and a recommended annual contract |

Who should see which metrics:

| Metric | Requester | BU AI lead | CDO | Finance business partner | Product owner | AI Council |
| --- | --- | --- | --- | --- | --- | --- |
| Spend, budgets, and forecasts | | Yes | Yes | Yes | Yes | Yes |
| Spend by person | Yes | Yes | Yes | | | |
| Spend by use case and BU | Yes | Yes | Yes | Yes | Yes | Yes |
| Adoption and seat use | Yes | Yes | Yes | | Yes | Yes |
| Output and productivity signals | Yes | Yes | Yes | | Yes | |
| Contract set-up and sync health | | | Yes | Yes | | |

### Slide 59 — Value tracking by solution type

| | 1 Personal tools | 2 BU-built solutions | 3 Centrally tracked solutions |
| --- | --- | --- | --- |
| Key question | Is it used? | Is it paying back? | Is it paying back? |
| How it is tracked | Adoption, through the token dashboard | 1. Set a KPI baseline (adoption always included). 2. Measure via telemetry (usage, activity, cycle time) and surveys (satisfaction, quality, rework). 3. Track on a set cadence. | Same three steps as BU-built |
| KPIs | Adoption: seats and tokens used; weekly active and habitual users | Adoption: seats and tokens; active and habitual users. Use case KPIs against the intake baseline: output quality / rework, cycle time, hours released, satisfaction. Dollar value: estimated, for BU-built. | Same KPI set. Dollar value: Finance-validated against the commitment, for central solutions. |
| Owners | Requester. CDO runs the dashboard. | BU AI lead, requester, CDO, and finance partner | Product owner, BU AI lead, CDO, finance partner, and AI Council |

### Slide 60 — Owners at intake, then fixed checkpoints

How value tracking works for BU-built and central solutions. Solutions can be retired at any point at the discretion of the central team and AI Council.

**Name the owners at intake**

| Role | Commitment |
| --- | --- |
| Requester | Sets the baseline and signs the value commitment at intake. Owns and reports value numbers after launch. |
| BU AI lead | Approves KPIs for BU-built solutions at intake. Runs the survey and reviews. Then fixes, escalates, or retires. |
| Product owner | Sets KPIs and telemetry for central solutions at intake. Tracks them and completes the quarterly one-pager. |
| CDO | Maintains dashboards and telemetry. Records KPIs and manages the review calendar in the portal. |
| Finance business partner | Validates the baseline and dollar commitment at intake. Signs off realized dollar value for central solutions. |
| AI Council | Approves central solutions at intake. Reviews the quarterly one-pager and decides to continue, fix, scale, or retire. |

**Review on a fixed cadence after launch**

Filled circle = applies. Open circle = does not apply, per the slide.

| Checkpoint | What we check | Decision | BU-built | Central |
| --- | --- | --- | --- | --- |
| T+30 days | Adoption and usage against plan | Fix adoption (training, workflow) or escalate | Yes | Yes |
| T+90 days | Leading KPIs against the baseline | Confirm trajectory or re-plan | Yes | Yes |
| T+180 days | Financial KPI against the baseline, validated by Finance | Scale, hold, or fix | No | Yes |
| T+12 months | Net value after run cost. Is value fading? | Continue, re-fund, or retire | Yes | Yes |

At T+180, BU-built solutions report value type and direction. Only central solutions bring Finance-validated dollars to the AI Council.

### Slide 61 — Quarterly Council one-pager

Only centrally managed use cases come to the AI Council. Illustrative example: “Deal Hub Solution,” quarterly review.

KPI table. Gray fields are auto-populated. Highlighted fields are added by the owner and Finance partner.

| Measure | Baseline | Target | Actual | Against target | Comes from |
| --- | --- | --- | --- | --- | --- |
| Share of deals captured | 70% | 95% | 90% | −5 pts, within band | Dashboard |
| Time to first screen | 5 days | 1 day | 2 days | +1 day, within band | Dashboard |
| Hours saved a week | 0 | 40 | 31 | −22%, within band | Survey |
| Full annual cost | — | $140K | $160K | +14%, within band | Dashboard |
| Validated annual value | — | $300K | $190K | −37%, outside band | Owner and Finance |

Qualitative impact, filled by the use case owner:

- Risk reduced: contract terms double-checked before signing.
- Quality of work: reviewers rate the output significantly better.
- Workflow change: two approval steps reducing time and complexity.

Return on AI: 1.2× ($190K validated ÷ $160K full cost).

Recommendation options: Continue, Fix (selected in the example), Scale, Retire. Signed by product owner and Finance business partner.

One-pager process:

1. Auto-populates where possible from dashboard and survey.
2. Owner completes remaining fields, adds the dollar value, qualitative notes, and a recommendation.
3. Finance signs off on the dollar value.
4. AI Council reviews in the portal. Decision to continue, fix, scale, or retire.

---

## G. Process — Governance

### Slide 63 — Approval framework

Assess use cases across seven dimensions. The highest threshold triggered on any dimension sets the approval required before build. Triggering any central-review criterion requires submission of the central intake form. Not exhaustive.

Markers: **S** = requires STEP review. **C** = requires AI Council approval.

Footnote: if any central-intake qualifier is hit, the request must be submitted.

Key callouts:

1. BU delivery requires embedded technical talent and centralized enablers (shared architectures, MCP connectors, and so on). Without both, use cases stay gated by central delivery.
2. Approval is not a one-time decision. A use case may start as a small self-serve MVP and later require additional BU or central review as it evolves.

| Dimension | No approval needed | Team lead or manager | BU leader or BU AI lead | Central approval required |
| --- | --- | --- | --- | --- |
| Purpose | Personal output (summaries, research, reports, analysis) | Automates own or team tools (calendar, Teams, SharePoint) | Automates a step in a BU workflow (review maintenance records) | Acts on its own without approval (S, C). Writes to systems of record (S). Informs decisions in sensitive areas (S, C). |
| Platform, vendor, model | Approved tool and provisioned seat. Standard features. | Approved low-code tool (n8n, Copilot Studio, etc.) | BU build space (DXM). Approved tools with standard data connects. | Tool or vendor not approved, or new contract (S). New AI feature or region (S). Own hosting or API keys (S). |
| Data sources | Publicly accessible data. Files the user created and stores locally. | Team SharePoint site, Teams channel, mailbox | BU business systems, read only through an approved connector. Locally shown output. | Personal or confidential data (S). New connections / API / account (S). Integrations / data joins (S). New location, store, or region for data (S). |
| Reach / scale | Personal, 1 user | Direct team (approved data), 2–25 users | BU wide (approved for tool and data), 26–100 users | Internal without approvals, or org-wide (C). Customer, partner, or supplier facing (S, C). More than 100 users. |
| Expected cost | Contained within seat or license threshold. $0. | New seat or usage on a capped plan. Under $5K a year. | Multiple seats or a capped usage plan. $5K–$50K a year. | Uncapped usage. $50K a year or more, and $100K a year or more is marked for Council. Confirm the exact cutover on the slide; the image places both figures in the central column. |
| Funding source | None needed | Team budget | BU budget | Fully or partially funded centrally (C). Not yet allocated (C). Split across multiple BUs (C). |
| Solutioning team | Any team member can set it up themselves | Low-code builders on the team, with upskilling | BU-deployed engineers or power users | Central engineering team partially or fully required |

### Slide 64 — Illustrative approval paths

Illustrative. As solutions become more scaled, integrated, and consequential, approval needs increase.

| | Meeting-prep brief | Ops AI idea triage | Seller assistant | HR policy chatbot | Agentic GTM platform |
| --- | --- | --- | --- | --- | --- |
| Purpose | Drafts a prospect brief from public sources. The seller decides what to use. | Summarizes submitted ideas into a shortlist. The AI lead decides what goes to intake. | Answers product questions before calls. Sellers write their own customer material. | Answers policy questions and points to WalkMe guides. Takes no action itself. | Checks capacity, drafts pricing, and updates Salesforce records that commit DLR to customers. |
| Platform, vendor, model | Approved tool, own seat | Copilot, own seat | Copilot Studio with a SharePoint connector | Approved platform with a ServiceNow connector | Custom app on headless Salesforce |
| Data sources | Public filings and news | Team’s own idea list | Approved collateral, read-only | Published HR policies | Customer, pricing, and capacity data joined |
| Reach / scale | One seller | ~10-person working group | ~80 GTM sellers | ~4,700 employees across all BUs | Global sales force, including mobile |
| Expected cost | Existing seat | Existing seats | Capped message plan | Capped plan | Multiple agents, per-token billing |
| Funding source | None needed | None needed | GTM budget | HR budget | Shared across GTM and central |
| Solutioning team | Seller can implement it themselves | Upskilled low-code builder in ops | Sales-ops power users | BU technical teams, central engineering assistance | BU technical teams, central engineering, third-party system integrator |
| Approval | No approval needed | Team lead or manager | BU leader or BU AI lead | Central approval | Central approval |

### Slides 65–71 — RACI

Legend on every RACI slide: **A** accountable, **R** responsible, **C** consulted, **I** informed. A diamond marks a step that is agent-assisted in the portal; the named role still signs off. Source: BCG analysis.

The tables below list the activity, the portal tool, and the roles the slide assigns as accountable or responsible. Consulted and informed marks are on the source slides and are not reproduced cell by cell.

Role groups rotate by slide. Recurring roles: VP of AI, BU executive, team lead or manager, BU AI lead, BU AI analyst, BU AI engineer, BU data specialist, low-code builder, AI CoE lead, BU engagement lead, Council and portfolio PM, catalog owner, lead AI engineer, FinOps and value, intake owner, triage lead, data steward, delivery lead, security engineer, platform engineer, certification specialist, agent operations engineer, CTO, AI Council, CFO, IT platform lead.

#### Slide 65 — Ideation

**2.1 Opportunity identification**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Run quarterly BU ideation workshops | | BU AI lead | BU AI analyst |
| Log ideas in the BU backlog | BU backlog | BU AI lead | BU AI analyst |
| Surface common needs and reuse in the cross-BU forum | | VP of AI | |
| Run cross-BU ideation twice a year | | VP of AI | Catalog owner |

**2.2 Shaping and sponsorship**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Name a sponsor and product owner | | BU AI lead | BU AI analyst |
| Define the problem, outcome, workflow change, and value case | | BU AI lead | BU AI analyst |
| Test feasibility with a technical resource | | BU AI lead | BU AI engineer |
| Rank the BU backlog and pick what goes central | BU backlog (agent-assisted) | BU AI lead | BU AI analyst |

#### Slide 66 — Intake

**3.1 Guided submission**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Submit a complete request with a named owner and KPIs | Dynamic intake form | BU AI lead | BU AI analyst |
| Help the BU fill gaps before the request is scored | Intake agent | BU engagement lead | BU AI analyst |
| Keep the intake portal and form up to date | Dynamic intake form | Intake owner | |

**3.2 Enrichment and reuse check**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Check for duplicates, reuse, or overlap across BUs | Pre-intake check (agent-assisted) | Triage lead | Catalog owner |
| Confirm the data needed is available and approved | | Data steward | BU data specialist |
| Keep the catalog of tools, agents, and data current | Capabilities catalog | Catalog owner | |
| Keep one record of every request | Request tracker | Triage lead | |

#### Slide 67 — Triage I/II

**4.1 Integrated assessment**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Align strategic-fit scoring with enterprise priorities | | VP of AI | Triage lead |
| Score the request with the evaluation framework | Triage agent | Triage lead | |
| Track time at each step and escalate stalled requests | Request tracker | Intake owner | BU engagement lead |

**4.2 Routing and STEP trigger**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Decide who builds: self-service, BU pod, or central | Triage agent | Triage lead | |
| Decide if STEP applies and which teams review | Triage agent | Triage lead | |
| Run the attestation lane for internal builds | | Security engineer | Security / architecture (partners column) |

**4.3 Decision-ready package**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Prepare the decision package from the intake record | Use case dossiers | BU AI lead | BU AI analyst |
| Hold solutioning sessions on the delivery approach | | BU AI lead | Delivery lead |

#### Slide 68 — Triage II/II

**4.4 Decision routing**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Approve team-level requests | BU backlog | Team lead or manager | |
| Approve BU-level requests | BU backlog | BU AI lead | BU AI analyst |
| Send requests that hit an AI Council criterion to the Council | Use case dossiers | Council and portfolio PM | Triage lead |
| Tell the requester the decision and the reason | Request tracker | Intake owner | BU engagement lead |

**4.5 AI Council decision**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Prepare Council pre-reads and record each decision | Use case dossiers | AI CoE lead | Council and portfolio PM |
| Approve, defer, or reject requests | | CFO | Council and portfolio PM |
| Sequence central build capacity within Council priorities | Central backlog | AI CoE lead | Council and portfolio PM |

The approve/defer/reject row also marks CTO, VP of AI, AI Council, BU executive, and others as consulted. CFO is the accountable mark on that row.

#### Slide 69 — Build

**5.1 Governed build path**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Enable self-service use of approved tools | Capabilities catalog | BU AI lead | Low-code builder |
| Plan and schedule central builds | Central backlog | Delivery lead | |
| Set engineering standards and reusable build patterns | | Lead AI engineer | Platform engineer |
| Provide hosting, environments, and integrations | | Delivery lead | Platform engineer |
| Make approved data available to the build | | Data steward | BU data specialist |

**5.2 Build, test, measure, refine**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Build low-code solutions within the BU | Capabilities catalog | BU AI lead | Low-code builder |
| Build BU pro-code solutions | | BU AI lead | BU AI engineer |
| Build BU data pipelines and models where needed | | BU AI lead | BU data specialist |
| Build cross-BU and transformational use cases | | Lead AI engineer | AI engineer |
| Release central builds and hand them over to the BU | | Delivery lead | AI engineer |

#### Slide 70 — Value tracking

**6.1 Value realization**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Track value against the business case | Value and cost dashboard | BU AI lead | BU AI analyst |
| Track token and license spend by BU and use case | Value and cost dashboard | FinOps and value | |
| Collect usage and performance data for every agent | Value and cost dashboard | Agent operations engineer | Certification specialist |

**6.2 Continue, scale, or stop**

| Activity | Portal tool | Accountable | Responsible |
| --- | --- | --- | --- |
| Review the BU’s AI results each quarter against its roadmap | Value and cost dashboard | BU executive | BU AI lead |
| Flag underperforming agents, then fix or retire them | Value and cost dashboard | BU AI lead | Agent operations engineer |
| Review the AI portfolio and reprioritize shared funding | Value and cost dashboard | AI CoE lead | FinOps and value |

#### Slide 71 — Governance

| Activity | Accountable | Responsible |
| --- | --- | --- |
| Keep the evaluation framework and approval thresholds current | AI Council | Council and portfolio PM |
| Apply security guardrails to every agent | AI platform engineer | Security engineer |
| Certify agents before they go to production | Certification specialist | |
| Monitor agent performance and drift | Agent operations engineer | |
| Recertify agents when model, scope, or data changes | Certification specialist | BU AI engineer |
| Switch off an agent when something goes wrong | Agent operations engineer | |

### Slide 72 — Cadence

Cadences are proposed, to be confirmed with DLR. Source: BCG analysis.

| Group | Meeting | Frequency | Attendees | Description |
| --- | --- | --- | --- | --- |
| Leadership | Enterprise AI strategy kickoff | Annual | VP of AI, DLR officers | Set the year’s AI priorities, targets, and budget envelope for each BU |
| Leadership | AI Council | Monthly | CTO, VP of AI, CFO, CHRO, GC | Approve, defer, or reject requests that hit an AI Council criterion |
| Leadership | Rules and thresholds review | Quarterly | AI Council, CDO head | Adjust the evaluation framework and approval thresholds |
| Leadership | Annual roadmap endorsement | Annual | AI Council | Endorse the year’s AI roadmap before budget planning |
| Across BUs | Cross-BU forum | Every 2 weeks | VP of AI, BU AI leads | Share BU work and spot common needs and reuse across BUs |
| Across BUs | AI portfolio review | Quarterly | VP of AI, BU AI leads, AI CoE lead | Combine BU roadmaps into one. Check overlap and fit to enterprise targets |
| Each BU | BU AI strategy session | Annual | BU executive, BU AI lead, VP of AI | Turn enterprise priorities into the BU’s AI goals and focus areas for ideation |
| Each BU | BU ideation workshop | Quarterly | BU AI lead, BU AI analyst, team leads | Surface pain points and new AI ideas with the BU’s teams |
| Each BU | BU backlog review | Monthly | BU AI lead, BU AI analyst, BU executive | Rank the BU’s ideas and pick what goes to intake for central support |
| Each BU | BU results and roadmap review | Quarterly | BU executive, BU AI lead, FinOps and value | Review the BU’s AI results. Continue, scale, or stop. Update the roadmap |
| Each BU | Post-launch value check | 30, 90, 180, 365 days after go-live | BU AI lead | Compare live value and spend with the business case |
| AI CoE | Intake and triage session | Twice a week | Triage lead, intake owner, data steward | Check, score, and route each request. Decide within 10 business days |
| AI CoE | Solutioning session | Weekly | Delivery lead, BU AI lead, lead AI engineer | Agree the delivery approach for requests going to the AI Council |
| AI CoE | Sprint review and demo | Every 2 weeks during a build | Delivery lead, BU AI lead, builders, BU sponsor | Demo progress and confirm the build still meets the business case |

### Slide 73 — Calendar

Illustrative. Same meetings, plotted October through August. Cadences are proposed, to be confirmed with DLR.

Legend: diamond = decision, square = review, circle = working session, solid line = weekly or more, dashed line = set by each request, triangle = milestone.

Milestones marked: Kickoff (around October), Final roadmap (around July), Endorsed (around August).

| Meeting | Pattern on the calendar | Cadence column |
| --- | --- | --- |
| Enterprise AI strategy kickoff | Decision mark at kickoff | Annual |
| AI Council | Decision marks across the months | Monthly |
| Rules and thresholds review | Decision marks on a quarterly spacing | Quarterly |
| Annual roadmap endorsement | Decision mark at the Endorsed milestone | Annual |
| Cross-BU forum | Working-session marks across the months | Every 2 weeks |
| AI portfolio review | Review marks, quarterly | Quarterly |
| BU AI strategy session | Working sessions near kickoff and early in the year | Annual |
| BU ideation workshop | Working sessions on a quarterly spacing | Quarterly |
| BU backlog review | Review marks across the months | The cadence table on slide 72 says monthly. The calendar’s cadence column is labeled every 2 weeks. Confirm which one DLR adopts. |
| BU results and roadmap review | Review marks, quarterly | Quarterly |
| Post-launch value check | Dashed line, “after each go-live” | 30, 90, 180, 365 days |
| Intake and triage session | Solid line across the window | Twice a week |
| Solutioning session | Solid line across the window | Weekly |
| Sprint review and demo | Dashed line, “during each build” | Every 2 weeks |

Intent of the calendar title: BUs enter budget planning with a finalized roadmap and a clear view of in-flight initiatives.

### Slide 74 — Agent controls

Agent capabilities (what the agent can read, write, and do) determine the controls required.

Columns are capabilities. Rows are controls. Cell marks: required, conditional, not needed. The exact mark in each cell is a dense grid on the slide; the capability examples and the control checklist are transcribed here. Use the source image before implementing a control matrix.

**Capability columns** (example agent named under each):

Access to data and systems:

- Reads team files and sites — Copilot Studio agents on team sites
- Reads business systems (read only) — Fabric data agent
- Reads personal or sensitive data — HR data-connection agent
- Reads outside or internet sources — Deal Hub (pricing, news, paid data)
- Writes to team tools — Deal Hub memos and pipeline
- Writes to systems of record — gtmOS (Salesforce updates)
- Writes to customer or partner channels — no example named

Ability to act:

- Human approves each action — Fabric data agent fixes
- Acts on its own — no example named
- Calls APIs or other agents — Deal Hub, gtmOS

**Controls**

Identity and access

- Own agent identity in Entra ID
- Least-privilege access
- Keys in Key Vault, never in code

Data

- Approved or allow-listed data sources
- Purview labels and data-loss checks
- Data owner and privacy sign-off

Build and release

- CDO-endorsed tools and models only
- Tested on a golden test pack
- Separate dev and prod
- CDO certification before production

Run and monitor

- Prompts, tool calls, and approvals logged
- Cost envelope on the Token Dashboard
- Kill switch
- Rollback plan for writes

Human oversight

- Autonomy limits on high-impact actions

Governance and security

- Owner reviews performance after launch
- Registered with owner, purpose, data, reach
- Prompt-injection and web guardrails
- AI use disclosed to customers and partners

The slide’s pattern is that read-only, low-reach agents need a subset of identity, data, and logging controls, while write, act-alone, and API-calling agents require most controls, including human approval, kill switch, and certification.

---

## H. Process — Tooling

### Slide 76 — Tools along the process

Collectively these capabilities form a single portal for all technology requests. A diamond marks AI-powered items.

| Stage | ID | Capability | What it does | AI-powered |
| --- | --- | --- | --- | --- |
| Ideation | 2.1 | BU backlog | Each BU maintains a backlog of ideas. Leads rank them and decide what goes centrally. | No |
| Central intake | 3.1 | Intake agent | AI builds the request through conversation rather than a form. Partial requests are fleshed out. | Yes |
| Central intake | 3.2 | Dynamic intake form | Question set populates dynamically based on the up-front need. | No |
| Central intake | 3.3 | Request tracker | Request tracking and updates in a single dashboard. | No |
| Triage | 4.1 | Pre-intake check | Established checks before full intake: duplication, BU sign-off. | Yes |
| Triage | 4.2 | Triage agent | AI checks each request, proposes a route, and drafts a score. | Yes |
| Triage | 4.3 | Central backlog | One ranked list of all central requests, with human-in-the-loop sign-off on routing. | Yes |
| Triage | 4.4 | Use case dossiers | One-pagers created automatically for AI Council review. | Yes |
| Build | 5.1 | Capabilities catalog | Approved tools, agents, and data in one central location to empower BUs. | Yes |
| Build | 5.2 | Upskilling hub | Training sessions for adoption, and office hours so BUs can ideate and solution. | Yes |
| Value tracking | 6.1 | Value and cost dashboard | One dashboard for adoption, value, and spend by BU and solution. | Yes |

### Slide 77 — Single portal

To support intake, the CTO org will build a single portal to manage all AI requests, access resources, and track value. A design and interactive mock-up are part of the project. The attached portal is an HTML representation being used to finalize build specifications. The slide has a “Click to open portal” control.

**Previous state — competing intake channels.** Requesters choose between parallel entry points. Fixed questions, repeated across forms, with no guidance on which form applies.

**Today — one front door.** One form routes each request to the right delivery team. Questions adapt to the request, so each requester answers only what applies.

**Future state — single intake portal**

| Stage | Capabilities |
| --- | --- |
| Ideation | BU-owned backlogs that can promote to the central backlog. Clear guardrails for whether the BU can self-serve or central approval is needed. Reuse-agent checks across backlogs flag similar work and encourage joint efforts. |
| Intake | Conversational intake agent captures and enhances request details, pushing for more context. Single intake path across AI tool requests, AI use cases, data requests, STEP requests, and more. |
| Triage | Triage agent flags gaps and which reviews/approvals apply. Triage agent scores each use case on the evaluation framework. Triage agent produces a summarized one-pager. Visible tracking of request status across required steps. |
| Build | Capabilities catalog of approved tools, agents, connectors, and data. Established governance of built and in-flight solutions. An upskilling hub with courses on different tools and vendors. |
| Value tracking | KPIs set at intake are tracked after launch against the business case. Build spend, token spend, and tool spend tracked with greater granularity and attributed by BU and use case. |

### Slide 78 — Portal functionality I/III

Guided intake helps BUs turn ideas into complete requests and stay informed on progress. Diamond = done by an AI agent.

**2.1 BU backlog** (mock: Operations BU backlog, “+3 new ideas sorted”)

Example rows: predictive chiller maintenance (Central, 3.4), cooling setpoint optimization (Central, 3.1), shift handover summaries (BU, 2.6). Actions: Approve, Promote to central, Deny. Overlap flag: shift handover summaries overlaps a Sales BU idea.

- Auto-sort of new BU ideas (agent)
- Drag-to-rank BU list
- Approval level set per item
- Approve, promote to central, or deny
- Cross-BU overlap flags (agent)

**3.1 Intake agent** (mock: intake assistant, saved, resume anytime)

Example: “I want an assistant that summarizes maintenance work orders.” Follow-up: which sites would use it, and who owns the work-order data? Answer: all North America sites, data is in Maximo. Agent replies in plain words and asks the user to confirm or edit.

- Conversational request capture (agent)
- Follow-up questions to fill gaps (agent)
- Plain-language summary to confirm completion (agent)
- Pre-filled from prior requests at the BU backlog level (agent)
- Save and resume partial requests

**3.2 Dynamic intake form** (mock: New AI solution, step 2 of 4)

Questions branch. Example: which system holds the data (Maximo, filled from the conversation); who will use it (site leads, North America). STEP Data and security section appears because customer data was mentioned. “Uses customer data?” Yes / No. Attach process docs. Next.

- Questions branch by request type
- STEP sections appear only when triggered

**3.3 Request tracker** (mock: work-order assistant, PCT-712)

Stages: Submitted, Triage, Info needed (current), Council, Build. Owner: CDO triage, waiting on you. Next: name the data owner. Teams and email alerts on. Reply box.

- Status timeline for each request
- Reply to requests for additional info in one place
- Teams and email alerts on status change
- Named owner and next step for each part of the process

### Slide 79 — Portal functionality II/III

Triage identifies reuse and prioritizes requests. Diamond = done by an AI agent.

**4.1 Pre-intake check** (“Before you submit”)

- Similar exists: work-order summarizer, live (agent)
- Route: new AI solution, central intake
- BU sign-off: received from Operations AI lead
- STEP review: triggered (customer data)

Behaviors: routing by request type and approval path; duplicate and reuse detection (agent); BU sign-off check; STEP trigger check.

**4.2 Triage agent** (mock: Triage · PCT-712, drafted)

- Info gaps: data owner, expected users — sent to requester (agent)
- Route: central build, then STEP
- Score: value 3.8, feasibility 3.1
- Rationale: high work-order volume, clean Maximo data
- Similar: PCT-588 work-order summarizer (live)

Behaviors: info gaps sent back (agent); route recommendation — BU, central, or STEP (agent); draft value-feasibility score with rationale (agent); links to similar past requests (agent).

**4.3 Central backlog**

Ranked list with value-feasibility matrix:

1. Chiller maintenance — Build — 3.4
2. Work-order assistant — Configure — 3.3
3. Energy alerts — Buy — 3.0

Route confirmed by CDO review. Score moved 3.1 → 3.4, override logged with reason.

Behaviors: one ranked list across BUs (agent); value-feasibility matrix view (agent); human sign-off on the agent’s route; build-path suggestion per request (agent); score overrides logged with a clear reason.

**4.4 Use case dossiers** (mock: predictive chiller maintenance, draft)

- Decision: approve for build
- Timeline: 10 weeks to pilot
- Funding: $120K build, $2K/mo run
- Risks: sensor gaps at 3 sites
- 2 reviewer comments
- In 21 Oct Council pre-read
- Actions: Approve, Defer, Deny

Behaviors: one-pager auto-drafted from intake and triage (agent); standard template — decision needed, timeline, funding ask, risks; Council pre-read assembled per session (agent); decision recorded and updated on the request.

### Slide 80 — Portal functionality III/III

Shared tools and learning equip teams to build. Dashboards make adoption, cost, and value visible. Diamond = done by an AI agent.

**5.1 Capabilities catalog**

Search across tools, agents, and data. Mock cards: Copilot Studio (gate: BU AI lead, request access); work-order summarizer (owner: Operations, live); Fabric report kit (build kit). Registry line: 12 agents, 4 MCPs, 9 datasets, each with an owner.

- Search across tools, agents, and data (agent)
- Tool cards with access gates
- One-click access request
- Build-kit templates
- Registry of live agents, MCPs, and datasets with owners (agent)

**5.2 Upskilling hub**

Mock: Copilot Studio maker, 2 of 3. Next: connecting data, 45 min. Office hours Thursday 2pm, Book. Suggested: prompting with work-order data, from PCT-712 (agent).

- Learning paths by role
- Office-hour booking
- Progress and completion tracking
- Courses suggested from your requests (agent)

**6.1 Value and cost dashboard**

Mock headline: 12 live agents, 68% adoption, 1.2× vs KPI. Token and license spend, Oct: $4.1K. Top spend: work-order summarizer. 1 underperformer flagged (agent). 1 retire candidate.

- Adoption and usage per agent
- Value against target KPI
- Underperformer flags (agent)
- Token and license spend by BU and use case
- Retire recommendations for low-value agents

### Slide 81 — Tool status, target, and owners

Existing tools are a starting point. Rework and new development are required to deliver the portal.

Status legend: Gap, Rework, Partial, In place.

Footer callout:

- Tony Lorino is build lead for the portal.
- Greg Johnston advising on architecture and integrations throughout.

| Step | Tool | Where DLR is today | Status | Target state | Built by | Process owner |
| --- | --- | --- | --- | --- | --- | --- |
| 2 Ideation | 2.1 BU backlog | Kept locally by each BU, if at all, with no standard format or central view | Gap | Standard BU backlogs with a cross-BU view. BU AI leads rank and promote requests. | Full-stack engineer | Ajay Sudra |
| 3 Intake | 3.1 Dynamic intake form | Each request type has its own process and form. AI ideas use a fixed Praxo form. | Rework | One front door with a dynamic form that asks only what each request type needs. | Full-stack engineer | Ajay Sudra |
| 3 Intake | 3.2 Intake agent | A preliminary agent intake was mocked up in Copilot but never fed into the process. | Rework | A guided agent in the portal that asks follow-ups and drafts the request to confirm. | AI engineer | Mark Seay |
| 3 Intake | 3.3 Request tracker | Status is spread across tools and a basic Praxo dashboard. Requesters lack one view. | Partial | One portal tracker where requesters follow progress and get notified of changes. | Full-stack engineer, platform engineer | Justin Taylor |
| 4 Triage | 4.1 Pre-intake check | Duplicates are caught by hand after a full request is in. BU sign-off comes later. | Gap | A pre-check that applies intake rules, flags duplicates, and confirms BU sign-off. | AI engineer | Justin Taylor |
| 4 Triage | 4.2 Triage agent | Minimal scoring or established criteria. Review lanes decided by hand on a call per request. | Gap | Scores each request, sends gaps back, and routes to data, STEP, finance, or CDO review. | AI engineer, platform engineer | Justin Taylor, Greg Mann |
| 4 Triage | 4.3 Central backlog | Requests sit in Jira and a use-case inventory, with no standard ranking. | Partial | Agent-ranked list of all central requests, confirmed by the CTO team on a set cadence. | Full-stack engineer, AI engineer | Justin Taylor |
| 4 Triage | 4.4 Use case dossiers | Approval packets are long Word documents generated automatically. | Partial | Tight, evidence-backed, validated slide dossiers that are decision-ready. | AI engineer | Ajay Sudra |
| 5 Build | 5.1 Capabilities catalog | Approved-tool lists are outdated and split. No catalog of reusable agents or data. | Gap | One searchable catalog of approved tools, agents, data, and skills, with a named owner. | Full-stack engineer, platform engineer | Alejandro Figueroa |
| 5 Build | 5.2 Upskilling hub | HR-curated Copilot and n8n courses plus a Studio how-to. No role paths or certification. | Partial | Role-based paths, tutorials, and office hours, with completion tied to build access. | Nabih Sabeh, HR learning team | Alejandro Figueroa |
| 6 Value tracking | 6.1 Value and cost dashboard | Spend and usage are tracked, but value is checked by hand, not by BU or use case. | Partial | One view of adoption, value vs KPIs, and spend by BU and use case, flagging laggards. | AI engineer, platform engineer | Ajay Sudra |

---

# 2. Next steps

### Slide 82

Section divider. The contents list on this slide adds “A. Strategy” and renumbers the process sections through “I. Process — Tooling.” The body of the deck follows the earlier contents (slide 2), which has no Strategy section.

### Slide 83 — Dev roadmap

Completion of the core intake portal is expected by December, with agentic capabilities fully phased by end of March. Estimate: a six-month build to complete the fully agentic portal.

Timeline axis: Before the portal (Oct 26, Nov 26), then Dec 26, Jan 27, Feb 27, Mar 27.

Legend:

- Dashed = simple tools (Excel, manual)
- Black = core build
- Blue = AI build
- Light blue = AI pilot and rollout
- Diamond = AI-powered

Milestones:

- Revised intake form — around November 2026
- Portal v1 — around December 2026
- Full portal — end of March 2027

| Tool | Shape of the bar |
| --- | --- |
| 2.1 BU backlog | Simple tools before the portal. Core build in Nov. AI build in Dec. Pilot/rollout Jan–Mar. |
| 3.1 Dynamic intake form | Core build Oct–Nov, landing on the revised intake form milestone. |
| 3.2 Intake agent | AI build from Dec through Mar. |
| 3.3 Request tracker | Core build Oct–Nov, in portal v1. |
| 4.1 Pre-intake check | Simple tools before the portal, then AI build Jan–Mar. |
| 4.2 Triage agent and review | Simple tools before the portal. AI build Dec–Mar. |
| 4.3 Central backlog | Simple tools before the portal. Core/AI build Dec–Feb. |
| 4.4 Use case dossiers | Simple tools before the portal. AI build Dec–Mar. |
| 5.1 Capabilities catalog | Simple tools before the portal. Core build Dec, then pilot/rollout. |
| 5.2 Upskilling hub | Core build across the window, black through Mar. |
| 6.1 Value and cost dashboard | Simple tools before the portal. Core build Nov–Dec, then AI build Jan–Mar. |

Bar shading is read from a Gantt image. Use the milestone labels (revised form, portal v1, full portal) as the commitments, and the table above as the phasing.

**Build team**

| Role | Who | FTE | Builds |
| --- | --- | --- | --- |
| Build lead | Tony Lorino | 0.5 | Oversees all builds |
| Full-stack engineer | Contractor | 1.0 | Form, backlogs, tracker, review queue, catalog |
| AI engineer | Contractor | 1.0 | Intake, triage, and dossier agents |
| Platform engineer | Contractor | 1.0 | Hosting, integrations, MCP and skills registries |
| Agent builder | Mark Seay | 0.2 | Agent builds |
| Training lead | Nabih Sabeh | 0.2 | Creates training courses |
| HR enablement | HR learning team | 0.2 | Curates courses |

**Process owners**

| Who | Owns |
| --- | --- |
| Ajay Sudra | BU backlog, intake form, use case dossiers, value and cost |
| Justin Taylor | Intake agent, tracker, pre-intake check, triage, review queue, central backlog |
| Greg Johnston | Architecture and integrations across the portal |
| Greg Mann | STEP integration and routing |
| Alejandro Figueroa | Capabilities catalog, upskilling hub |

**Licenses and consumption for the build**

- Coding seats and model usage
- Cloud hosting (development, testing, production)
- System access

### Slide 84

Thank you. Digital Realty.

---

## Slide index

| Slides | Section | What is there |
| --- | --- | --- |
| 1 | Title | AI Governance Project Compendium, 15 Oct 2026 |
| 2 | Contents | Canonical contents used by this file |
| 3, 7, 19, 37, 48, 55, 62, 75, 82 | Dividers | Section openers. Slide 82 contents differ: it inserts Strategy |
| 4–6 | Overall | BU vs CDO roles, end-to-end path with owners, nine changes from the old process |
| 8–14 | Ideation | Three BU activities, workshop design, 2-hour agenda, eight lenses, five value levers, string of pearls, twelve tips |
| 15–18 | Ideation backlog | Three backlog approaches, five entry checks, blank template, HR chatbot example |
| 20–24 | Intake model | Tiered intake, today’s pain, future single portal, five request paths, STEP folded into forms |
| 25–30 | Intake forms | Field-level questions for new AI, seats, new vendor, change, data, and STEP |
| 31–36 | Intake deep dives | How to fill problem, value, feasibility, risk, funding. GTM illustration. Supporting docs |
| 38–40 | Triage flow | Scoring journey, manual vs near-term vs agent, six checks (PCT-712 example) |
| 41–46 | Scoring | Eight criteria, weights, 0–4 rubrics, worked example 2.8 / 2.4, five archetypes |
| 47 | Dossier | One-page Council pack replacing 10–20 page Confluence docs |
| 49–54 | Build | Catalog and platform enablers, catalog UX, current agentic stack, persona tiers, builder paths, seven-step delivery cycle |
| 56–61 | Value | Build cost, token cost, three solution types, T+30/90/180/12 checkpoints, Council one-pager |
| 63–64 | Approval | Seven-dimension threshold table, five illustrative use cases |
| 65–71 | RACI | Ideation, intake, triage, build, value, governance. A/R transcribed; C/I stay on the images |
| 72–73 | Cadence | Meeting calendar. Backlog review is monthly on slide 72 and every 2 weeks on slide 73 |
| 74 | Agent controls | Capability columns and the control checklist |
| 76–80 | Portal | Capability map, future-state portal, screen-level behavior for backlog, agent, form, tracker, triage, catalog, learning, dashboard |
| 81 | Delivery gaps | Status, target, builder, and process owner for each portal tool |
| 83 | Roadmap | Portal v1 by December 2026, full agentic portal by March 2027, team and FTE |
| 84 | Close | Thank you |
