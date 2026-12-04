---
url: /drafts/new?type=ai-initiative
title: Request form - Intake Portal
related:
  - /drafts/363d9258-2f2b-41f1-a6d6-133a6a209fde?section=problem-description
  - /drafts/363d9258-2f2b-41f1-a6d6-133a6a209fde?section=title
  - /drafts/dce264b8-9afe-4436-830b-9f6f9a0b6c82?section=title
  - /drafts/d0c56b6d-0f04-44ef-ac18-87c1f9938944?section=title
  - /drafts/new?type=ai-initiative&section=business-value
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=problem-description
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=business-value
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=kpi-definition
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=feasibility
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=systems-involved
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=data-dependencies
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=existing-reuse-check
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=risk-assessment
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=funding-information
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276?section=new-ai-solution
  - /drafts/3583934a-58a0-4e17-9308-2ccd0185e276/review
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276/submitted
summary: >-
  Header card identifying what is being created and exposing persistence state.
  Contains the request‑type title **AI Initiative**, a **Draft** chip and the
  status text **"Not saved yet"**. The only cont
---
## FLOW: create and submit an AI initiative request

* fill request narratives
```js
const t = text => ({role:'textbox', text})
const r = text => ({role:'radio', text})
const s = text => ({role:'spinbutton', text})
;[['Request name','AI Initiative Draft Autotest SpottySimilarPink239'],['Business Problem','Triage is manual and inconsistent.'],['Current State','Requests arrive by email and are assessed ad hoc.'],['Desired Outcome','A guided intake with consistent scoring and faster decisions.']].forEach(([k,v])=>I.fillField(t(k),v))
```
> Save draft enables; Request name tab completes.

* choose audience, scale, and business unit
```js
I.checkOption(r('My team'))
I.checkOption(r('2 to 25'))
I.click({role:'combobox',text:'Business Unit Alignment'})
I.type('Dig')
I.pressKey(['CommandOrControl','a'])
I.pressKey('Backspace')
I.pressKey('ArrowDown')
I.click({role:'option',text:'QA DIB portal (DIB)'})
```
> Typing filters; Cmd+A/Backspace/ArrowDown reopens listbox.

* set value driver, strategic alignment, revenue
```js
I.checkOption({role:'checkbox',text:'Revenue Growth'}, '.MuiCard-root:has-text("Primary Value Driver")')
I.fillField(t('Strategic Alignment'),'AI intake reduces manual triage effort and improves decision speed.')
I.checkOption(r('Increase'), '.MuiCard-root:has-text("Primary Value Driver")')
I.fillField(s('Estimated revenue value'),'150000')
```
> Revenue radiogroup/spinbutton appear; Business Value completes.

* add KPI and owner
```js
I.click({role:'button',text:'Add KPI'})
;[['Metric Name','Request triage turnaround'],['Unit','days'],['Measurement Method','Automated intake timestamps compared month over month.']].forEach(([k,v])=>I.fillField(t(k),v))
I.fillField(s('Baseline Value'),'10')
I.fillField(s('Target Value'),'100')
I.click('h3[tabindex="-1"]')
I.fillField(s('Month'),'12')
I.fillField(s('Day'),'31')
I.fillField(s('Year'),'2026')
I.click({role:'combobox',text:'Metric Owner'})
I.type('a')
I.type('adm')
I.click({role:'option',text:'Local Admin (local-admin@example.com)'})
```
> Add KPI reveals metric fields, date picker, Remove entry 1; blurring Unit re-evaluates completeness.

* answer feasibility, risk, funding, dates, AI type
```js
const risk = label => `//div[contains(@class,'MuiFormControl-root')][.//label[contains(.,'${label}')]]//input[@value='false']`
const start = "//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'Start date')]]"
const end = "//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'End date')]]"
I.checkOption('input[type="radio"][value="false"]')
I.checkOption('input[type="radio"][value="PARTLY"]')
I.fillField(t('Existing Reuse Opportunities'),'Existing internal triage assistants were reviewed.')
I.checkOption(risk('cross-border'))
I.checkOption(risk('Third-Party Involvement'))
I.checkOption({role:'checkbox',text:'GDPR'})
I.checkOption(risk('sensitive areas'))
I.checkOption(r('OpEx'))
I.checkOption(r('BU budget'))
I.fillField(t('Cost center'),'CC-4821')
I.fillField(s('Estimated annual cost, Minimum'),'10000')
I.fillField(s('Estimated annual cost, Maximum'),'50000')
I.checkOption(r('Capped'))
I.fillField(start + "//span[@aria-label='Month']",'01')
I.fillField(start + "//span[@aria-label='Day']",'15')
I.fillField(start + "//span[@aria-label='Year']",'2026')
I.fillField(end + "//span[@aria-label='Month']",'06')
I.fillField(end + "//span[@aria-label='Day']",'30')
I.fillField(end + "//span[@aria-label='Year']",'2026')
I.checkOption(r('Generative'))
```
> Label-scoped MuiFormControl-root targets risk radios; label-scoped MuiPickersTextField-root separates dates; New AI solution completes.

* review and submit
```js
I.click({role:'tab',text:'Review and submit'})
I.click({role:'button',text:'Submit request'})
```
> Review shows request name, Business Problem, Revenue Growth with 150,000 $, and KPI; submit navigates to "Request submitted - Intake Portal".

---

## FLOW: save an AI initiative draft

* enter the request name
```js
I.fillField({role:'textbox',text:'Request name'},'AI Initiative Draft Autotest UnfortunateStrategicBrown331')
```
> Save draft enables; Request name tab completes.

* click Save draft
```js
I.click({role:'button',text:'Save draft'})
```
> Draft summary no longer shows "Not saved yet"; Save draft returns to disabled idle.
