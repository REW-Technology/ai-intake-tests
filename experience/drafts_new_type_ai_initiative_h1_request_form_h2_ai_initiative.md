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
  - /drafts/43b8073e-85ab-4d19-a71c-8cdce7288d46?section=business-value
  - /drafts/new?type=ai-initiative&section=kpi-definition
  - /drafts/1de2165b-a327-4e13-b498-4a5aab8fbe07?section=kpi-definition
  - /drafts/1de2165b-a327-4e13-b498-4a5aab8fbe07?section=feasibility
  - /drafts/new?type=ai-initiative&section=data-dependencies
  - /drafts/new?type=ai-initiative&section=risk-assessment
  - /drafts/a8742c78-11e4-4219-8735-dae7e13d151f?section=sensitive-data
  - /drafts/new?type=ai-initiative&section=systems-involved
  - /drafts/new?type=ai-initiative&section=feasibility
  - /drafts/new?type=ai-initiative&section=existing-reuse-check
  - /drafts/8a5ffedc-c90b-4c94-adc1-2da99d8ca820?section=vendor-information
  - /drafts/8a5ffedc-c90b-4c94-adc1-2da99d8ca820?section=new-vendor
  - /drafts/b55da2cd-8f18-4a8f-bccd-5966ecbd85b2?section=external-data-transfer
  - /drafts/b55da2cd-8f18-4a8f-bccd-5966ecbd85b2?section=risk-assessment
  - /drafts/b55da2cd-8f18-4a8f-bccd-5966ecbd85b2?section=title
  - /drafts/new?type=ai-initiative&section=attachments
  - /drafts/58248fd2-cfb7-4585-8d97-0157cb9e6270?section=attachments
  - /drafts/08dae4d4-f4d6-43f2-a1f6-d20b09731f20?section=problem-description
  - /drafts/08dae4d4-f4d6-43f2-a1f6-d20b09731f20?section=title
  - /drafts/ff6d3eea-8ed6-4542-b0ff-afd9a93965cb?section=title
  - /drafts/ff6d3eea-8ed6-4542-b0ff-afd9a93965cb?section=problem-description
  - /drafts/181ba7fb-b46b-4d4e-9627-f62b06429502?section=problem-description
  - /drafts/181ba7fb-b46b-4d4e-9627-f62b06429502/review
  - /drafts/5d1bb1c6-1dc1-490e-840f-f7eed3c24a9e?section=title
  - /my-requests
summary: >-
  Header card identifying what is being created and exposing persistence state.
  Contains the request‑type title **AI Initiative**, a **Draft** chip and the
  status text **"Not saved yet"**. The only cont
---
## FLOW: create and submit an ai initiative request

* fill request fields and select business unit
```js
const t=text=>({role:'textbox',text}),r=text=>({role:'radio',text}),s=text=>({role:'spinbutton',text}),k=l=>`//div[contains(@class,'MuiFormControl-root')][.//label[contains(.,'${l}')]]//input[@value='false']`,a="//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'Start date')]]",b="//div[contains(@class,'MuiPickersTextField-root')][.//label[contains(.,'End date')]]";[['Request name','AI Draft Test'],['Business Problem','Manual triage.'],['Current State','Email intake.'],['Desired Outcome','Guided intake.']].forEach(([x,v])=>I.fillField(t(x),v));I.checkOption(r('My team'));I.checkOption(r('2 to 25'));I.click({role:'combobox',text:'Business Unit Alignment'});I.type('Dig');I.pressKey(['CommandOrControl','a']);I.pressKey('Backspace');I.pressKey('ArrowDown');I.click({role:'option',text:'QA DIB portal (DIB)'})
```
* set value driver, alignment, revenue
```js
I.checkOption({role:'checkbox',text:'Revenue Growth'},'.MuiCard-root:has-text("Primary Value Driver")');I.fillField(t('Strategic Alignment'),'Faster decisions.');I.checkOption(r('Increase'),'.MuiCard-root:has-text("Primary Value Driver")');I.fillField(s('Estimated revenue value'),'150000')
```
* add kpi, dates, owner
```js
I.click({role:'button',text:'Add KPI'});[['Metric Name','Triage turnaround'],['Unit','days'],['Measurement Method','Automated timestamps.']].forEach(([x,v])=>I.fillField(t(x),v));I.fillField(s('Baseline Value'),'10');I.fillField(s('Target Value'),'100');I.click('h3[tabindex="-1"]');I.fillField(s('Month'),'12');I.fillField(s('Day'),'31');I.fillField(s('Year'),'2026');I.click({role:'combobox',text:'Metric Owner'});I.type('a');I.type('adm');I.click({role:'option',text:'Local Admin (local-admin@example.com)'})
```
* answer feasibility, risk, funding, dates, ai type
```js
I.checkOption('input[type="radio"][value="false"]');I.checkOption('input[type="radio"][value="PARTLY"]');I.fillField(t('Existing Reuse Opportunities'),'Reviewed tools.');I.checkOption(k('cross-border'));I.checkOption(k('Third-Party Involvement'));I.checkOption({role:'checkbox',text:'GDPR'});I.checkOption(k('sensitive areas'));I.checkOption(r('OpEx'));I.checkOption(r('BU budget'));I.fillField(t('Cost center'),'CC-4821');I.fillField(s('Estimated annual cost, Minimum'),'10000');I.fillField(s('Estimated annual cost, Maximum'),'50000');I.checkOption(r('Capped'));I.fillField(a+"//span[@aria-label='Month']",'01');I.fillField(a+"//span[@aria-label='Day']",'15');I.fillField(a+"//span[@aria-label='Year']",'2026');I.fillField(b+"//span[@aria-label='Month']",'06');I.fillField(b+"//span[@aria-label='Day']",'30');I.fillField(b+"//span[@aria-label='Year']",'2026');I.checkOption(r('Generative'))
```
* review and submit
```js
I.click({role:'tab',text:'Review and submit'});I.click({role:'button',text:'Submit request'})
```
---

## FLOW: save then delete a draft

* enter name and save
```js
I.fillField({role:'textbox',text:'Request name'},'AutoDelete Draft');I.click({role:'button',text:'Save draft'})
```
* delete and confirm
```js
I.click({role:'button',text:'Delete draft'});I.click({role:'button',text:'Delete draft'},'.MuiDialog-root')
```
---

## FLOW: attach a pdf through hidden upload input

* reveal hidden input and attach pdf
> Real input is hidden input[data-testid="attachment-upload-input"]; native chooser cannot be driven.
```js
I.click({role:'tab',text:'Attachments Complete · Optional'});I.click({role:'button',text:'Attach a file'});I.executeScript(()=>{const i=document.querySelector('input[data-testid="attachment-upload-input"]');i.removeAttribute('hidden');i.style.cssText+=';display:block;visibility:visible;width:10px;height:10px';i.id='upload-test'});I.attachFile('#upload-test','node_modules/explorbot/dist/assets/sample-files/sample.pdf')
```
---

## ACTION: fill conditional risk and vendor details

```js
I.click({role:'tab',text:'Risk Assessment Incomplete'},'[aria-label="Sections"]');I.click({role:'radio',text:'Yes'},'.MuiFormControl-root:has-text("cross-border")');I.click({role:'tab',text:'External data transfer Incomplete'},'[aria-label="Sections"]');I.click({role:'radio',text:'Yes'},'.MuiFormControl-root:has-text("Data Residency")');I.fillField({role:'textbox',text:'Jurisdiction'},'EU Test');I.click({role:'tab',text:'Risk Assessment Incomplete'},'[aria-label="Sections"]');I.click({role:'radio',text:'Yes'},'.MuiFormControl-root:has-text("Third-Party Involvement")');I.click({role:'tab',text:'Vendor Information Incomplete'},'[aria-label="Sections"]');I.fillField({role:'textbox',text:'Vendor name'},'Vendor QA');I.click('input[type="radio"][value="NO"]');I.click({role:'tab',text:'New vendor Incomplete'},'[aria-label="Sections"]')
```
---

## ACTION: wait for auto-save to finish

```js
I.waitForFunction(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Save draft');return b&&b.disabled},30)
```
