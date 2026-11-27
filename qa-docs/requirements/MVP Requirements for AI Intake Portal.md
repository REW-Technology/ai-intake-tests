# MVP Requirements for AI Intake Portal

## Epic 1: Unified Intake Experience

**Business Objective**  
Provide a single enterprise entry point for all technology and AI-related requests, consolidating fragmented intake channels into one governed portal. Every submission generates a unique, immutable request identifier that is tracked end-to-end through its lifecycle — from intake through governance, architecture review, and decision.

**User Flow: Submit New Request**

```
User accesses Intake Portal
↓
Authenticates via SSO (Identity Provider)
↓
Selects "Create Request"
↓
Selects Request Type (categorised by domain)
↓
Completes Dynamic Form (contextual sections shown based on request type)
↓
Completes Business Value Section (revenue, productivity, KPIs)
↓
STEP Questions Triggered (conditionally, based on form responses)
↓
Review & Confirm Summary Page
↓
User Submits Request
↓
System Generates Unique Request ID
↓
Automated Routing to Governance Review (based on routing rules)
↓
Requestor Receives Confirmation Notification (with Request ID)
↓
Request Appears in Status Dashboard
```

### User Story 1.1 — Access Intake Portal

**As a** Business User  
**I want** a single portal where I can submit any technology or AI-related request  
**So that** I no longer need to determine which intake process or team to contact.

**Acceptance Criteria**

AC1

The portal provides a single, bookmarkable URL as the entry point for all request types.

AC2

The portal displays categorised request types on the homepage (e.g. AI Initiative, System Integration, Data Access, Technology Procurement).

AC3

Access is restricted to authenticated users only; unauthenticated users are redirected to the SSO login page.

AC4

Upon login, the portal displays the user's active requests with current status and last-updated timestamp.

AC5

The portal displays the current workflow stage and next required action for each active request.

AC6

The portal is accessible on desktop and corporate-managed devices; responsive layout is supported.

AC7

Portal load time shall not exceed 3 seconds under normal network conditions.

**Non-Functional Requirements**

- Availability: 99.5% uptime during business hours.
- The portal must comply with WCAG 2.1 AA accessibility standards.

### User Story 1.2 — Create Request

**As a** Requestor  
**I want** to submit a request using a guided, multi-section form  
**So that** all required information is collected at intake, reducing back-and-forth during review.

**Acceptance Criteria**

AC1

The form is divided into clearly labelled sections; users can navigate between sections before final submission.

AC2

Mandatory fields are clearly indicated; the form prevents submission if mandatory fields are incomplete.

AC3

The form supports save-as-draft so users can return and complete it later without data loss.

AC4

Each section displays inline help text and field-level guidance to assist with data entry.

AC5

The system displays a read-only summary/review page before final submission.

**Form Sections & Fields**

**Section 1 — Problem Description**

| Field | Type | Required |
| --- | --- | --- |
| Business Problem | Long text | Yes |
| Current State | Long text | Yes |
| Desired Outcome | Long text | Yes |
| Business Unit Alignment | Dropdown (org hierarchy) | Yes |

**Section 2 — Expected Value - See details **

| Field | Type | Required |
| --- | --- | --- |
| Primary Value Driver | Dropdown (e.g. Cost Reduction, Revenue Growth, Risk Mitigation, Customer Experience) | Yes |
| KPI Definition | Text + structured KPI entry (see Epic 4) | Yes |
| Baseline Metric | Numeric + unit | Yes |
| Target Metric | Numeric + unit + target date | Yes |

**Section 3 — Feasibility**

| Field | Type | Required |
| --- | --- | --- |
| Systems Involved | Multi-select (system register) | Yes |
| Data Dependencies | Long text | Yes |
| Existing Reuse Opportunities | Long text + checkbox "None identified" | No |

**Section 4 — Risks**

| Field | Type | Required |
| --- | --- | --- |
| Data Sensitivity Classification | Dropdown (Public / Internal / Confidential / Restricted) | Yes |
| Will this solution involve external, third-party, or cross-border data transfer? | Radio button with options: - No - Yes If Yes:Show: - Countries involved - Third parties involved - Data residency requirements | Yes |
| Third-Party Involvement | Boolean + vendor name if Yes | Yes |
| Compliance Concerns | Multi-select (GDPR, PCI-DSS, HIPAA, SOX, Other) | Yes |

**Section 5 — Funding**

| Field | Type | Required |
| --- | --- | --- |
| Funding Source | Dropdown (CapEx / OpEx / TBD) + cost centre | Yes |
| Estimated Cost | Numeric range (min–max) + currency \*\*Option to select Unknown, requires LOE estimation | Yes |
| Requested Delivery Timeline | Date picker (target start / target completion) | Yes |

### User Story 1.3 — Single Request ID

**As a** Requestor  
**I want** every submission automatically assigned a unique, human-readable identifier  
**So that** I can reference and track it consistently across all systems and communications.

**ID forming convention**

| **Field** | **Value** |
| --- | --- |
| Business Unit Alignment | 2-3 characters (Formed from the initial letters of multiple words, for example Global Portal as GP, or truncations - shortened form of a single word, like Integration as INT or Product as PRO. |
| Submitted date | 4 digits - MMYY |
| N/A | 5 digits symbolizing an order of submission starting with 00001 |

With separator as dahs “-”

**Acceptance Criteria**

AC1

A unique Request ID is generated at the point of submission (not draft).

AC2

The Request ID format is standardised and human-readable (e.g. `INT-1126-00142`).

AC3

The Request ID is immutable once generated; it cannot be changed, reassigned, or reused.

AC4

The Request ID is prominently displayed on the request detail page, the status dashboard, and all system-generated notifications.

AC5

The Request ID is searchable from the portal search bar.

AC6

All audit log entries, approval actions, and comments reference the Request ID.

### User Story 1.4 — Request Status Dashboard

**As a** Requestor  
**I want** a real-time dashboard showing the progress of all my requests  
**So that** I can see the current stage, outstanding actions, and expected next steps without contacting the governance team.

**Acceptance Criteria**

AC1

The dashboard displays all requests belonging to the logged-in user, sorted by last-updated date by default.

AC2

Each request row displays: Request ID, Request Name, Request Type, Current Status, Assigned Owner, Submission Date, and Last Updated.

AC3

Users can filter requests by Status, Request Type, Business Unit, and Date Range.

AC4

Clicking a request opens the full request detail view including approval history and outstanding actions.

AC5

Status changes trigger an in-portal notification and an email notification to the requestor within 5 minutes.

AC6

Outstanding actions required from the requestor (e.g. "Information Requested") are visually highlighted.

**Status Definitions**

| Status | Description |
| --- | --- |
| Draft | Saved but not yet submitted |
| Submitted | Submitted; pending routing |
| Under Review | Assigned to a reviewer; review in progress |
| Information Requested | Reviewer has requested additional information from the requestor |
| Architecture Review | Assigned to architecture team for technical assessment |
| Pending Approval | Reviewed; awaiting final approval decision |
| Approved | Fully approved; ready for delivery |
| Rejected | Declined; rejection reason recorded |
| Withdrawn | Requestor has withdrawn the request |

## Epic 2: STEP Dynamic Questionnaire

**Business Objective**  
Render contextual compliance and security questions dynamically based on prior form responses, ensuring thorough risk capture without burdening all requestors with irrelevant questions.

**User Flow**

```
Request Form Initiated and first fields are filled
↓
System evaluates intake responses against STEP trigger rules
↓
Triggered STEP question sets identified (zero or more)
↓
Additional STEP sections displayed inline within the form
↓
Requestor completes applicable STEP questions
↓
Request record updated with STEP responses
↓
Request submitted
↓
Approval routing updated to include compliance/security reviewers as required
```

### User Story 2.1 — Dynamic STEP Triggering

**As a** Requestor  
**I want** compliance and security questions to appear only when my responses indicate they are relevant  
**So that** the submission process remains streamlined for straightforward requests.

**Acceptance Criteria**

AC1

STEP questions are not displayed by default; they are triggered conditionally based on prior responses.

AC2

The system evaluates trigger conditions in real time as the requestor progresses through the form.

AC3

When STEP questions are triggered, the requestor is informed of the reason (e.g. "Because you identified a new vendor, the following compliance questions are required.").

AC4

Multiple STEP question sets may be triggered simultaneously if multiple conditions are met.

AC5

STEP trigger logic is configurable by administrators without requiring a code deployment.

**STEP Trigger Conditions**

| Trigger | Condition |
| --- | --- |
| New Vendor | Third-party involvement = Yes AND vendor not in approved vendor register |
| New Integration | One or more systems identified are not in the existing integration catalogue |
| Sensitive Data | Data Sensitivity Classification = Confidential or Restricted |
| New AI Solution | Request Type includes AI or ML component |
| External Data Exchange | Data dependencies include external or cross-border data transfer |

### User Story 2.2 — Capture Compliance Information

**As a** Governance Reviewer  
**I want** full compliance context collected during intake  
**So that** I can make an informed governance decision without initiating a separate data-gathering cycle.

**Acceptance Criteria**

AC1

All STEP responses are stored against the request record and visible in the reviewer view.

AC2

STEP responses are included in the auto-generated Project Scope Summary Report (see User Story 6.4).

AC3

If a STEP question is skipped or left incomplete, the system flags it as outstanding and prevents submission until resolved or explicitly overridden by an administrator.

**STEP Data Fields**

| Field | Type |
| --- | --- |
| Data Classification | Dropdown (Public / Internal / Confidential / Restricted) |
| Vendor Involvement Detail | Vendor name, contract status, procurement stage |
| AI Usage Description | Free text + AI type (Generative / Predictive / Decision Automation) |
| Security Impact Assessment | Dropdown (None / Low / Medium / High) + justification text |
| Compliance Frameworks Applicable | Multi-select (GDPR, PCI-DSS, HIPAA, SOX, Internal Policy, Other) |
| Geographic Scope | Multi-select (country/region list) |
| Data Residency Requirements | Boolean + jurisdiction if Yes |

## Epic 3: Governance Workflow

**Business Objective**  
Automate the routing and tracking of governance decisions using configurable rules, ensuring the right reviewers are engaged, decisions are recorded with full auditability, and no request stalls without visibility.

**User Flow**

```
Request Submitted (status: Submitted)
↓
Governance Engine evaluates routing rules
↓
Approval route determined (reviewer queue(s) assigned)
↓
Reviewers notified
↓
Architecture Review triggered (if applicable)
↓
Reviewer actions (Approve / Reject / Request Information)
↓
Manual reassignment applied (if applicable)
↓
Decision recorded with timestamp and comments
↓
Request status updated
↓
Requestor notified of outcome
```

All of the reviews are presented as Recommended/Not recommended

Final approver receives:

- all review outcomes
- review comments
- recommendations

and decides manually. No auto-reject.

### User Story 3.1 — Approval Routing Engine

**As a** Governance Administrator  
**I want** submitted requests to be automatically routed to the correct reviewers based on configurable rules  
**So that** the right stakeholders are engaged without manual triage.

**Acceptance Criteria**

AC1

Routing rules are evaluated automatically upon submission, with no manual intervention required for standard requests.

AC2

Routing rules are configurable via an admin interface without requiring a code deployment.

AC3

The system supports sequential and parallel approval routing (e.g. architecture review in parallel with security review).

AC4

If no routing rule matches, the request is flagged for manual assignment and the Governance Administrator is notified.

AC5

All routing decisions are logged in the request audit trail with the rule applied.

**Routing Dimensions**

| Dimension | Example Values |
| --- | --- |
| Request Type | AI Initiative, System Integration, Data Access, Technology Procurement |
| Business Unit | Finance, Operations, Customer, Technology |
| Data Sensitivity | Confidential → Security Review required |
| Vendor Involvement | New vendor → Procurement Review required |
| Funding Requirement | CapEx \> threshold → Finance Approval required |
| STEP Outcome | AI flagged → AI Ethics Review required |

### User Story 3.2 — Architecture Review Workflow

**As an** Architecture Reviewer  
**I want** requests routed to my queue with full technical context  
**So that** I can assess feasibility and record a structured recommendation.

**Acceptance Criteria**

AC1

Architecture reviewers see a queue of requests assigned to them, sorted by submission date.

AC2

The reviewer view displays all intake form sections, STEP responses, and prior review comments.

AC3

Reviewers can take one of four actions: Approve, Reject, Request Information, or Add Recommendation.

AC4

All reviewer actions require a mandatory comment before the action can be saved.

AC5

"Request Information" suspends the SLA timer and moves the request to "Information Requested" status.

AC6

The system records Reviewer name, Decision, Comments, and Decision Date/Time against the request.

AC7

Reviewers receive email and in-portal notifications when a request is assigned or updated.

### User Story 3.3 — Manual Assignment

**As a** Governance Administrator  
**I want** the ability to manually reassign, delegate, or escalate any request  
**So that** exceptions, absences, and conflicts of interest can be handled without process failure.

**Acceptance Criteria**

AC1

Administrators can change the assigned owner of any request at any workflow stage.

AC2

Administrators can delegate a review to another eligible reviewer, with the original reviewer notified.

AC3

Administrators can add additional reviewers to a request (e.g. for second-opinion or cross-functional input).

AC4

Administrators can escalate a request, which flags it as high-priority and notifies the escalation recipient.

AC5

All manual assignment actions are recorded in the audit log with the acting administrator's identity, timestamp, and reason.

## Epic 4: Business Value Collection

**Business Objective**  
Capture structured, quantifiable business value data at intake to enable consistent prioritisation, benefit tracking, and post-delivery outcome measurement.

### User Story 4.1 — Capture Business Value

**As a** Requestor  
**I want** to define the expected business outcomes and measurable KPIs for my request  
**So that** the governance team can prioritize requests consistently and track realised value after delivery.

**Acceptance Criteria**

AC1

The Business Value section is mandatory for all request types.

AC2

At least one KPI must be defined before the request can be submitted.

AC3

The Business Value data is displayed in the reviewer view and included in the auto-generated summary report.

AC4

Value fields support both quantitative (numeric) and qualitative (text) input where applicable.

**Business Value Fields**

| Field | Type | Required | Trigger |
| --- | --- | --- | --- |
| Revenue Impact | Dropdown (Increase / Protect) + estimated $ value | Yes | Shown if selected Revenue Growth in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |
| Productivity ImpactLevel | Dropdown (High / Medium / Low) + FTE hours saved estimate | Yes | Shown if selected Productivity Impact in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |
| Estimated annual savings | Estimated annual savings ($) + description | Yes | Shown if selected Cost reduction in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |
| Risk MitigationLevel | Dropdown (High / Medium / Low) + description | Yes | Shown if selected Risk Mitigation in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |
| Customer ImpactDirection | Dropdown (Positive/ Negative) + description | Yes | Shown if selected Customer Impact in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |
| Strategic Alignment | Multi-select (active strategic pillars/themes) | Yes | Shown if selected Strategic Alignement in section 2 - <https://telxapp.atlassian.net/wiki/spaces/AER/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal#User-Story-1.2-%E2%80%94-Create-Request> |

**KPI Section — Repeatable for each KPI**

| Field | Type | Required |
| --- | --- | --- |
| Metric Name | Short text | Yes |
| Baseline Value | Numeric + unit | Yes |
| Target Value | Numeric + unit | Yes |
| Target Date | Date picker | Yes |
| Measurement Method | Long text (how, frequency, data source) | Yes |
| Metric Owner | User lookup (person responsible for measurement) | Yes |

## Epic 5: User & Access Management

**Business Objective**  
Ensure all portal access is controlled through corporate identity and a well-defined role model that maps to the DXM RBAC framework, supporting auditability and least-privilege access.

**User Flow**

```
User navigates to Portal URL
↓
Unauthenticated users redirected to Identity Provider (SSO)
↓
Successful authentication returns user identity and group memberships
↓
Portal resolves role(s) based on group mappings (DXM RBAC)
↓
Portal access granted with permissions applied per role
↓
Session token issued with configurable expiry
```

### User Story 5.1 — Identity Integration

**As a** User  
**I want** to log in using my corporate credentials  
**So that** I do not need a separate username or password for the portal.

**Acceptance Criteria**

AC1

The portal integrates with the corporate Identity Provider (IdP) using SAML 2.0 or OIDC.

AC2

Users are authenticated via SSO; no portal-local password creation is required.

AC3

User profile attributes (name, email, business unit, job title) are synchronised from the IdP at login.

AC4

Group memberships are synchronised from the IdP and used to assign portal roles.

AC5

Session expiry is configurable; users are prompted to re-authenticate after inactivity.

AC6

Failed authentication events are logged and surfaced to the Security Administrator.

### User Story 5.2 — Role-Based Access Control

**As a** Security Administrator  
**I want** portal access and feature permissions controlled through roles that map to the DXM RBAC model  
**So that** users can only access functionality appropriate to their responsibilities.

**Acceptance Criteria**

AC1

Roles are mapped to IdP groups; role assignment is automatic based on group membership.

AC2

Role mappings are configurable by administrators without a code deployment.

AC3

A user may hold multiple roles simultaneously (e.g. a Requestor who is also a Reviewer for a specific domain).

AC4

All permission checks are enforced server-side; client-side display changes alone are not sufficient.

AC5

Role changes take effect at the user's next login or within 15 minutes via session refresh.

**Role Definitions (aligned to DXM RBAC)**

| Role | Permissions |
| --- | --- |
| **Requestor** | Create requests; view and edit own requests; respond to information requests; view own request status dashboard |
| **Reviewer** | View assigned requests (full detail including STEP data); Approve, Reject, or Request Information; add comments and recommendations; view reviewer queue |
| **Administrator** | All Reviewer permissions; configure routing rules; assign and reassign reviewers; manage user role mappings; view all requests across all business units; access audit logs |
| **Read-Only / Observer** | View request status and summary for assigned scope only; no create or action permissionsObserver sees request summaryObserver cannot open Scope Summary ReportObserver Dashboard PermissionsCan See - Requests by status - Requests by type - Intake trends - Request inventory - Open vs closed trends Cannot See - Reviewer performance - Approval aging by reviewer - Audit logs - Routing rules - Enterprise totals unless assigned enterprise-level scope. |

## Epic 6: Reporting

**Business Objective**  
Provide role-appropriate visibility into intake demand, governance performance, portfolio health, and individual request detail — using appropriate visualisation types to support decision-making at every level.

### User Story 6.1 — Intake Volume Dashboard

**As a** Governance Lead  
**I want** a dashboard showing intake demand trends over time  
**So that** I can monitor volumes, identify demand spikes, and allocate review capacity proactively.

**Metrics & Visualisations**

| Metric | Chart Type | Notes |
| --- | --- | --- |
| Requests submitted over time | Bar chart/Line graph | Monthly granularity |
| Requests by type | Pie chart | Snapshot view |
| Requests by business unit | Pie chart | Snapshot view |
| Requests by month | Bar chart | Rolling 12 months |
| Approval rate | Pie chart | Approved vs Rejected vs Withdrawn |

**Acceptance Criteria**

- Dashboard refreshes at least every 24 hours; near-real-time refresh preferred.
- Users can apply date range, business unit, and request type filters.
- Data can be exported to CSV.

### User Story 6.2 — Approval Aging Dashboard

**As a** Governance Manager  
**I want** visibility into how long requests have been waiting at each approval stage  
**So that** I can identify bottlenecks and intervene before SLAs are breached.

**Metrics & Visualisations**

| Metric | Chart Type | Notes |
| --- | --- | --- |
| Average approval duration over time | Line graph | Trend view only |
| Pending approvals aging | Line graph | Days outstanding over time |
| Aging by reviewer | Bar chart | Snapshot: average days per reviewer |
| Aging by workflow step | Bar chart | Snapshot: average days per stage |

**Acceptance Criteria**

- Requests exceeding a configurable SLA threshold are highlighted in red.
- Reviewers with overdue items receive automated email reminders (frequency configurable).
- Dashboard is accessible to Governance Manager and Administrator roles only.

### User Story 6.3 — Request Inventory Dashboard

**As a** Portfolio Manager  
**I want** a complete, filterable inventory of all requests across the organisation  
**So that** I can maintain portfolio oversight and report on demand and throughput.

**Metrics & Visualisations**

| Metric | Chart Type | Notes |
| --- | --- | --- |
| Requests by status | Pie chart | Snapshot |
| Requests by type | Pie chart | Snapshot |
| Requests by business unit | Pie chart | Snapshot |
| Requests by priority | Bar chart | Snapshot |
| Open vs closed requests over time | Bar chart/Line graph | Monthly trend |

**Acceptance Criteria**

- All requests visible (subject to role permissions).
- Filterable by Status, Type, Business Unit, Priority, Date Range, and Assigned Reviewer.
- Exportable to CSV and PDF (??? only if not hard).

### User Story 6.4 — Project Scope Summary Report

**As a** Governance Reviewer  
**I want** a structured summary document generated automatically for each request  
**So that** I have all context needed to make a governance decision in a single view.

**Acceptance Criteria**

AC1

The report is auto-generated when a request reaches "Under Review" status.

AC2

The report is regenerated automatically when any key field is updated.

AC3

The report is exportable as PDF.

AC4

The report is accessible to Reviewers and Administrators only.

**Report Contents**

| Section | Fields |
| --- | --- |
| Request Identity | Request ID, Request Name, Submission Date, Current Status |
| Requestor | Name, Business Unit, Contact Details |
| Business Problem | Problem Description, Current State, Desired Outcome |
| Target Outcome | Expected Value, Strategic Alignment |
| Business Value | Revenue Impact, Productivity Impact, Cost Reduction, Risk Reduction, Customer Impact |
| KPIs | Metric Name, Baseline, Target, Target Date, Measurement Method, Metric Owner |
| Risk Assessment | Data Sensitivity, Compliance Concerns, STEP Responses Summary |
| Funding | Funding Source, Estimated Cost, Requested Timeline |
| Required Approvals | Routing path, pending approvers, completed approvals |
| Architecture Review Outcome | Reviewer, Decision, Comments, Decision Date |
| Current Status | Status, Last Updated, Outstanding Actions |

Report split into Request Summary and Scope Summary Report due to needs of RBAC.

### Request Summary

Observer can see:

- Request Name
- ID
- Status
- BU
- Value Driver
- Decision Status

### Scope Summary Report

Observer cannot access.

Reason:

The report contains:

- STEP responses
- Compliance data
- Risk assessment
- Funding details
- Architecture outcome
- Approval details all of which may be sensitive.

### User Story 6.5 — Visualisation Type Standards

**As a** Portfolio Manager  
**I want** consistent and appropriate chart types used across all dashboards  
**So that** data is always presented in the most intuitive way for the audience.

**Visualisation Rules**

| Scenario | Chart Type | Rationale |
| --- | --- | --- |
| Trends over time (e.g. approval aging, submitted over time) | **Line graph** | Best for continuous time-series data showing change |
| Proportional / composition snapshots (e.g. by type, by BU, by status) | **Pie chart** | Best for part-to-whole relationships at a point in time |
| Comparative snapshots (e.g. by priority, by reviewer, by stage) | **Bar chart** | Best for comparing discrete categories at a point in time |

**Acceptance Criteria**

- No pie chart is used for metrics that represent data over time.
- No line graph is used for snapshot/composition metrics.
- Chart type selection is enforced in dashboard configuration and cannot be overridden by end users.
- All charts include a legend, axis labels, and a data-as-of timestamp.
