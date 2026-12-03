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
---
## FLOW: complete and submit an AI initiative request

* enter the request name and three narrative fields
```js
I.fillField({ role: 'textbox', text: 'Request name' }, 'AI Initiative Draft Autotest SpottySimilarPink239')
I.fillField({ role: 'textbox', text: 'Business Problem' }, 'Triage is manual and inconsistent.')
I.fillField({ role: 'textbox', text: 'Current State' }, 'Requests arrive by email and are assessed ad hoc.')
I.fillField({ role: 'textbox', text: 'Desired Outcome' }, 'A guided intake with consistent scoring and faster decisions.')
```
> Save draft becomes enabled; Request name tab flips to Complete.

* select audience, scale, and Business Unit Alignment via filtered autocomplete
```js
I.checkOption({ role: 'radio', text: 'My team' })
I.checkOption({ role: 'radio', text: '2 to 25' })
I.click({ role: 'combobox', text: 'Business Unit Alignment' })
I.type('Dig')
I.pressKey(['CommandOrControl', 'a'])
I.pressKey('Backspace')
I.pressKey('ArrowDown')
I.click({ role: 'option', text: 'QA DIB portal (DIB)' })
```
> Typing filters the list; Cmd+A + Backspace followed by ArrowDown opens the full listbox.

* choose primary value driver, enter Strategic Alignment, and fill revenue fields
```js
I.checkOption({ role: 'checkbox', text: 'Revenue Growth' }, '.MuiCard-root:has-text("Primary Value Driver")')
I.fillField({ role: 'textbox', text: 'Strategic Alignment' }, 'AI intake reduces manual triage effort and improves decision speed.')
I.checkOption({ role: 'radio', text: 'Increase' }, '.MuiCard-root:has-text("Primary Value Driver")')
I.fillField({ role: 'spinbutton', text: 'Estimated revenue value' }, '150000')
```
> Revenue Impact radiogroup and Estimated revenue value spinbutton appear; Business Value flips to Complete.

* add a KPI, fill values, blur the section, then set target date and owner
```js
I.click({ role: 'button', text: 'Add KPI' })
I.fillField({ role: 'textbox', text: 'Metric Name' }, 'Request triage turnaround')
I.fillField({ role: 'spinbutton', text: 'Baseline Value' }, '10')
I.fillField({ role: 'spinbutton', text: 'Target Value' }, '100')
I.fillField({ role: 'textbox', text: 'Unit' }, 'days')
I.click('h3[tabindex="-1"]')
I.fillField({ role: 'spinbutton', text: 'Month' }, '12')
I.fillField({ role: 'spinbutton', text: 'Day' }, '31')
I.fillField({ role: 'spinbutton', text: 'Year' }, '2026')
I.fillField({ role: 'textbox', text: 'Measurement Method' }, 'Automated intake timestamps compared month over month.')
I.click({ role: 'combobox', text: 'Metric Owner' })
I.type('a')
I.type('adm')
I.click({ role: 'option', text: 'Local Admin (local-admin@example.com)' })
```
> Add KPI reveals Metric Name, Baseline Value, Target Value, Unit, date picker and Remove entry 1; blurring Unit re-evaluates completeness.

* answer feasibility, reuse, risk, funding, timeline, and AI type
```js
const risk = label => `//div[contains(@class,'MuiFormControl-root')][.//label[contains(.,'${label}')]]//input[@value='false']`
const start = "//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'Start date')]]"
const end = "//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'End date')]]"
I.checkOption('input[type="radio"][value="false"]')
I.checkOption('input[type="radio"][value="PARTLY"]')
I.fillField({ role: 'textbox', text: 'Existing Reuse Opportunities' }, 'Existing internal triage assistants were reviewed.')
I.checkOption(risk('cross-border'))
I.checkOption(risk('Third-Party Involvement'))
I.checkOption({ role: 'checkbox', text: 'GDPR' })
I.checkOption(risk('sensitive areas'))
I.checkOption({ role: 'radio', text: 'OpEx' })
I.checkOption({ role: 'radio', text: 'BU budget' })
I.fillField({ role: 'textbox', text: 'Cost center' }, 'CC-4821')
I.fillField({ role: 'spinbutton', text: 'Estimated annual cost, Minimum' }, '10000')
I.fillField({ role: 'spinbutton', text: 'Estimated annual cost, Maximum' }, '50000')
I.checkOption({ role: 'radio', text: 'Capped' })
I.fillField(start + "//span[@aria-label='Month']", '01')
I.fillField(start + "//span[@aria-label='Day']", '15')
I.fillField(start + "//span[@aria-label='Year']", '2026')
I.fillField(end + "//span[@aria-label='Month']", '06')
I.fillField(end + "//span[@aria-label='Day']", '30')
I.fillField(end + "//span[@aria-label='Year']", '2026')
I.checkOption({ role: 'radio', text: 'Generative' })
```
> Label-scoped MuiFormControl-root XPath hits the correct risk radios; label-scoped MuiPickersTextField-root keeps start and end dates separate; New AI solution flips to Complete.

* open Review and submit and submit the request
```js
I.click({ role: 'tab', text: 'Review and submit' })
I.click({ role: 'button', text: 'Submit request' })
```
> Review shows request name, Business Problem, Revenue Growth with 150,000 $, and the KPI; submit navigates to "Request submitted - Intake Portal".

---

## FLOW: save an AI initiative draft

* enter the request name
```js
I.fillField({ role: 'textbox', text: 'Request name' }, 'AI Initiative Draft Autotest UnfortunateStrategicBrown331')
```
> Save draft becomes enabled; Request name tab flips to Complete.

* click Save draft
```js
I.click({ role: 'button', text: 'Save draft' })
```
> The draft summary no longer shows "Not saved yet"; Save draft returns to disabled idle.
