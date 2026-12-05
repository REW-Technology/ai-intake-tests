# DLR Intake Portal — actual requirements

How the DLR Intake Portal works now, as built in the `ai-intake` repository. One page per feature, describing
observable behavior; disagreements between the code and the repo's own claims (docs, comments, configs, tests) are
listed under `mismatches/`.

- **Source:** `REW-Technology/ai-intake` (local checkout `../ai-intake`)
- **Baseline commit:** `581b0b7c4f7c875f049cf3a89cb622010fc95f3a`
- **Built:** 2026-12-04
- **Mode:** build

The DLR Intake Portal is an internal web application where DLR teams and BPO partners submit requests (ideas for new
features and requests for tools). A request gets a Request ID, goes through the STEP compliance questions when they
apply, is reviewed by the right review areas in parallel, is scored by the AI Council, and is tracked to a decision.
Administrators configure forms, STEP sets, routing, SLAs, review areas, scoring models and reference data without a
code release; Administrators and Observers see reporting; Reviewers work from a review queue.

## Folders

| Path | Purpose |
| --- | --- |
| [`features/`](features/README.md) | Feature pages, one per catalog feature, grouped by area. |
| [`features/.catalog/`](features/.catalog/README.md) | Internal code catalog: the feature tree, the domain terms, and each feature's implementation files and tests. |
| [`mismatches/`](mismatches/README.md) | Every place where the running code disagrees with a claim about it (docs, comments, configs, tests). |

## Areas

| Area | Covers |
| --- | --- |
| [`access-and-identity`](features/access-and-identity/README.md) | Sign-in, session, roles, user menu, sign-out, no-portal-access. |
| [`request-intake`](features/request-intake/README.md) | Home, request form, STEP, business value and KPIs, review and submit, submitted page, My requests, edit, relaunch, withdraw, attachments. |
| [`review-workflow`](features/review-workflow/README.md) | Review queue, request detail, reviewer actions, information requests, override, manual assignment, priority, routing, statuses. |
| [`browse-and-search`](features/browse-and-search/README.md) | All requests, Observer summary, search. |
| [`notifications`](features/notifications/README.md) | In-portal notifications and email delivery. |
| [`reporting`](features/reporting/README.md) | Intake volume, approval aging, request inventory, scope summary report, review areas dashboard, visualisation standards. |
| [`ai-council-scoring`](features/ai-council-scoring/README.md) | Score sheets, AI-drafted scores, council notes, council brief, scoring session. |
| [`administration`](features/administration/README.md) | Admin landing, configuration releases and editing, reference data, role mappings, escalation users, admin users, audit log, email outbox, job health. |
| [`platform-shell`](features/platform-shell/README.md) | App shell and navigation, visual rules, system pages, accessibility. |

## Reading order

Start with the area README for the flow you need. Each feature page gives a short description and a list of behaviors in
the present tense. Every catalog feature has exactly one feature page; the implementation files and tests are in the
matching `.catalog` YAML.
