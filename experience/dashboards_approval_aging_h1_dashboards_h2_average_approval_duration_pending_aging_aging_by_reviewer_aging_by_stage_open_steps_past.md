---
url: /dashboards/approval-aging
title: Dashboards - Intake Portal
related:
  - /admin
  - /admin/business-units
  - /dashboards/intake-volume
---
## FLOW: filter approval aging dashboard by business unit, review area, and date range, then export CSV

* Open the Business unit combobox
```js
I.click({"role":"combobox","text":"Business unit"})
```
> Listbox shows All business units plus configured units.

* Select a business unit
```js
I.click({"role":"option","text":"Test Unit Alpha (TSA)"})
```
> Filter field shows the chosen unit and aging chart cards refresh.

* Open the Review area combobox
```js
I.click({"role":"combobox","text":"Review area"})
```
> Listbox shows All areas plus configured review areas.

* Select a review area
```js
I.click({"role":"option","text":"AI Council"})
```
> Review area field shows AI Council and charts refresh.

* Open the From date picker
```js
I.click({"role":"button","text":"Choose date, selected date is Jan 1, 2026"})
```
> January 2026 month grid opens in a dialog.

* Select an in-month From day
```js
I.click('//div[@role="dialog"]//button[@role="gridcell" and normalize-space()="2" and not(contains(@class,"dayOutsideMonth"))]')
```
> From picker updates to Jan 2, 2026.

* Open the To date picker
```js
I.click({"role":"button","text":"Choose date, selected date is Dec 4, 2026"})
```
> Separate To-date dialog opens with month navigation.

* Navigate To picker back to January 2026
```js
for (let i = 0; i < 11; i++) {
  I.click({"role":"button","text":"Previous month"}, 'div.MuiPopper-root.MuiPickerPopper-root');
}
```
> To calendar lands on January 2026.

* Select an in-month To day
```js
I.click('//div[@role="dialog"]//button[@role="gridcell" and normalize-space()="15" and not(contains(@class,"dayOutsideMonth"))]')
```
> To picker updates and charts re-render for the range.

* Export current filters and capture CSV response
```js
I.usePlaywrightTo('export CSV', async ({ page }) => {
  const dlPromise = page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
  const respPromise = page.waitForResponse(r => r.url().includes('/export') && r.request().method() === 'POST');
  await page.click('header button:has-text("Export")');
  const res = await respPromise;
  const body = await res.text();
  const dl = await dlPromise;
  await page.evaluate(([url, body, name]) => {
    window.__csv = { url, body, name };
  }, [res.url(), body, dl ? dl.suggestedFilename() : 'NO_DOWNLOAD_EVENT']);
});
```
> Export triggers POST /export and suggests a CSV filename.

---

## ACTION: clear approval aging filters

```js
I.click({"role":"button","text":"Clear filters"})
```
