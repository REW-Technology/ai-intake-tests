---
url: /drafts/new?type=data-access
title: Request form - Intake Portal
related:
  - /drafts/bcf2269e-db74-4978-8230-1cba924b0b34?section=problem-description
  - /drafts/bcf2269e-db74-4978-8230-1cba924b0b34?section=title
  - /drafts/db3c424a-1784-4f74-8f6d-b819db79b2cf?section=title
  - /drafts/be4bc54a-745a-4f41-bb83-9b5cae015396?section=problem-description
  - /drafts/be4bc54a-745a-4f41-bb83-9b5cae015396?section=title
  - /drafts/new?type=data-access&section=kpi-definition
  - /drafts/3aa44660-280a-412c-b479-dcf7d51074f8?section=title
  - /drafts/3aa44660-280a-412c-b479-dcf7d51074f8?section=risk-assessment
  - /drafts/3aa44660-280a-412c-b479-dcf7d51074f8?section=sensitive-data
  - /drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c?section=title
  - /drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c?section=funding-information
  - /drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c?section=risk-assessment
  - /drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c?section=sensitive-data
  - /admin
  - /api/forms/data-access
  - /api/drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c
  - /drafts/7c8fd695-a4d0-420c-897e-12e2723ff057?section=title
  - /drafts/7c8fd695-a4d0-420c-897e-12e2723ff057?section=problem-description
  - /drafts/02ee1e3a-770f-464a-b81e-50c5345da12b?section=title
  - /drafts/02ee1e3a-770f-464a-b81e-50c5345da12b?section=attachments
  - /drafts/e9dfefbc-fd00-47d4-bd34-a59e5e760454?section=title
  - /drafts/e9dfefbc-fd00-47d4-bd34-a59e5e760454?section=attachments
  - /drafts/07ad7646-0e1e-4578-98ca-4c211ec314c8?section=title
  - /drafts/07ad7646-0e1e-4578-98ca-4c211ec314c8?section=attachments
  - /drafts/84d22ea2-b90c-431d-836f-044c3d42d073?section=title
  - /drafts/84d22ea2-b90c-431d-836f-044c3d42d073?section=risk-assessment
  - /drafts/84d22ea2-b90c-431d-836f-044c3d42d073?section=sensitive-data
---
## ACTION: set the Request name field to an approximately 11,000-character value to verify how the app handles input beyond its maxlength

Solution: The normal fillField interaction targets the field but cannot bypass the input's maxlength, so it does not achieve the same result as directly setting the value. Use the input[maxlength="200"] element with the native value setter and dispatch input/change events when testing oversized values; avoid relying on fillField for values that exceed the maxlength.

```javascript
I.executeScript(() => { const el = document.querySelectorAll('input[maxlength="200"]')[0]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, 'DataAccess-'.repeat(1000)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return el.value.length; })
```


## FLOW: attach and remove a file on a saved draft

* Enter a unique request name and save the draft
```js
I.click({ role: 'textbox', text: 'Request name' })
I.type('DA Attach Remove Probe')
I.click({ role: 'button', text: 'Save draft' })
```
> Save draft enables after entering a Request name.

* Open Attachments and set the sample PDF on the hidden upload input
```js
I.click({ role: 'tab', text: 'Attachments Complete · Optional' })
I.usePlaywrightTo('set file on hidden upload input', async ({ page }) => {
  await page.setInputFiles('[data-testid="attachment-upload-input"]', 'node_modules/explorbot/dist/assets/sample-files/sample.pdf')
})
```
> Hidden input accepts `.csv,.doc,.docx,.jpeg,.jpg,.pdf,.png,.ppt,.pptx,.txt,.xls,.xlsx`; helper text reads 'Up to 25 MB per file'. File row shows Download sample.pdf and Remove sample.pdf.

* Reload and remove the attached file
```js
I.refreshPage()
I.click({ role: 'button', text: 'Remove sample.pdf' })
```
> Removal returns DELETE 200 and clears the file row.

* Edit Request name to enable Save draft, then save the removal
```js
I.click({ role: 'tab', text: 'Request name Complete' })
I.fillField({ role: 'textbox', text: 'Request name' }, 'DA Attach Remove Probe v2')
I.click({ role: 'button', text: 'Save draft' })
```
> PUT 200; draft saved with no error.

* Reload and reopen Attachments to confirm removal persisted
```js
I.refreshPage()
I.click({ role: 'tab', text: 'Attachments Complete · Optional' })
```
> File row and Download/Remove controls are cleared.

---

## FLOW: configure data sensitivity and sensitive-data questions

* Enter a unique request name and save the draft
```js
I.click({ role: 'textbox', text: 'Request name' })
I.type('DA Sensitivity Probe')
I.click({ role: 'button', text: 'Save draft' })
```
> Save draft enables after entering a Request name; draft persists with a draft id.

* Open Funding Information and enter a valid annual cost range
```js
I.click({ role: 'tab', text: 'Funding Information Complete · Optional' })
I.fillField({ role: 'spinbutton', text: 'Estimated annual cost, Minimum' }, '200000')
I.fillField({ role: 'spinbutton', text: 'Estimated annual cost, Maximum' }, '250000')
```
> Funding Information tab shows Complete when minimum and maximum costs are valid.

* Open Risk Assessment and select Restricted data sensitivity
```js
I.click({ role: 'tab', text: 'Risk Assessment Incomplete' })
I.click({ role: 'radio', text: 'Restricted' })
```
> Selecting Restricted adds a Sensitive data step marked Incomplete.

* Open Sensitive data to view the required question set
```js
I.click({ role: 'tab', text: 'Sensitive data Incomplete' })
```
> Section displays reason text 'Because this involves confidential or restricted data, the following questions are required.' and questions such as Security Impact Assessment and Justification.

* Select Internal data sensitivity to remove the Sensitive data step
```js
I.click({ role: 'radio', text: 'Internal' })
```
> Selecting Internal removes the Sensitive data step and its questions from the form.
