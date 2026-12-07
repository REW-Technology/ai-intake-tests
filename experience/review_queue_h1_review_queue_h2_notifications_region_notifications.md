---
url: /review-queue
title: Review queue - Intake Portal
region: Notifications
related:
  - /requests/3b442144-5d00-4ec9-b441-103f76d89664
---
## FLOW: how to open a request from the review queue grid and reach its detail page

* Click the request-name link in the first row of the queue grid to navigate to that request's detail page

```js
I.click({"role":"link","text":"[test] api-3.3-refusals 929207-862, TSA-1226-00212"}, '.MuiDataGrid-root')
```

> The queue grid is a `.MuiDataGrid-root` and each row's request name is rendered as a link whose accessible text is the full request name (e.g. "[test] api-3.3-refusals 929207-862, TSA-1226-00212"). Scoping the click to the grid avoids matching the same text elsewhere on the page. Landing URL is `/requests/<uuid>`, and the page header shows both the request ID and the request name — compare those against the values read from the queue row to confirm the correct request opened.

---


