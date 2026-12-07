---
url: '~/drafts/[a-f0-9-]+~'
title: Request form - Intake Portal
related:
  - /drafts/6d7e1d8f-efad-4fc6-b598-2e2c8f08d5e5?section=problem-description
  - /drafts/6d7e1d8f-efad-4fc6-b598-2e2c8f08d5e5?section=kpi-definition
  - /drafts/6d7e1d8f-efad-4fc6-b598-2e2c8f08d5e5?section=feasibility
mergedFrom:
  - /drafts/6d7e1d8f-efad-4fc6-b598-2e2c8f08d5e5
---
## ACTION: set the Request name to a short, valid value within the 200-character limit

Solution: Use fillField on the Request name textbox for simple replacement; avoid manual Ctrl+A/Backspace/type sequences that may not reliably clear or focus the field.

```javascript
I.fillField({ role: 'textbox', text: 'Request name' }, 'PILOT-short-RareIntimateIvory815')
```


