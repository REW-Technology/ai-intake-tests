# AI Intake Portal — Teams Chat Notes

Source: screenshots in `qa-docs/teams-chat/`.

## Team setup

| Person               | GitHub / role                                           |
| -------------------- | ------------------------------------------------------- |
| Ivan Kmit            | `ivank-rew` — human component / grounding               |
| Tiago Teixeira       | `TiagoREW` — responsible for "slop" (AI-generated work) |
| Oleksandr Pelykh     | `oleksandrpolykhrew` — testing                          |
| Viktorija Serhiienko | 4 main screens                                          |
| Vladyslava Kovbasa   | requirements                                            |

- GitHub profiles are visible at https://dx.dev.dxm.digitalrealty.com after login.
- Vladyslava owns deployment/infra; it is used only for deployment and infra. We use **EasyDeploy** for now.

## Links

- EasyDeploy project: https://dev.easydeploy.digitalrealty.com/projects/ai-intake-portal?tab=collaborators
- Dev app: https://ai-intake-portal-dev.dev.easydeploy.digitalrealty.com
- MVP requirements: https://telxapp.atlassian.net/wiki/spaces/AFR/pages/7599817312/MVP+Requirements+for+AI+Intake+Portal
- Phase 1 architecture overview draft: https://telxapp.atlassian.net/wiki/x/IYBRxQE
- Figma — DLR AI Intake 2025/26: https://figma.com/design/0eYXvS235iMMefvqqzqPdc/DLR---AI-Intake----2025-26?node-id=0-1 (3 pages in DLR style with DLR components; menu in collapsed and expanded views).
- Figma — Digital Reality Portal Style Guide Components: https://www.figma.com/design/zIPsToPJhelfHIWusVCQYB/Digital-Reality---Portal-Style-Guide-Components--Copy-?node-id=74-24259&t=qe0o74HV2n0P6Y4m-1

## Phase I — Foundation & MVP

**Intake Experience**

- Unified intake portal
- Request creation form
- Request status dashboard
- Single request ID generation
- Basic submission workflows
- STEP Compliance Form Dynamic questionnaire 1.0

**Governance Workflow**

- Approval routing engine
- Architecture review workflow
- Manual assignment capability
- Business value collection 1.0

**User & Access Management**

- DIAM integration
- Simple RBAC model up to 3 roles

**Reporting**

- Intake volume dashboard
- Approval aging dashboard
- Request inventory dashboard
- Project Scope Summary Report

## Architecture / platform decisions

- The solution will be part of **EasyDeploy**, not the praxo repo.
- Possible reuse from praxo: agents and API access to their model; likely it will be **REW assist** instead.
- The praxo "demo" app exists only because that is where the POC was done; it could not be extended to the normal solution, hence this project.
- Frontend uses **Material UI components for React v9**.
- Only the data grid matches the GOM-customized component; its code and an `agents.md` file can be shared.
- Other elements (buttons, tabs, accordions, surface elements, cards) only need an extra style skin; global skins already exist for most.
- Rules will be created so AI does not invent components and instead reuses existing ones.
- Figma MCP connection can be used to port designs to the frontend if a dev license seat is available.
- DLR's Figma design system is unstructured with many old elements; MUI recolored in blue is used in practice.

## Roles & RBAC (aligned to DXM RBAC)

| Role                     | Permissions                                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Requestor**            | Create requests; view and edit own requests; respond to information requests; view own request status dashboard                                                             |
| **Reviewer**             | View assigned requests (full detail including STEP data); Approve, Reject, or Request Information; add comments and recommendations; view reviewer queue                    |
| **Administrator**        | All Reviewer permissions; configure routing rules; assign and reassign reviewers; manage user role mappings; view all requests across all business units; access audit logs |
| **Read-Only / Observer** | View request status and summary for assigned scope only; no create or action permissions                                                                                    |

Clarifications:

- "As a Governance Reviewer" = Reviewer; "As a Governance Administrator" = Administrator.
- Only **one Reviewer role** for now; different reviewer types (e.g. Architecture Reviewer) are deferred.
- Governance Lead, Governance Manager, Portfolio Manager, Governance Reviewer (Epic 6: Reporting) are all **Observers / read-only**.

## Intake flow / user stories

- Epic 1: Unified Intake Experience — single enterprise entry point for technology and AI-related requests, replacing multiple intake channels and generating a single request identifier tracked through its lifecycle.
- User flow: user accesses Intake Portal → selects "Create Request".
- User stories **1.2 and 4.1 cannot be merged**: 1.2 is generic input; 4.1 happens during the review process when business value is evaluated. They can be completed by different people.
- When the review process triggers the follow-up, it does not go back to the initial requestor; it is assigned based on the future-state process.

## Business value fields

**Section 2 — Expected Value**

| Field                | Type                                                                                 | Required |
| -------------------- | ------------------------------------------------------------------------------------ | -------- |
| Primary Value Driver | Dropdown (e.g. Cost Reduction, Revenue Growth, Risk Mitigation, Customer Experience) | Yes      |
| KPI Definition       | Text + structured KPI entry (see Epic 4)                                             | Yes      |
| Baseline Metric      | Numeric + unit                                                                       | Yes      |
| Target Metric        | Numeric + unit + target date                                                         | Yes      |

**Business Value Fields**

| Field               | Type                                                             | Required |
| ------------------- | ---------------------------------------------------------------- | -------- |
| Revenue Impact      | Dropdown (Increase / Protect / No Impact) + estimated $ value    | Yes      |
| Productivity Impact | Dropdown (High / Medium / Low / None) + FTE hours saved estimate | Yes      |
| Cost Reduction      | Estimated annual savings ($) + description                       | Yes      |
| Risk Reduction      | Dropdown (High / Medium / Low / None) + description              | Yes      |
| Customer Impact     | Dropdown (Positive / Neutral / Negative) + description           | Yes      |
| Strategic Alignment | Multi-select (active strategic pillars/themes)                   | Yes      |

## Scope decisions

- **No SmartSheets integration — descoped.**
- STEP process = incorporation of fields triggered by the initial answers.
- Migration of ideas already in SmartSheets: pending decision.
- Alternative proposed and accepted: an **AI agent reads the initial submission and, based on rules and guidelines for each area, generates a follow-up questionnaire**.

## Reference data — STEP submissions

Columns used in SmartSheets: `Row ID`, `Date Added Primary Column`, `Vendor Legal Name` (remaining columns cut off).

| Row ID  | Date Added | Primary Column                                           |
| ------- | ---------- | -------------------------------------------------------- |
| STEP.1  | 08/01/25   | Tur1 MISP (Blue Voyant)                                  |
| STEP.2  | 08/01/25   | Europe Uni Replacement – Network                         |
| STEP.3  | 08/01/25   | Domain Consolidation Phase 2                             |
| STEP.4  | 08/01/25   | Vulnerability Scanning                                   |
| STEP.5  | 08/01/25   | Okta Integration Cloud for HCM                           |
| STEP.6  | 08/01/25   | DSE-R Delivery for Servers (Spotlight)                   |
| …       |            | rows 7–13 not visible in screenshots                     |
| STEP.14 | 08/01/25   | Replacement of Gating Portal (Yard Construction Manager) |
| STEP.15 | 08/01/25   | MCIM Intelligent Buildings w Benchmarking                |
| STEP.16 | 08/01/25   | TRM                                                      |
| STEP.17 | 08/01/25   | NIS2 EMEA Compliance – EY Assessment                     |

## Reference documents

- **4. Intake portal prototype (updated 10-19)**
- **20261015 - AI Governance Project Compendium** (October 15, 2026)
- **Future-state process** — every AI request follows one path from BU ideation to measured value, with a named owner at each step.
