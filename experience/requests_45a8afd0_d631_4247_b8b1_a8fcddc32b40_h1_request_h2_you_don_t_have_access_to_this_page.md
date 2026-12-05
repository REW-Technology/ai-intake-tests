---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
related:
  - /requests
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667
  - /my-requests
  - /review-queue
  - /search?q=45a8afd0
  - /search?q=TSA
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667?tab=reviews
  - /admin
  - /review-areas/ai-council
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scopeReport
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667?tab=informationRequests
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=reviews
  - /review-queue?view=all
  - /search?q=AI
  - /admin/configuration
  - /
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scores
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1/scores/ai-council/brief
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scores&area=ai-council
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a?tab=scopeReport
  - /blank
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=history
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=informationRequests
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a?tab=history
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a?tab=reviews
mergedFrom:
  - /requests/45a8afd0-d631-4247-b8b1-a8fcddc32b40
---
## FLOW: review a request: mark an area not applicable and score AI Council

* Switch to Local Admin and open request from Review queue
```js
I.click({"role":"button","text":"Your account"}, '.MuiToolbar-root')
I.click('//li[@role="menuitemradio"][normalize-space(.)="Local Admin"]')
I.click({"role":"link","text":"Review queue"}, 'nav[aria-label="Main menu"]')
I.click({"role":"link","text":"[test] Seed Under review — 20261204T150422Z, TSA-1226-00001"}, '[role="grid"]')
```
> Account popover lists roles; Admin nav shows All requests, Dashboards, Admin. Request opens with Reviews tab; area cards show Not Applicable actions.

* Mark Security Architecture not applicable
```js
I.click({"role":"tab","text":"Reviews"})
I.click({"role":"button","text":"Not Applicable"}, 'div[class*="MuiPaper-outlined"]:has-text("Security Architecture")')
I.fillField({"role":"textbox","text":"Comment"}, 'Not applicable — Security Architecture does not apply to this request (FashionableTinyApricot179).', 'div[role="dialog"]')
I.click({"role":"button","text":"Mark not applicable"}, 'div[role="dialog"]')
```
> Dialog has area, Comment textbox, Cancel, Mark not applicable; card shows NOT APPLICABLE after submit.

* Add AI Council review area
```js
I.click({"role":"button","text":"Add reviewer"}, 'aside')
I.click({"role":"combobox","text":"Review area"}, '[role="dialog"]')
I.click({"role":"option","text":"AI Council"})
I.fillField('Reason', 'Adding AI Council review area to enable scoring check RaspyIllIndigo624', '.MuiDialog-root')
I.click({"role":"button","text":"Save"}, '.MuiDialog-root')
```
> Add reviewer dialog has Review area, Stage, SLA, Blocking/Advisory, Reason, Save; AI Council enabled.

* Switch to Local Reviewer and open Scores
```js
I.click({"role":"button","text":"Your account"}, '.MuiToolbar-root')
I.click('//li[@role="menuitemradio"][contains(.,"Local Reviewer")][1]')
I.click({"role":"tab","text":"Scores"}, '[role="tablist"]')
```
> Scores tab appears for AI Council after reviewer assignment.

* Score and confirm all criteria
```js
I.checkOption('[role="radiogroup"][aria-label="Score for Strategic alignment to the core business"] input[value="3"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Revenue"] input[value="3"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Productivity and cost savings"] input[value="2"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Scale and reuse"] input[value="3"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Technical viability"] input[value="3"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Data availability"] input[value="3"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Resource intensity"] input[value="2"]')
I.checkOption('[role="radiogroup"][aria-label="Score for Implementation timeline"] input[value="2"]')
I.click("//div[contains(@class,'MuiCard-root')][.//*[contains(text(),'Strategic alignment')]]//button[normalize-space(.)='Confirm']").at(1)
I.click("//div[@role='radiogroup'][@aria-label='Score for Revenue']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Productivity and cost savings']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Scale and reuse']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Technical viability']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Data availability']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Resource intensity']/following::button[normalize-space(.)='Confirm'][1]")
I.click("//div[@role='radiogroup'][@aria-label='Score for Implementation timeline']/following::button[normalize-space(.)='Confirm'][1]")
```
> Radiogroups per criterion; Confirm follows each; confirmed scores update Expected value and Feasibility.

* Open and return from Council brief
```js
I.click({"role":"link","text":"Council brief"})
I.click({"role":"link","text":"Back to the scores"})
```
> Brief link enables after scores confirmed; Back to the scores returns to Scores tab.

---

## FLOW: open a request's Reviews tab via global search

* Search by TSA prefix and open Reviews
```js
I.click({"role":"searchbox","text":"Search requests"}, 'header')
I.fillField('form[role="search"] input[type="search"]', 'TSA')
I.pressKey('Enter')
I.click({"role":"link","text":"[test] Seed Under review 2 — 20261204T150422Z, TSA-1226-00005"}, '[role="grid"][aria-label="Search results"]')
I.click({"role":"tab","text":"Reviews"}, '[role="tablist"]')
```
> Results grid links open request detail; Reviews lists stage/areas with status and due date.
