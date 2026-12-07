---
url: '~/drafts/[0-9a-f-]+\?section=[^&]+~'
title: Request form - Intake Portal
mergedFrom:
  - /drafts/709969ca-ba12-4fad-9cba-4e48fbfca1ba?section=business-value
  - /drafts/709969ca-ba12-4fad-9cba-4e48fbfca1ba?section=title
---
## ACTION: select a business value driver checkbox to reveal its dependent fields

Solution: Use the checkbox role and its visible label text, e.g. {'role': 'checkbox', 'text': 'Revenue Growth'}. Avoid targeting an input inside a .MuiCard-root using has-text('Primary Value Driver'), since that card text does not reliably identify the intended checkbox option.

```javascript
I.checkOption({ role: 'checkbox', text: 'Revenue Growth' });
```





---

## FLOW: add a KPI entry to the KPI Definition section of a draft form and save the draft so the entry survives a reload

* Open the KPI Definition section from the sections stepper.

```js
I.click({"role":"tab","text":"KPI Definition Incomplete"})
```

> The section opens with only an "Add KPI" button and no rows; Save draft is disabled until a KPI row exists.

* Click Add KPI to create a new entry row.

```js
I.click({"role":"button","text":"Add KPI"})
```

> A new row appears with Metric Name, Baseline Value, Target Value, Unit, a Month/Day/Year date group with a "Choose date" picker, and a "Remove entry 1" button. Save draft transitions from disabled to enabled once the row exists.

* Fill the new row's Metric Name, Baseline Value, Target Value and Unit.

```js
I.fillField('(//label[contains(normalize-space(.),"Metric Name")]/following-sibling::div//input)[1]', 'KPI-AfterReload-SupportingJustAmaranth277')
I.fillField('(//label[contains(normalize-space(.),"Baseline Value")]/following-sibling::div//input)[1]', '10')
I.fillField('(//label[contains(normalize-space(.),"Target Value")]/following-sibling::div//input)[1]', '20')
I.fillField('(//label[contains(normalize-space(.),"Unit")]/following-sibling::div//input)[1]', 'percent')
```

> Label-anchored XPath with a trailing `[1]` index is the reliable way to target a KPI row's fields; index-based role locators do not reliably resolve on repeated fields.

* Save the draft to persist the new KPI entry.

```js
I.click({"role":"button","text":"Save draft"})
```

* Reload the page to check the entry persisted.

```js
I.refreshPage()
```

* Leave the KPI section by switching to another tab, so the section can be reopened fresh.

```js
I.click({"role":"tab","text":"Request name Complete"})
```

> After the reload, reopen the KPI Definition section (the tab label reflects the completion state, e.g. "… Complete") and confirm the row with the entered Metric Name is still listed.

