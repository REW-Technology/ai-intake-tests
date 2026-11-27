> Source: [AI Intake Portal: QA access and testing](https://telxapp.atlassian.net/wiki/spaces/AER/pages/7669841945/AI+Intake+Portal+QA+access+and+testing) — Confluence, space AER, page 7669841945, version 2, saved 2026-11-26.

# AI Intake Portal: QA access and testing

**Owner:** Tiago (REW Technology) · **Last updated:** 24 November 2026 · **Environment:** Dev

This page is for the people testing the AI Intake Portal. It covers access, test users, roles, features, and how to report a bug.

## 1. At a glance

|  |  |
| --- | --- |
| **Dev URL** | [https://ai-intake-portal-dev.dev.easydeploy.digitalrealty.com](https://ai-intake-portal-dev.dev.easydeploy.digitalrealty.com) |
| **Prod URL** | Not open for testing |
| **Network** | Corporate network only. Off the network, the page does not load |
| **Sign-in** | DXM single sign-on, through EasyDeploy's sign-in page |
| **Test users** | Section 4. Passwords are never on this page: ask Tiago |
| **Report a bug** | GitHub Issues on DLR's portal repository (section 9) |
| **Questions** | Tiago |

## 2. Key dates

| Date | What |
| --- | --- |
| Now to 4 Dec | QA on Dev while features are still added (section 7) |
| 4 Dec | Feature-complete (MVP) |
| 7 to 15 Dec | DLR user testing on Dev |
| 18 Dec | MVP for validation with DLR |

## 3. Before you start

1. **Be on the corporate network.** Dev is not reachable from the internet. From outside DLR, work from a DLR PC or virtual desktop or VPN.
2. **Get your test user and password from Tiago.** 
3. **Admin users are added upon request in EasyDeploy.** Tiago adds admin users using @digitalrealty.com domain.
4. **Emails are off by default.** For QA emails are off. This is a configuration. An admin can see emails on the pending list. Tiago can reactivate emails.
5. **Use a separate browser profile, or a private window, per test user.** All tabs of one browser share the same sign-in, so signing in as a second user there replaces the first.
6. **Check your roles.** Open the user menu (top right). It lists your name, email, roles and review areas. If they look wrong, tell Tiago before you test.

## 4. Test users

All test users share one REW mailbox, `aiintake.test@rewtechnology.com`. Each user is a "plus" address of it, so every email the portal sends to a test user lands in that one mailbox. Ask Tiago for access to it.

| User name | Email | Role | Review areas |
| --- | --- | --- | --- |
| aiintake.test.requester1 | aiintake.test+requester1@mkcwb.onmicrosoft.com | Requester | None |
| aiintake.test.requester2 | aiintake.test+requester2@mkcwb.onmicrosoft.com | Requester | None |
| aiintake.test.reviewer.tech | aiintake.test+reviewer.tech@mkcwb.onmicrosoft.com | Reviewer | Enterprise Architecture, Security Architecture, Integration |
| aiintake.test.reviewer.legal | aiintake.test+reviewer.legal@mkcwb.onmicrosoft.com | Reviewer | Legal, Privacy, Data Protection, Compliance |
| aiintake.test.reviewer.finance | aiintake.test+reviewer.finance@mkcwb.onmicrosoft.com | Reviewer | Finance, Procurement, AI Council, CDO/AI |
| aiintake.test.reviewer.governance | aiintake.test+reviewer.governance@mkcwb.onmicrosoft.com | Reviewer | Governance, CRaaS, Data Owner, Legal |
| aiintake.test.observer | aiintake.test+observer@mkcwb.onmicrosoft.com | Observer | All business units |
| aiintake.test.norole | aiintake.test+norole@mkcwb.onmicrosoft.com | None | None |
| **[QA admin user name: your own DLR account]** | **[email]** | Administrator | All areas |

**Passwords:** ask Tiago. Never write a password on this page, in a GitHub issue or in a chat channel.

What each user is for:

- **Requester 1 and 2.** Submit requests. Two of them, so you can check that one requester never sees the other's requests.
- **The four reviewers.** Together they cover all 14 review areas. Legal has two reviewers (legal and governance), so you can test reassign and delegate.
- **Observer.** Read-only view of requests across all business units.
- **No role.** On Dev every signed-in user can submit, so this user behaves like a requester. It is kept for the "no access to the portal" check, which needs a Dev setting changed first. Ask Tiago before you use it.
- **QA admin.** Everything, including the admin screens.

Roles come from DXM attributes, for example `aiintake:reviewer:legal`. Tiago grants them in DXM. A role change shows in the portal within about a minute.

## 5. What the portal is

The AI Intake Portal is one place where DLR teams and BPO partners submit requests: ideas for new features, new tools and new AI uses. It replaces the STEP form and list in Smartsheet.

A request goes through these steps:

1. **Submit.** The requester picks a request type and fills in one form. The form adapts to the answers. When an answer needs a compliance review, the STEP questions for it appear, with the reason.
2. **Request ID.** On submit, the request gets an ID like `FIN-1126-00142`: business unit code, month and year, and a number.
3. **Routing.** The portal decides which review areas must review the request, from the answers and the configured rules.
4. **Reviews.** Each review area reviews in parallel. A reviewer records **Recommend** or **Not recommend**, or asks the requester for information.
5. **Outcome.** When every required area recommends, the request is **Approved** automatically. Nobody approves at the end. One **Not recommend** rejects the request at once.
6. **After a rejection.** An administrator can override the Not recommend with a reason, or the requester can update the request and resubmit it. A resubmit keeps the Request ID and starts a new round of reviews.

Everything is recorded in an audit log: who did what, when, and why.

## 6. Roles

A person can have several roles. The portal shows only what a role allows, and the server checks every action again.

### Requester

Every signed-in user on Dev.

- Create a request, save it as a draft, and continue it later. Drafts save automatically.
- Submit, and follow the status on Home and My requests.
- Reply to a reviewer's question, with files.
- Edit answers while the request is a draft, waiting for information, or rejected.
- Update and resubmit a rejected request.
- Withdraw a request. Delete a draft.
- Sees reviewer comments only on information requests, Not recommend reasons and added recommendations.

### Reviewer

Belongs to one or more review areas.

- Everything a requester can do.
- **Review queue:** requests waiting in their areas, assigned to them, or all in their areas.
- Assign a review to themselves.
- Act on a review with a required comment: **Recommend**, **Not recommend**, **Request Information**, **Add Recommendation**, **Not Applicable**.
- See the full request: answers, STEP answers, files, other reviews, history.

### Administrator

- Everything a reviewer can do, in every area, without being assigned.
- **All requests**, with filters and CSV export.
- **Needs attention** on Home: requests without reviewers, requests that asked for an administrator, recent rejections.
- Override a Not recommend, with a reason.
- **Override and submit** a draft whose requester could not answer a STEP question.
- Manage a review: reassign, delegate, add a reviewer, escalate, set priority. Each needs a reason.
- **Admin screens:** Access (role mappings, users, escalation contacts), business units and working-day calendar, audit log, email outbox.

### Observer

- Read-only. Sees a short summary of each request in their scope: name, Request ID, status, business unit, value drivers and decision status.
- Never sees answers, files, comments or reports.
- Can still submit their own requests.
- The Observer's request list and dashboards arrive with reporting (section 7).

### No role

On Prod, a person with no role sees "You don't have access to the AI Intake Portal" and a Sign out button. On Dev this only happens with a setting changed (section 4).

## 7. Features

### Ready to test on Dev

| Area | What to test |
| --- | --- |
| Home | Request types to start from. "Your requests" with what needs your input. "Your reviews" counts for reviewers. "Needs attention" and warnings for administrators |
| Request form | Sections in a side list, jump between them. Required fields. Help texts. STEP questions that appear with their reason. Business value fields per value driver. KPIs. File attachments. Auto-save |
| Review and submit | Summary of all answers. List of what is still missing. Submit. "Ask an administrator" when a STEP question can't be answered |
| My requests | Questions waiting for a reply, answered in place. Table with tabs by request type, filters, status chips |
| Request detail | Details, Reviews, Information requests, Attachments and History tabs, by role. Actions panel with only the actions you can take now |
| Review queue | Three tabs. Filters, "Overdue only". Assign to me |
| Reviewer actions | Recommend, Not recommend, Request Information, Add Recommendation, Not Applicable |
| Rejection | Rejected at once, other reviews on hold. Administrator override. Requester update and resubmit (new round, same ID). Withdraw |
| Administrator actions | Reassign, delegate, add reviewer, escalate, set priority, override and submit |
| SLAs | Due dates in working days, overdue marks, reminders, automatic escalation. The clock pauses while waiting for information |
| Notifications | Bell with unread count, notifications page, emails |
| Search | A full Request ID opens the request. Other text searches names and IDs |
| Admin | Access, business units and calendar, audit log with export, email outbox |
| Sign-in and sign-out | Sign out from the user menu. A session that ended while a page was open |
| Phone and tablet | Lists become cards, the menu becomes a drawer, the form shows one section at a time. Admin screens ask for a laptop or tablet |

### Coming by 4 December

Don't log these as missing.

- **Visual update** on every screen: capital labels on buttons, chips and tabs; chips with an outline; overdue as a chip; no underlined links; "EXPORT" buttons.
- **Dashboards:** Intake volume, Approval aging (administrators only), Request inventory. Filters, CSV export.
- **Observer view:** the request list and Request Summary.
- **Scope Summary Report:** a PDF per request for reviewers and administrators.
- **Admin configuration screens:** request types, form sections, STEP questions, routing rules, stages, review areas, SLA policies. The scope is being finalized.

### Later

- Review area scoring and dashboards, starting with the AI Council.

## 8. How Dev behaves

- **Dev is a test environment.** Data can be reset without notice.
- **No real data.** Don't enter confidential DLR information or personal data, and don't upload real documents. Use made-up names and dummy files.
- **Business units on Dev:** FIN (Finance), OPR (Operations), CDO (Corporate Data Office). DLR's real list comes before go-live.
- **Emails** go only to allowed domains on Dev. Test users' emails land in the shared REW mailbox. An email can take up to 5 minutes. An email that can't be sent within 24 hours is dropped, not sent late. Administrators see every email in Admin, Email outbox. By default email sending is off.
- **Roles** change in the portal within about a minute of a change in DXM.
- **Sign-out** sends you to the sign-in page. A DLR user may be signed straight back in by single sign-on.
- **SLAs on Dev:** every review area has the same policy: first response within 5 working days, decision within 22 working days.
- **SLA checks take time.** Due dates count working days. To test overdue and escalation without waiting, ask Tiago for a request that is already late.

### Things to check in every test

- A user never sees a request, button or menu item their role doesn't allow. Opening a page you shouldn't see shows "No access".
- Every action that needs a reason refuses to save without one.
- The History tab and the audit log show who did what.
- Keyboard: every action works without a mouse.

## 9. Report a bug

Report bugs as **GitHub Issues** on DLR's portal repository: **[repository link: Tiago to fill in]**.

One issue per bug. Include:

| Field | Example |
| --- | --- |
| **Title** | Short and specific: "Review queue: Overdue only shows closed reviews" |
| **Request ID** | `FIN-1126-00012`, or "draft" |
| **Test user** | aiintake.test.reviewer.legal |
| **When** | Date, time and your time zone |
| **Page** | Review queue, or the page address |
| **Steps** | Numbered, from sign-in, so someone else can repeat them |
| **Expected** | What should have happened |
| **Actual** | What happened, with the exact error text |
| **Screenshot** | Attach one. Blank out anything sensitive |
| **Browser and device** | Edge on Windows, laptop |
| **Severity** | Blocker, Major, Minor or Cosmetic (below) |

| Severity | Meaning |
| --- | --- |
| Blocker | You can't continue the test, or data is wrong or lost, or someone sees what they shouldn't |
| Major | A feature doesn't work, and there is a hard workaround or none |
| Minor | A feature works with an easy workaround |
| Cosmetic | Wording, layout or color |

Never put a password, real personal data or confidential DLR information in an issue.

During DLR user testing (7 to 15 Dec), DLR marks the issues that must be fixed before go-live.

## 10. Words used in the portal

| Word | Meaning |
| --- | --- |
| Request | What a team or BPO submits. Used everywhere instead of "submission" or "intake" |
| Request ID | The ID a request gets on submit, for example `FIN-1126-00142` |
| Request type | The kind of request, picked on Home |
| Review area | A team that reviews requests, for example Legal or Security Architecture |
| STEP | DLR's compliance review for new suppliers, technology, integrations and data. Its questions appear in the form when an answer needs them |
| Recommend / Not recommend | What a reviewer records. Reviewers recommend, they don't approve |
| Round | One full set of reviews. A resubmit starts a new round |
| On Hold | A review paused because another area did not recommend the request |
| Overridden | A Not recommend an administrator set aside, with a reason |
| Request Summary | The short view Observers get |
| Scope Summary Report | The full PDF report per request, for reviewers and administrators |
