---
url: /review-queue
title: Review queue - Intake Portal
summary: >-
  Note: with the queue empty, the most productive path to reach actionable rows
  is to switch the account via **Your account → Local user → "Local Reviewer"**
  (or "Local Admin", who can act in any area)
related:
  - /review-queue?view=assigned
  - /review-queue?view=waiting
  - /review-queue?view=all
  - /review-queue?view=all&overdue=true
  - /review-queue?view=waiting&overdue=true
---
## FLOW: clear review queue filters and verify the full ordered queue returns

* Switch to the "All in my areas" tab to load the full baseline queue

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> The All in my areas view shows the unfiltered queue rows (Governance + Security Architecture, TSA-1226-00001..00005) that the cleared filters should restore.

* Open the Review area filter combobox to narrow the queue before clearing

```js
I.click({"role":"combobox","text":"Review area"}, 'main')
```

> The listbox exposes options including AI Council, CDO/AI, CRaaS, Compliance, Data Owner, Data Protection, Enterprise Architecture, Finance and Governance.

* Select Governance to narrow the queue to Governance-only rows

```js
I.click({"role":"option","text":"Governance"}, '[role="listbox"]')
```

> The queue now shows 5 Governance rows only and the "Clear filters" button becomes visible.

* Click Clear filters to return the queue to its default state

```js
I.click({"role":"button","text":"Clear filters"}, 'main')
```

> All five filter comboboxes (Review area, Status, Assignee, Priority, Request type) return to their empty placeholder value and the Overdue only switch is off. The queue shows 10 rows again (TSA-1226-00001..00005 across Governance and Security Architecture), all Medium priority, Submitted Dec 4, 2026, ordered by priority then submission/ID ascending.

## FLOW: filter the review queue to overdue only and verify the filter persists after reload

* Switch to the "All in my areas" tab to get a populated baseline queue before applying the overdue filter

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> The All in my areas view shows the queue rows that the Overdue only switch will filter.

* Turn on the Overdue only switch to filter the queue and add overdue=true to the address

```js
I.click({"role":"switch","text":"Overdue only"})
```

> The filter bar's Overdue only switch is checked; the address should include overdue=true.

* Reload the page to confirm the switch state and overdue=true persist

```js
I.refreshPage()
```

> After reload the URL includes overdue=true (for example /review-queue?view=all&overdue=true) and the Overdue only switch remains checked. If no overdue requests exist, the queue shows the empty state "No requests match these filters".

## FLOW: filter the review queue by request type Data Access and confirm only matching rows remain

* Switch to the "All in my areas" tab to get a populated baseline list before applying the filter

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> The baseline queue shows multiple rows with Data Access and other request types.

* Open the Request type filter combobox

```js
I.click({"role":"combobox","text":"Request type"}, 'main')
```

> The listbox exposes options: Any, AI Initiative, Data Access, System Integration, Technology Procurement.

* Select Data Access to filter the queue

```js
I.click({"role":"option","text":"Data Access"}, '[role="listbox"]')
```

> Every displayed queue row's Type cell reads "Data Access"; no rows show AI Initiative, System Integration or Technology Procurement. Caveat: the URL stays `/review-queue?view=all` with no request-type parameter, so assert on the combobox value and visible rows rather than the address.

## FLOW: filter the review queue by priority and confirm only matching rows remain

* Switch to the "All in my areas" tab to get a baseline list of requests with varied priorities

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> All in my areas view shows 10 rows; use it as the baseline before applying a priority filter.

* Open the Priority filter combobox

```js
I.click({"role":"combobox","text":"Priority"}, 'main')
```

> The listbox exposes High, Medium and Low options.

* Select Medium to match the priority seen on the baseline rows

```js
I.click({"role":"option","text":"Medium"}, '[role="listbox"]')
```

> After selecting, the Priority combobox shows "Medium" and every visible queue row's Priority cell reads "Medium"; no High or Low rows remain. Caveat: the URL stays `/review-queue?view=all` with no priority parameter, so assert on the combobox value and visible rows rather than the address.

---

## FLOW: filter the review queue by assignee "Me" and confirm only my rows remain

* Open the account menu to confirm which identity is active, since the Assignee = Me filter resolves against the current user

```js
I.click({"role":"button","text":"Your account"}, 'header')
```

> Account menu opens as "Local user" with identity-switch radios for Local Requester, Local Reviewer, Reviewer 2/3, Local Admin and Local Observer; Local Admin shows as currently checked.

* Close the account popover without switching identity

```js
I.pressKey("Escape")
```

> Menu dismisses and the main navigation returns (Home, My requests, Review queue, AI Council, All requests, Dashboards, Admin).

* Switch to the "All in my areas" tab to get a baseline of rows with varied assignees before filtering

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> Baseline: 10 rows — 4 Not assigned, 4 Local Reviewer, 2 Local Admin.

* Open the Assignee filter combobox

```js
I.click({"role":"combobox","text":"Assignee"}, 'main')
```

> Listbox exposes: Any (default selected), Me, Nobody, A person.

* Select the Me option

```js
I.click({"role":"option","text":"Me"}, '[role="listbox"]')
```

> Queue narrows to the 2 rows assigned to the current user (Local Admin); the Not assigned and Local Reviewer rows disappear. Verify via the combobox showing "Me" and every visible row's Assignee cell reading the current user. Caveat: the URL stays `/review-queue?view=all` with no assignee parameter, so the address does NOT reflect this filter — assert on the combobox value and the result rows instead.

---

## FLOW: filter the review queue by status and confirm non-matching rows are hidden

* Open the account menu and switch to Local Admin so the queue has rows

```js
I.click({"role":"button","text":"Your account"}, 'header')
```

> Account menu opens as "Local user" with identity-switch radios for Local Requester, Reviewer, Reviewer 2/3, Local Admin and Local Observer.

* Select Local Admin

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Admin navigation (All requests, Dashboards, Admin) appears and the Review queue now carries rows.

* Switch to the "All in my areas" tab to get a baseline of rows and their statuses before filtering

```js
I.click({"role":"tab","text":"All in my areas"}, '[role="tablist"]')
```

> Baseline: 10 rows with statuses Received, Under Review, Recommended, On Hold, Not Recommended — no Waiting rows present in the data.

* Open the Status filter combobox

```js
I.click({"role":"combobox","text":"Status"}, 'main')
```

> Listbox exposes all statuses: Waiting, Received, Under Review, Additional Info Needed, Recommended, Not Recommended, Not Applicable, On Hold, Overridden.

* Select the Waiting option

```js
I.click({"role":"option","text":"Waiting"}, '[role="listbox"]')
```

* Close the Status listbox and read the filtered results

```js
I.pressKey("Escape")
```

> Combobox shows "Waiting" selected and the results card shows the empty state "No requests match these filters" — the 4 previously listed Received rows are gone. Caveat: the URL never gains a status parameter (stays `/review-queue?view=all` or `?view=waiting`), so the address does NOT reflect the Status filter; assert on the combobox text and the result rows instead.

* Optionally switch to the "Waiting in my areas" tab to try to obtain real Waiting rows under the same filter

```js
I.click({"role":"tab","text":"Waiting in my areas"}, '[role="tablist"]')
```

> Even this tab's baseline rows report Status = Received, so the Waiting filter still yields zero rows — use the empty-state assertion rather than expecting matching rows to appear.

## FLOW: filter the review queue by review area and confirm only that area's rows display

* Open the account menu and switch to Local Admin, whose queue spans multiple review areas

```js
I.click({"role":"button","text":"Your account"}, 'header')
```

> Account menu opens as "Local user" and exposes identity-switch options including Local Admin.

* Select Local Admin

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Admin navigation links (All requests, Dashboards, Admin) appear; the queue now shows rows across review areas.

* Clear any existing filters to capture a baseline of all rows and their review areas

```js
I.click('button.MuiButton-text:has-text("Clear filters")')
```

> Review queue data grid appears with columns Request ID, Request name, Type, Business unit, Priority, Review area, Assignee, Status, Submitted, Due, Days open.

* Open the Review area filter combobox

```js
I.click({"role":"combobox","text":"Review area"}, 'main')
```

> Listbox shows the available areas, e.g. AI Council, Legal, Security Architecture, Governance.

* Pick Governance — an area that actually has rows — so the per-row assertion can be exercised

```js
I.click({"role":"option","text":"Governance"}, '[role="listbox"]')
```

* Close the dropdown and read the filtered results

```js
I.pressKey("Escape")
```

> Governance filter returns 5 rows, all with Review area = Governance; the Security Architecture rows from the unfiltered set are now hidden. Caveat: the URL never gains an area parameter (stays /review-queue?view=all), and filtering by Legal yields the empty state "No requests match these filters" because no Legal-area rows exist in the data.

## FLOW: assign a waiting review to yourself and verify it moved to assigned to me

* Open the account menu to confirm the current user before assigning

```js
I.click({"role":"button","text":"Your account"}, 'header')
```

> Account menu exposes role-switching options; current user confirmed as Local Reviewer.

* Close the account popover to return to the queue

```js
I.pressKey("Escape")
```

> Tabs include "Waiting in my areas" (selected) and "Assigned to me".

* Use the per-row "Assign to me" button on the waiting request (no row Actions menu exists in either wide table or phone card layout)

```js
I.click('Assign to me').at(1)
```

> No per-row Actions affordance exists on this queue; each row/card offers only a direct "Assign to me" button. Page then shows "Assigned to you" and the row leaves the Waiting list.

* Open the Assigned to me tab to confirm the request moved there

```js
I.click({"role":"tab","text":"Assigned to me"}, '[role="tablist"]')
```

> Grid lists TSA-1226-00004 with Assignee "Local Reviewer".

* Return to the Waiting in my areas tab to confirm the request is gone from that list

```js
I.click({"role":"tab","text":"Waiting in my areas"}, '[role="tablist"]')
```

> Only TSA-1226-00005 remains waiting; TSA-1226-00004 no longer appears.

---

## FLOW: assign a waiting review request to yourself and verify it in the assigned to me view

* Open the account menu to confirm the current user before assigning

```js
I.click({"role":"button","text":"Your account"}, 'header')
```

> Account menu exposes role-switching options; current user was Local Reviewer.

* Close the account popover to return to the queue

```js
I.pressKey("Escape")
```

> Tabs include "Waiting in my areas" (selected) and "Assigned to me".

* Click Assign to me on the waiting row

```js
I.click('button:has-text("Assign to me")').at(1)
```

> The page shows "Assigned to you" and the request disappears from Waiting in my areas.

* Open the Assigned to me tab to verify the request moved

```js
I.click({"role":"tab","text":"Assigned to me"}, '[role="tablist"]')
```

> The grid includes TSA-1226-00001 with Assignee "Local Reviewer".

---


