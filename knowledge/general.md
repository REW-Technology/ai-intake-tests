---
url: '*'
title: 'AI Intake Portal - environment, accounts and page map'
---

# Local environment

- Fake users, no passwords. Switch users from the account menu: the button labelled **"Your account"** (test id `user-menu`) at the **top right** of the top bar. A popover opens with a **"Local user"** section; each user is a `menuitemradio`. Clicking a user reloads the page as that user. No login screen, no password.
- Data is disposable test data. It is OK to create, edit, save, submit, review and approve/reject requests, change configuration, etc.
- This is a React SPA on `http://127.0.0.1:5173`; the backend is on `:8080` behind the Vite proxy.

# Switching accounts (do this to reach role-gated pages)

**Exploration procedure — follow it during the run:**
1. To reach a page only another role can see, open the account menu: click the icon button **"Your account"** at the top right (test id `user-menu`).
2. The popover is a dialog named **"Your account"**. Scroll to the **"Local user"** heading; below it is a list of `menuitemradio` items.
3. Click the menu item whose visible text is the role you need (e.g. **"Local Admin"**, **"Local Reviewer"**, **"Local Observer"**, **"Local Requester"**). The app reloads and signs you in as that user.
4. Re-open "Your account" and confirm the name at the top of the dialog matches the chosen user before continuing.
5. Explore the pages listed for that role below, then switch to the next role. Visit every page for every role at least once.

The menu lists exactly these five users. Switch to the right user BEFORE opening a page that needs that role, otherwise you get **No access**:

| Switcher name   | Roles                                                     | Use it to test |
|-----------------|-----------------------------------------------------------|----------------|
| Local Requester | REQUESTOR                                                 | Home, My requests, start a request (all request types), draft save/reopen, Review and submit, request detail, edit answers, relaunch, search, notifications |
| Local Reviewer  | REVIEWER (Legal, Security & Architecture, AI Council)     | Review queue, request detail review actions (Request information, reply, recommend / not recommend / not applicable), Scores tab, Council brief, Review areas dashboard, Scope Summary Report |
| Local Reviewer 2| REVIEWER (Legal only)                                     | Second Legal reviewer, delegation, round/stage behaviour |
| Local Admin     | ADMINISTRATOR                                             | Admin screens (Configuration, Access, Business units, Audit log, Email outbox), Review queue, All requests, Dashboards (Intake volume, Approval aging, Request inventory, Review areas), add/reassign/delegate/escalate, set priority |
| Local Observer  | OBSERVER (enterprise scope)                               | All requests (summary-only list), Request summary, Dashboards: Intake volume, Request inventory (NOT Approval aging), no editing |

Notes:
- Every local user is also a Requestor, so all users can start and see their own requests.
- `Local Reviewer` holds Legal + Security & Architecture + AI Council; `Local Reviewer 2` is Legal only (used to test Delegate).
- `Local Admin` is the only user allowed on `/admin*` and on `/dashboards/approval-aging`.
- `Local Observer` must NOT see admin screens, Approval aging, or edit actions.

# Page map (test all of these)

Requester:
- `/` Home (Your requests, Your reviews, Notifications region)
- `/my-requests` My requests
- `/drafts/:draftId` request form (new + saved draft), `/drafts/:draftId/review` Review and submit, `/requests/:id/submitted`
- `/requests/:requestId` request detail (tabs by role), `/requests/:id/edit` Edit answers, `/requests/:id/relaunch`
- `/search`, `/notifications`

Reviewer / Admin:
- `/review-queue` Review queue
- `/requests/:requestId/scores/:area/brief` Council brief

Administrator and/or Observer:
- `/requests` All requests
- `/dashboards/intake-volume`, `/dashboards/request-inventory` (Admin + Observer), `/dashboards/approval-aging` (Admin only), `/dashboards/review-areas/:areaKey?` (Admin + Reviewer)

Admin only:
- `/admin` (cards) and `/admin/configuration`, `/admin/configuration/draft`, `/admin/configuration/older-releases`, `/admin/access`, `/admin/business-units`, `/admin/audit-log`, `/admin/email-outbox`

# Known not-yet-ready (do NOT report these as bugs)

- Admin Configuration sub-items that are still being finalized: Request types, Form sections, STEP questions, Routing rules, Stages. Other admin configuration (settings, SLA policies, review areas, scoring weights, releases/publish) is testable.
