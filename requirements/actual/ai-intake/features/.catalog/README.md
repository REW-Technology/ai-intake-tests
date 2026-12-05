# Catalog — DLR Intake Portal (code)

The feature tree of the DLR Intake Portal as implemented in `ai-intake` (baseline `581b0b7c`). Each feature is a YAML
file with its title, implementation files (`code`) and tests (`tests`); the feature pages under `features/` hold the
behaviors. Areas and features are named from the product and its users, not from the code.

## Domain

The portal is where DLR teams and BPO partners submit **requests**: ideas for new features and requests for tools. A
**requester** starts a **request** by picking a **request type**; the portal creates a **draft**, the requester fills the
configured **sections** and **fields**, answers the **STEP** compliance questions that the answers **trigger** (a
**STEP set**), records **business value** and at least one **KPI**, and submits. Submitting creates a never-changing
**Request ID** and a **review plan** of **review steps**, grouped by **stage** and **review area**. Each **reviewer**
recommends or not, asks for information, adds a recommendation or marks not applicable; when every blocking step is
cleared the request is **Approved** automatically. A **Not recommend** makes the request **Rejected**; an
**Administrator** can **override** it, or the requester can **relaunch** (Update and resubmit). A requester can
**withdraw** a request. The **AI Council** scores a request on a **score sheet** per **review area** and produces a
**council brief**.

Roles: **Requestor** (every signed-in user), **Reviewer** (per review area), **Administrator**, **Observer** (per
business unit or enterprise). Roles come from **role mappings** over DXM attributes, Entra groups and user emails.

Administrators manage **configuration releases** (copy the live release into a **draft**, edit **settings**, **SLA
policies**, **review areas** and **scoring models**, **validate**, **dry-run**, **publish**), **business units**, the
**working calendar**, **role mappings**, **escalation users**, the **audit log** and the **email outbox**. Reporting has
**intake volume**, **approval aging**, **request inventory**, **review areas** and the **Scope Summary Report**.
**Notifications** are in-portal and by email.

Key terms, one per concept: request, draft, Request ID, request type, section, field, STEP set, trigger, business value,
KPI, review area, review step, stage, Recommend, Not recommend, Request Information, Add Recommendation, Not Applicable,
Information Requested, Override, Relaunch, Withdraw, review queue, All requests, Request Summary, Scope Summary Report,
dashboard, score sheet, council brief, configuration release, draft (configuration), publish, role mapping, business
unit, working calendar, audit log, email outbox, notification, SLA.

## Areas and features

Counts: 9 areas, 56 features.

### access-and-identity (6)

- `sign-in` — Sign in and first visit
- `session-lifecycle` — Session, expiry and reload
- `roles-and-access` — Roles resolved from mappings
- `user-menu` — User menu and profile
- `sign-out` — Sign out
- `no-portal-access` — No portal access

### request-intake (11)

- `home` — Home
- `request-form` — Request form and draft saving
- `step-compliance` — STEP compliance questions
- `business-value-kpis` — Business value and KPIs
- `review-and-submit` — Review and submit
- `submitted-confirmation` — Submitted confirmation
- `my-requests` — My requests
- `edit-answers` — Edit answers
- `update-and-resubmit` — Update and resubmit
- `withdraw-request` — Withdraw a request
- `attachments` — Attachments and file fields

### review-workflow (9)

- `review-queue` — Review queue
- `request-detail` — Request detail
- `review-actions` — Reviewer step actions
- `information-requests` — Information requests and replies
- `override-not-recommended` — Override a Not recommended
- `manual-assignment` — Manual assignment
- `set-priority` — Set priority
- `approval-routing` — Approval routing
- `request-statuses` — Request and review statuses

### browse-and-search (3)

- `all-requests` — All requests
- `observer-summary` — Observer request summary
- `search` — Search

### notifications (2)

- `in-app-notifications` — In-portal notifications
- `email-delivery` — Email delivery

### reporting (6)

- `intake-volume` — Intake volume dashboard
- `approval-aging` — Approval aging dashboard
- `request-inventory` — Request inventory dashboard
- `scope-summary-report` — Scope Summary Report
- `review-areas-dashboard` — Review areas dashboard
- `dashboard-visualisation` — Dashboard visualisation standards

### ai-council-scoring (5)

- `score-sheet` — Score sheet
- `ai-drafted-scores` — AI-drafted scores
- `council-notes` — Council notes
- `council-brief` — Council brief
- `scoring-session` — Scoring session and Ready for decision

### administration (10)

- `admin-landing` — Admin landing page
- `configuration-releases` — Configuration releases
- `configuration-editing` — Draft configuration editing
- `reference-data` — Business units and working calendar
- `access-role-mappings` — Access role mappings
- `escalation-users` — Escalation users
- `admin-users` — Admin user list
- `audit-log` — Audit log
- `email-outbox` — Email outbox
- `job-health` — Background job health

### platform-shell (4)

- `app-shell-navigation` — App shell and navigation
- `visual-rules` — Visual rules and theme
- `system-pages` — System pages
- `accessibility` — Accessibility and keyboard
