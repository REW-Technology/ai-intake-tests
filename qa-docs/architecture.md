> Source: [DLR Intake Portal: Phase I Architecture Overview](https://telxapp.atlassian.net/wiki/spaces/AER/pages/7605420065/DLR+Intake+Portal+Phase+I+Architecture+Overview) — Confluence, space AER, page 7605420065, version 2, saved 2026-11-26.

# DLR Intake Portal: Phase I architecture

| Item | Detail |
| --- | --- |
| Version | 2.0, draft for review |
| Date | 3 November 2026 |
| Prepared by | REW Technology |
| Scope | Phase I (Foundation & MVP), go-live 18 December 2026 |
| Based on | MVP Requirements for AI Intake Portal and its Routing rules page (Confluence, 3 November 2026), the review call of 3 November 2026, the agreed Phase I scope, and answers from the DXM / EasyDeploy platform team |

## Changes since version 1.0

- **No final approval step.** A request is approved automatically when every required review area recommends it.
- **"Not recommended" rejects the request at once.** An administrator can override it, or the requester can update the request and resubmit it for a new round of reviews.
- **Reviewers record Recommend or Not recommend** instead of Approve or Reject.
- **Reviews run in parallel by default.** A dependency between areas is set by placing an area in a later stage.
- **Review areas:** the seven STEP areas plus the queues on the Routing rules page (Governance, Procurement, Finance, Compliance, Integration, Data Owner).
- **Form:** mandatory and optional sections per request type, from the Routing rules page. Business Value fields shown by value driver. A new question on external, third-party or cross-border data transfer.
- **STEP:** six triggers, each adding a review area, including a high funding trigger with a configurable threshold.
- **No lookup lists in Phase I.** Vendors, systems, integrations and strategic pillars are free text. Business units remain a managed list.
- **Observers** see a Request Summary and a limited set of dashboards, not the Project Scope Summary Report.
- **Every signed-in user can submit requests.** No DXM attribute is needed for the Requestor role.

## 1. Purpose

This page describes how the Intake Portal will be built for Phase I: its main parts, technology, data, workflow, sign-in, deployment and how it meets the non-functional requirements. It also lists the decisions taken and the points we need DLR to confirm.

Phase I covers:

- **Intake:** a single portal, a request form that adapts to the request type, a single request ID, a request status dashboard, and the standard submission flow.
- **STEP:** a dynamic STEP compliance questionnaire, shown inside the request form when earlier answers trigger it.
- **Governance:** approval routing, architecture review, manual assignment, business value collection.
- **Access:** sign-in through DXM SSO and role-based access.
- **Reporting:** intake volume, approval aging and request inventory dashboards, and the Project Scope Summary Report.
- **File attachments** on requests and on replies to information requests.

Not in Phase I: integrations with Jira, Confluence, Smartsheet, OneTrust or ServiceNow; migration of existing requests; business-unit backlog views; AI-assisted intake; lookup lists for vendors, systems, integrations and strategic pillars.

The portal is a new build. We reviewed the existing intake app in Praxo (Optics, in the NexusOSExperience repository) and reuse its ideas and seed data rather than its code. The reasons are in section 13.

## 2. Summary

- **One application** built with Java and Spring Boot, split into clearly separated modules. It serves both the API and the web frontend from a single container on EasyDeploy.
- **One PostgreSQL database** (managed Azure Database for PostgreSQL) holds everything: configuration, requests, reviews, timers, the audit log and reporting data. Files go to Azure Blob Storage.
- **Configuration without code releases.** Request types, form sections, STEP questions and their triggers, routing rules, review areas, stages, SLA policies and settings such as the funding threshold are stored as data. Administrators edit a draft and publish it as a numbered version. Every request keeps the version it was submitted under, so changes never disturb requests already in progress.
- **Workflow built into the portal.** Routing rules add review areas to a request. Reviews run in parallel unless configured to wait for an earlier stage. When every required area recommends, the request is approved automatically. Due dates, reminders and escalations are handled by persistent background jobs in the same database.
- **Sign-in through EasyDeploy's auth middleware** (DXM SSO). The portal reads each user's DXM attributes from the DXM gateway and maps them to portal roles.
- **Frontend** in React and TypeScript, following DLR's GOM UI conventions (MUI theme, typography, component rules), responsive.

## 3. System context

[Embedded diagram: Mermaid diagram]

*Diagram source:*

```ruby
flowchart LR
  U[Requesters, reviewers, administrators, observers<br/>browser, corporate network] -->|HTTPS| MW
  subgraph K8S[EasyDeploy]
    MW[Auth middleware<br/>DXM SSO sign-in] --> APP[Intake Portal<br/>Spring Boot app<br/>API + web frontend<br/>2 replicas]
  end
  APP -->|/me: profile, attributes| GW[DXM gateway identity API]
  APP -->|SQL| PG[(Managed Azure PostgreSQL)]
  APP -->|attachments, PDFs| BLOB[(Azure Blob Storage)]
  APP -->|email| MAIL[SendGrid]
  APP -->|logs| MON[Grafana]

```

## 4. Main parts (modules)

The application is one deployable unit, divided into modules with enforced boundaries. Each module owns its data and exposes a small interface to the others.

| Module | Responsibility |
| --- | --- |
| Identity | Validates the user's token, reads profile and attributes from the DXM gateway, maps attributes to portal roles, checks every permission in one place |
| Configuration | Draft and published versions of request types, form sections, STEP question sets, routing rules, review areas, stages, SLA policies and settings; business units and their codes; working-day calendar |
| Rules | Evaluates conditions (field visibility, STEP triggers, routing) |
| Forms | Serves the form for a request type and evaluates it as the user fills it in |
| Intake | Drafts, answers and their history, submission and resubmission, request ID, withdrawal, attachments, replies to information requests, request status, search |
| Workflow | Builds the review plan for each round, review steps, reviewer actions, rejection and override, reassign, delegate, add reviewer, escalate, two-level status, priority |
| Timers | SLA due dates, reminders, overdue checks and escalations |
| Notifications | In-portal notifications and email, with automatic retries |
| Audit | Append-only audit log of every action and configuration change |
| Reporting | Dashboards, CSV export, Request Summary, Project Scope Summary Report (PDF) |
| Files | Attachment storage and secure download links |
| Administration | The admin screens' API |

## 5. Technology

| Area | Choice | Version |
| --- | --- | --- |
| Language and framework | Java, Spring Boot | Java 25 (LTS), Spring Boot 4.1 |
| Module boundaries and events | Spring Modulith | 2.1 |
| API | REST with JSON, OpenAPI documentation, standard error format (RFC 9457) |  |
| Data access and migrations | Spring JDBC, Flyway | Flyway 12 |
| Database | Managed Azure Database for PostgreSQL | 17 |
| Background jobs and timers | db-scheduler (jobs stored in PostgreSQL) | 16.x |
| Token validation | Spring Security (resource server) |  |
| Files | Azure Blob Storage SDK | 12.x |
| PDF reports | HTML templates (Thymeleaf) rendered with openhtmltopdf | 1.1.x |
| Monitoring | Spring Boot Actuator health checks, structured logs to Grafana |  |
| Frontend | React, TypeScript, Vite | React 19, TypeScript 6, Vite 8 |
| UI components | MUI, MUI X Pro (data grid, date pickers), MUI X Charts | MUI 9, MUI X 9 |
| Frontend libraries | TanStack Query, Zod, React Router, Zustand, i18next, Tailwind | Same versions as GOM UI |
| Testing | JUnit and Testcontainers (backend); Vitest, Testing Library, Playwright, axe-core, Storybook (frontend) |  |
| Build and delivery | Maven, Docker, GitHub Actions (EasyDeploy) |  |

The frontend follows DLR's GOM UI guidelines: the GOM UI theme (palette, typography, component overrides), Red Hat Display and Open Sans fonts, MUI components, and Tailwind for layout. Two deliberate differences from GOM UI: the portal is a standalone app rather than web components inside the DXM portal shell, and it is responsive (requirement 1.1 AC6) rather than desktop-only.

## 6. Configurable forms and the STEP questionnaire

**What administrators can change without a release:**

- Request types, which form sections each one shows, and whether each section is mandatory or optional for that type.
- Form sections and their fields (labels, help text, required flags, options, when a field or section is shown).
- STEP question sets, the review area each one adds, the reason text shown to the requester, and the trigger condition.
- Settings used by rules, such as the funding threshold.
- Business units with their 2-3 letter codes.

**Versions.** Changes are made in a draft. Before publishing, the portal checks the draft (missing references, request types without routing, removed review areas that still have open work) and can show what the draft would have done to the last 50 submitted requests. Published versions never change. Rolling back means republishing an earlier version.

**How the form behaves.**

1. The requester picks a request type. The portal shows that type's sections and marks the optional ones.
2. As the requester answers, the server evaluates the form and returns which sections, fields and STEP question sets apply, with the reason ("Because you identified a new vendor, the following compliance questions are required").
3. On submit, the server checks everything again. Answers to questions that are no longer shown are dropped, so they cannot affect routing.
4. Missing STEP answers block submission unless an administrator records an override with a reason (point 8 in section 14).

**Field types** (fixed in Phase I): short text, long text, number with unit, money range, date, date range, single and multiple choice, yes/no, yes/no/not sure, business unit, person lookup, file, and repeatable groups (used for KPIs).

**Starting request types:** AI Initiative, System Integration, Data Access, Technology Procurement. The mandatory and optional sections for each come from the Routing rules page. Administrators can change both.

**Business value.** The requester completes Business Value and at least one KPI before submitting. Each Business Value field is shown only when its value driver is chosen in the Expected Value section, for example "Estimated annual savings" when Cost Reduction is chosen. We propose that the value driver becomes a multiple choice of six options, so a request that both saves cost and saves staff hours captures both (point 1 in section 14).

**External data transfer.** The Risks section has the new question "Will this solution involve external, third-party, or cross-border data transfer?" A Yes shows countries involved, third parties involved and data residency requirements.

**STEP triggers.** Six question sets, each adding a review area:

| STEP question set | Shown when | Adds review |
| --- | --- | --- |
| New vendor | The requester answers No or Not sure to "Is this vendor already approved for use at DLR?" | Procurement |
| New integration | The requester answers Yes or Not sure to "Does this need a new integration between systems?" | Architecture |
| Sensitive data | Data sensitivity is Confidential or Restricted | Security |
| New AI solution | The request type is AI Initiative, or the request includes an AI capability | AI |
| External data transfer | Yes to the external data transfer question | Compliance |
| High funding request | The estimated cost is above the funding threshold | Finance |

The requirements check new vendors and integrations against an approved vendor register and an integration catalogue. Phase I has no lists, so the portal asks the requester directly. "Not sure" counts as Yes, so the review still happens.

**Free text in Phase I.** Vendors, systems, integrations and strategic pillars are free text. Each of these fields keeps a fixed meaning in the configuration, so a later phase can turn it into a managed list without changing the rules or dashboards that use it.

## 7. Workflow

**Routing.**

- A routing rule says: "when this condition is true, this review area must review the request, at this stage."
- All matching rules apply. Reviews in the same stage run in parallel. A later stage starts when all required reviews of the earlier stages are complete. By default all reviews are in one stage, so they all run in parallel. When one area depends on another, an administrator places it in a later stage.
- Rules can test any answer, the request type, the business unit, a setting such as the funding threshold, or whether a STEP question set was triggered. This covers the routing dimensions in requirement 3.1 and the Routing rules page.
- The plan is fixed at submission. If no rule matches, the request is flagged for manual assignment and administrators are notified.
- The starting rules follow the Routing rules page for each request type, plus the STEP triggers above. Three conditions need DLR's definition before they are switched on (points 3 to 5 in section 14).

**Review areas** (administrators can add, rename or deactivate them):

- The seven STEP areas: Enterprise Architecture, Security Architecture, Data Protection, CDO/AI, CRaaS, Privacy, Legal. On the Routing rules page, "Architecture" is Enterprise Architecture, "Security" is Security Architecture and "AI" is CDO/AI.
- From the Routing rules page: Governance, Procurement, Finance, Compliance, Integration, Data Owner.
- A review area can be a team of one person, as with a data owner. The portal always records who carried out each review.

**Assignment.** A new review goes to its area's queue. Every reviewer for that area sees it and is notified. A reviewer picks it up, or an administrator assigns a named person. Within a request they work on, reviewers can record input for any area (the audit log records which).

**Reviewer actions,** each with a mandatory comment: Recommend, Not recommend, Request Information (pauses that review's SLA), Add Recommendation, and Not Applicable for areas with nothing to review. The requester sees the comments on Request Information, Not recommend and Add Recommendation.

**Approval and rejection.**

- When every required review is Recommended or Not Applicable, the request is **Approved** automatically. There is no separate final approval.
- When an area records **Not recommended**, the request is **Rejected** at once and the requester sees the reason. The other open reviews are put on hold.
- An **administrator can override** the Not recommended, with a reason. The held reviews resume, and the request is approved when the rest recommend.
- The **requester can update and resubmit** a rejected request. It keeps its request ID. STEP and routing run again on the new answers, and a new round starts in which every required area reviews again, with the previous round's outcomes and comments visible to reviewers.

**Manual actions** (requirement 3.3): administrators can reassign, delegate, add reviewers and escalate, each with a reason in the audit log. Reassigning a review is how an administrator changes who owns the next action.

**Two levels of status.**

- Each review area has its own status: Waiting, Received, Under Review, Additional Info Needed, Recommended, Not Recommended, Not Applicable, On Hold, Overridden, Cancelled.
- The request has one overall status from the requirements: Draft, Submitted, Under Review, Information Requested, Architecture Review, Approved, Rejected, Withdrawn. It is recalculated after every change. "Pending Approval" is not used in Phase I, because there is no final approval step. The "Additional Reviews" step on the Routing rules page shows as Under Review, because those reviews run alongside the others. Approved and Withdrawn are final. Rejected can be reopened by an override or a resubmission.
- The dashboard shows both, for example "Under Review, waiting on Security and Legal". The "assigned owner" is whoever must act next: the requester when information is requested, otherwise the review areas or named reviewers with open reviews.

**Priority.** Every request has a priority (High, Medium, Low). In Phase I an administrator sets it (default Medium); escalation sets it to High. Reviewer queues are sorted by priority, then by submission date. Rule-based priority can be added once the rules are defined.

**SLAs, reminders and escalation.** SLA policies are configurable per review area, including "No SLA". When an SLA applies, the review gets a due date in working days, reminders are emailed at a set frequency, and an overdue review can be escalated automatically. "Request Information" pauses the clock for that review only. Reviews on hold are paused too.

**Request ID.** Created at submission (not for drafts), never changed or reused, including when a request is resubmitted: business-unit code, month and year, and a running number, for example `FIN-1126-00142`. The business unit is the one chosen in the form's "Business Unit Alignment" field.

## 8. Sign-in and access

1. EasyDeploy's auth middleware signs users in with DXM SSO and authorizes every request before it reaches the portal.
2. The portal validates the user's token on every request.
3. The portal reads the user's profile and DXM attributes from the DXM gateway identity API (`/identity/api/v1/users/me`) and caches them for 15 minutes (requirement 5.2 AC5).
4. Administrators map DXM attributes to portal roles in the portal, without a code release (requirement 5.2 AC2).

**Roles:** Requestor, Reviewer, Administrator, Observer. A person can hold several.

- **Every signed-in user is a Requestor.** No attribute is needed, so any DLR or BPO user who can sign in can submit a request.
- Reviewers are linked to review areas.
- Observers are linked to one or more business units, or to the whole enterprise.

**Proposed DXM attributes** (to be created by the DXM team once the review area list is confirmed):

| Attribute | Portal role |
| --- | --- |
| `aiintake:reviewer:<review-area>` | Reviewer for that area, one attribute per area, for example `aiintake:reviewer:legal` or `aiintake:reviewer:data-owner` |
| `aiintake:administrator:access` | Administrator |
| `aiintake:observer:<business-unit-code>` | Observer for one business unit |
| `aiintake:observer:enterprise` | Observer for all business units |

All permission checks run on the server through one access-policy component, which DIAM can take over later.

## 9. Notifications, files, reporting and audit

**Notifications.** Status changes, rejections, overrides and resubmissions create an in-portal notification immediately and an email through SendGrid, with automatic retries. Target: email within 5 minutes (requirement 1.4 AC5).

**Files.** Attachments are uploaded through the portal to Azure Blob Storage, with size and file-type limits. Downloads use short-lived links. Virus scanning will be requested from DLR IT security.

**Reporting.**

- Intake volume, approval aging and request inventory dashboards (requirements 6.1 to 6.3) query the live database, so data is always current.
- Chart types follow requirement 6.5. Every chart shows a legend, axis labels and a "data as of" time.
- CSV export on all dashboards.
- **Approval aging** is for Administrators.
- **Observers** see requests by status and by type, intake trends, the request inventory and open versus closed trends, for their scope only. They do not see reviewer performance, approval aging by reviewer, audit logs or routing rules. Enterprise totals need enterprise scope.
- **Request Summary,** for Observers: request name, ID, status, business unit, value drivers and decision status (in review, approved, rejected or withdrawn).
- **Project Scope Summary Report** (requirement 6.4), for Reviewers and Administrators only: generated as a PDF when a request reaches Under Review and regenerated when key fields change.

**Audit.** Every action, decision, override, assignment, configuration change and role mapping change is written to an append-only audit log in the same database transaction as the change itself. The application cannot modify or delete audit entries.

## 10. Deployment

- **Platform:** EasyDeploy, with GitHub Actions. Every commit deploys to Dev; a tagged commit deploys to Prod.
- **Release control:** a release is tagged only after user acceptance testing on Dev. We will restrict tag creation to designated leads, if EasyDeploy allows it (point 17).
- **Runtime:** one container image, two replicas, health checks for Kubernetes. The application keeps no session state, so any replica can serve any request.
- **Database:** managed Azure Database for PostgreSQL 17, being requested (point 12). We will ask for backups, high availability, and separate database users for schema migrations and for the application.
- **Secrets** are managed by EasyDeploy. **Logs** go to Grafana and Microsoft Defender.
- **Network:** available on the DLR corporate network.

## 11. Non-functional requirements

| Requirement | How it is met |
| --- | --- |
| 99.5% availability in business hours | Two replicas, health checks, rolling deployments, managed PostgreSQL with high availability (being requested, point 12). Background jobs are stored in the database, so they survive restarts. An alert fires if the background jobs stop running |
| WCAG 2.1 AA | MUI components with the GOM UI theme, labels on every field, keyboard navigation, automated accessibility checks (axe-core) in the build pipeline, and a manual screen-reader check before user acceptance testing |
| Page load under 3 seconds | Code split per page, cached static files, indexed queries, paginated dashboards. Measured on Dev before release |
| Responsive layout | Tested at laptop and tablet widths. On phones, lists become cards and the form shows one section at a time. The administration screens need a laptop or tablet |
| Security | Server-side permission checks on every request, token validation, dependency scanning in the pipeline, audit of every action |

## 12. Changing the portal without a release: examples

| Change | How an administrator does it |
| --- | --- |
| Add a request type with a new section | New draft, add the section and its fields, create the request type, choose its sections and mark each mandatory or optional, add a routing rule, preview, publish |
| Add a STEP question and its trigger | New draft, open the STEP question set, add the question, set the trigger condition, test with sample answers, publish |
| Add a parallel Legal review | New draft, add a routing rule (for example "third party = yes" requires Legal in the Reviews stage), check the preview against recent requests, publish |
| Make one review wait for another | New draft, place the dependent area in a later stage in its routing rule, publish |
| Change the funding threshold | New draft, edit the setting, publish. The STEP trigger and the Finance rule both use it |
| Change an SLA | New draft, edit the SLA policy (or set "No SLA"), choose whether it applies to open reviews, publish |
| Give someone a role | The DXM team grants the person a portal attribute (for example `aiintake:reviewer:legal`); the portal picks it up within 15 minutes. Administrators map attributes to roles in the portal (Admin, Access, Role mappings) |

Requests already in progress keep the version they were submitted under. Administrators can re-evaluate a single open request against the new rules when needed, with a preview first.

## 13. Key decisions

| Decision | Alternatives considered | Reason |
| --- | --- | --- |
| New build, reusing ideas and seed data from the existing intake app (Optics) | Extending the existing app; pulling it out of Praxo | The existing app covers three fixed forms that feed Jira. It has no configurable forms, routing, review workflow, review areas, roles or request IDs, and its status comes from Jira, which is out of scope for Phase I. Its sign-in (MSAL, gateway) and UI library (Radix/shadcn) also differ from the DXM-aligned stack. We keep its useful patterns (save first, then process side effects with retries; validation in API and database; separate database users; numbered migrations) and its business-unit and request-type lists as starting data |
| Java and Spring Boot, one modular application | TypeScript / Node | Matches DXM's Java/Spring backend; team expertise; one deployable is simpler to run |
| Workflow built into the portal, state in PostgreSQL | Temporal; a BPMN process engine | Phase I flows are human steps (submit, parallel reviews, information requests, rejection and resubmission) that a database-backed workflow handles well. Temporal would add a service to run and maintain, since there is no shared DLR instance. The timer component is isolated so Temporal can be introduced later for long-running, multi-system flows |
| Approval when every required area recommends | A final approver | Agreed with DLR on 3 November: approval by the reviewing areas, not a manual step |
| "Not recommended" rejects at once; override or resubmission reopens | Wait for an administrator's decision | No one has to act for a rejection. Holding the other reviews lets an override resume them. On resubmission every area reviews again, because a change made for one area can matter to another |
| Stages for dependencies between reviews | Per-area dependencies | Parallel reviews are the normal case and stages already cover the exceptions. Per-area dependencies can be added later |
| Configuration stored as versioned data | Configuration in code | Meets the "configurable without a code deployment" requirements (2.1 AC5, 3.1 AC2, 5.2 AC2) and keeps requests in progress stable |
| No lookup lists in Phase I | Managed vendor, system, integration and pillar lists | No starting lists exist. Free text keeps Phase I on schedule; fields keep a fixed meaning so lists can be added later |
| Form rules evaluated on the server | Rules evaluated in the browser and the server | One rule engine, no risk of the two disagreeing |
| PostgreSQL as the only source for reports and audit | Separate reporting store | No data synchronization; dashboards always current |
| Sign-in by EasyDeploy's middleware, token validated by the portal | Portal-managed sign-in | Uses the platform standard; validating the token adds defense in depth |
| Roles from DXM attributes | Entra groups; roles managed only in the portal | Access managed where DLR already manages it; mappings stay configurable in the portal |
| Standalone, responsive app with GOM UI conventions | Web components in the DXM portal shell | Own URL and release cycle; responsive layout required by 1.1 AC6 |
| Managed Azure PostgreSQL | Self-hosted PostgreSQL on EasyDeploy | Backups and high availability for the 99.5% target |

## 14. Points to confirm

**Business (requirements)**

1. **Value drivers:** confirm the six options (Revenue Growth, Productivity Impact, Cost Reduction, Risk Mitigation, Customer Experience, Strategic Alignment) and that the requester can choose several. The Expected Value section currently lists four options in a single dropdown.
2. **Review areas:** confirm the list in section 7, so the DXM attributes can be requested.
3. **Funding threshold:** the starting value and currency, how to compare costs in other currencies, and what happens when the estimated cost is "Unknown".
4. **"Technology Introduction"** (Technology Procurement routing to Architecture): what makes a request one.
5. **Data Owner review:** when it applies, and who the data owners are.
6. **External data transfer details:** the new Risks question asks for countries and data residency, which the STEP fields "Geographic Scope" and "Data Residency Requirements" also ask. Keep both, or one?
7. **Expected Value "See details":** the linked detail was not in the export we received.
8. **Missing STEP answers:** blocked until resolved or overridden by an administrator, as requirement 2.2 AC3 reads; or may the requester submit with questions deliberately skipped, flagged as outstanding?
9. **SLA values and reminder frequency** per review area, once known (the portal starts with "No SLA").
10. **Priority rules:** to be defined; Phase I uses manual priority.
11. **Business units:** the list with a 2-3 letter code each (used in the request ID), being prepared by DLR.

**Platform (DXM / EasyDeploy)** 12. Managed Azure Database for PostgreSQL: how to request it, lead time, version 17, backups and high availability, and separate database users for migrations and for the application. 13. How the auth middleware passes the user and token to the app, and how the app validates the token (issuer and keys). 14. Whether the DXM gateway `/me` endpoint can also return business unit and job title (requirement 5.1 AC3). 15. Whether the portal can list everyone holding a given attribute, to notify reviewers who have not yet signed in. 16. Who grants the portal's DXM attributes to people, and how quickly changes take effect. 17. A separate test environment for user acceptance testing, and restricting who can create release tags. 18. SendGrid account and sender address; Azure Blob Storage account and authentication; metrics and alerting beyond logs; the portal's hostname. 19. Access for BPO users, given EasyDeploy apps are reachable only on the corporate network. 20. Whether a security review or penetration test is required before go-live, and its timing. 21. Whether DLR's MUI X Pro license (data grid and date pickers, used by GOM UI) can be used for the portal.

**Requirement adjustments proposed by REW**

- Reviewer queues sorted by priority, then submission date (requirement 3.2 AC1 says submission date), because review teams work by priority.
- Business unit in the request ID taken from the form's "Business Unit Alignment" field.
- New vendor and new integration asked directly, with "Not sure" counting as Yes, until lookup lists exist.
- Value driver as a multiple choice (point 1).

## 15. Beyond Phase I

- **AI-assisted intake:** an intake agent can read the same form definitions, fill a draft through the same API and use the same evaluation to decide what to ask next. Routing and review stay unchanged.
- **Lists and catalog:** vendors, systems, integrations and strategic pillars can become managed lists, or come from a catalog module, without changing the rules that use them.
- **Dependencies between specific review areas,** if stages prove too coarse.
- **Duplicate detection:** possible with vector search (pgvector) in the same PostgreSQL database.
- **Integrations** (Jira, OneTrust, ServiceNow): added as listeners on the portal's events, with retries.
- **Long-running, multi-system flows** (for example agent certification): the candidate place to introduce Temporal.
- **Permission checks** can move to DIAM.
