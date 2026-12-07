---
url: '~/drafts/[0-9a-f-]+\?section=[^&]+~'
title: Request form - Intake Portal
mergedFrom:
  - /drafts/02ee1e3a-770f-464a-b81e-50c5345da12b?section=attachments
  - /drafts/7c8fd695-a4d0-420c-897e-12e2723ff057?section=title
  - /drafts/7f3c439f-d70c-46e9-b575-030a3fe7a9fc?section=kpi-definition
  - /drafts/7f3c439f-d70c-46e9-b575-030a3fe7a9fc?section=problem-description
  - /drafts/7f3c439f-d70c-46e9-b575-030a3fe7a9fc?section=title
  - /drafts/e9dfefbc-fd00-47d4-bd34-a59e5e760454?section=attachments
---
## ACTION: fill the Metric Name field for the second KPI entry

Solution: Use the indexed XPath targeting the second Metric Name input. The role textbox locator at index 1 did not reliably resolve to the second KPI field; avoid index-based role locators for repeated fields.

```javascript
I.fillField('(//label[contains(normalize-space(.),"Metric Name")]/following-sibling::div//input)[2]', 'KPI Remove PayableFuzzyCoral438')
```


## FLOW: In the KPI Definition section, open the Metric Owner autocomplete for the second KPI entry (the one with Metric Name 'KPI Remove PayableFuzzyCoral438') and select any available owner option from the dropdown list.

* In the KPI Definition section, open the Metric Owner autocomplete for the second KPI entry (the one with Metric Name 'KPI Remove PayableFuzzyCoral438') and select any available owner option from the dropdown list.

```js
I.click({ role: 'combobox', text: 'Metric Owner' }).at(1);
I.pressKey('ArrowDown');
I.pressKey('Enter');
```

---




---

## FLOW: complete all required Problem Description fields and save the draft so the section is marked Complete

* Open the Problem Description section from the sections stepper.

```js
I.click({"role":"tab","text":"Problem Description Incomplete"})
```

> The detail pane shows the Problem Description fields: Business Problem, Current State, Desired Outcome, Business Unit Alignment, and three radio groups.

* Fill the required Current State textbox.

```js
I.fillField({"role":"textbox","text":"Current State"}, "Current state check DrivingHurtAmethyst340 — approvals handled over email.")
```

> Save draft button becomes enabled as soon as a required field is filled.

* Fill the required Desired Outcome textbox.

```js
I.fillField({"role":"textbox","text":"Desired Outcome"}, "Desired outcome check DrivingHurtAmethyst340 — self-service access within one day.")
```

* Open the Business Unit Alignment combobox.

```js
I.click({"role":"combobox","text":"Business Unit Alignment"})
```

> A listbox expands with the available business unit options.

* Pick the first business unit option from the list.

```js
I.click({"role":"option","text":"QA AHK risk (AHK)"})
```

> The combobox shows the selected option and a Clear button appears.

* Answer the three required radio groups.

```js
I.checkOption({"role":"radio","text":"No"});
I.checkOption({"role":"radio","text":"My team"});
I.checkOption({"role":"radio","text":"2 to 25"})
```

> Once every required field is answered, the stepper tab switches to "Problem Description Complete".

* Save the draft with the completed section.

```js
I.click({"role":"button","text":"Save draft"})
```

> PUT /api/drafts/... returns 200, the header's last saved time updates, the Save draft button returns to disabled, and the Problem Description tab stays marked Complete across a reload.

## ACTION: attach an accepted PDF to the hidden attachment upload input

Solution: Use Playwright's page.setInputFiles directly on '[data-testid="attachment-upload-input"]' to set the file on the hidden input. Avoid using I.attachFile for this hidden input, since it did not succeed.

```javascript
I.usePlaywrightTo('set accepted file on hidden input', async ({ page }) => { await page.setInputFiles('[data-testid="attachment-upload-input"]', 'node_modules/explorbot/dist/assets/sample-files/sample.pdf'); })
```



