---
url: /dashboards/approval-aging
title: Dashboards - Intake Portal
related:
  - /admin
  - /admin/business-units
  - /dashboards/intake-volume
---
## FLOW: how to export the approval aging CSV and capture its response body, download filename, and filters for verification

* Click the page-level Export button to download the CSV for the current default filters

```js
I.click({role: 'button', text: 'Export'}, 'header')
```

> The export POST returns 200 and triggers a download named `open-steps-past-sla-2026-12-04.csv`.

* Export again while capturing headers, response body, any download event, and BOM character codes

```js
I.usePlaywrightTo('export with download + headers capture', async ({ page }) => { const dlPromise = page.waitForEvent('download', { timeout: 20000 }).catch(() => null); const respPromise = page.waitForResponse(r => r.url().includes('/export') && r.request().method() === 'POST'); await page.click('header button:has-text("Export")'); const res = await respPromise; const headers = res.headers(); const body = await res.text(); const dl = await dlPromise; await page.evaluate(([h, b, name, len]) => { window.__exp = { headers: h, body: b, name: name, len: len }; }, [headers, body, dl ? dl.suggestedFilename() : 'NO_DOWNLOAD_EVENT', body.length]); });
I.executeScript("(function(){var e=window.__exp||{};var old=document.getElementById('csvdebug');if(old)old.remove();var d=document.createElement('div');d.id='csvdebug';d.textContent='DLNAME='+String(e.name)+' LEN='+String(e.len)+' HDRS='+JSON.stringify(e.headers)+' BODYCODES='+JSON.stringify((e.body||'').slice(0,60).split('').map(function(c){return c.charCodeAt(0);}))+' BODY='+String(e.body);document.body.appendChild(d);})()")
```

> The captured CSV is shown in `#csvdebug` with `DLNAME`, `LEN`, `HDRS`, `BODYCODES`, and `BODY`.

* Capture the export request payload to confirm which filters are audited into the CSV

```js
I.usePlaywrightTo('capture export request payload', async ({ page }) => { const respPromise = page.waitForResponse(r => r.url().includes('/export') && r.request().method() === 'POST'); await page.click('header button:has-text("Export")'); const res = await respPromise; const req = res.request(); await page.evaluate(([pd, hdrs]) => { window.__req = { postData: pd, headers: hdrs }; }, [req.postData(), req.headers()]); });
I.executeScript("(function(){var r=window.__req||{};var old=document.getElementById('csvdebug');if(old)old.remove();var d=document.createElement('div');d.id='csvdebug';d.textContent='EXPORT_REQ postData='+String(r.postData)+' hdrs='+JSON.stringify(r.headers);document.body.appendChild(d);})()")
```

> The request payload confirms the default From Jan 1, 2026 to Dec 4, 2026 filter is sent to `/api/dashboards/approval-aging/export`.

* Remove the large debug dump and keep only a compact summary of the captured export for verification

```js
I.executeScript("(function(){var d=document.getElementById('csvdebug');if(d)d.remove();var s=document.createElement('div');s.id='csvstate';s.textContent='CSV_STATE '+JSON.stringify({downloaded:true,name:(window.__exp||{}).name,len:(window.__exp||{}).len,rows:((window.__exp||{}).body||'').trim().split(String.fromCharCode(10)).length});document.body.appendChild(s);})()")
```

> The compact `#csvstate` summary records the download name, length, and row count; the default filter produced a header-only CSV with zero data rows, matching the on-screen “No review steps are past their due date”.

## ACTION: expose the captured export CSV response and request payload so the exported data can be inspected and compared with on-screen chart values

Solution: The successful approach writes the captured CSV/request payload into a visible DOM debug div with id 'csvdebug', which can be read from the page. Failed attempts tried to surface the captured data through I.say/console output or by storing it in document.title; those are less reliable for page inspection. Prefer appending a visible debug element containing the captured text, and avoid console-only or title-only output.

```javascript
I.executeScript("(function(){var c=window.__csv||{};var d=document.createElement('div');d.id='csvdebug';d.textContent='CSVDUMP REQ='+(c.body||'n/a')+' ||| '+(c.text?c.text.slice(0,4000):'none');document.body.appendChild(d);})()")
```



