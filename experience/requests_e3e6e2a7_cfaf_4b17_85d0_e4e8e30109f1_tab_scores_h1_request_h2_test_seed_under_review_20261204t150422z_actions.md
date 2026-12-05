---
url: '~/requests/[0-9a-f-]+\?tab=\w+~'
title: Request - Intake Portal
mergedFrom:
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scores
  - /requests/e739af64-def5-4b2f-b897-9b982249fe1a?tab=scopeReport
---
## ACTION: confirm the Strategic alignment Expected value criterion score

Solution: Use the exact 'Strategic alignment' card text and add .at(1) to target the first enabled Confirm button. Avoid the longer label 'Strategic alignment to the core business' and avoid batching clicks for all four criteria in one attempt; confirm the desired criterion individually.

```javascript
I.click("//div[contains(@class,'MuiCard-root')][.//*[contains(text(),'Strategic alignment')]]//button[normalize-space(.)='Confirm']").at(1)
```





---

## ACTION: inspect the Version 2 report document content to verify its metadata and contents

Solution: Use an in-page fetch via executeScript to retrieve the report content and inspect its bytes/headers. Avoid navigating directly to the API content URL with amOnPage, since that can fail or leave the test context in an unusable state.

```javascript
I.executeScript("(async () => { const r = await fetch('/api/requests/e739af64-def5-4b2f-b897-9b982249fe1a/scope-report/versions/2/content?disposition=inline'); const buf = await r.arrayBuffer(); const dec = new TextDecoder('latin1').decode(buf); const info = {status: r.status, type: r.headers.get('content-type'), disp: r.headers.get('content-disposition'), size: buf.byteLength, head: dec.slice(0,5), hasTitle: dec.indexOf('Seed Under review') > -1, hasReqId: dec.indexOf('TSA-1226-00004') > -1}; document.title = 'REPORTINFO ' + JSON.stringify(info); return info; })()")
```



