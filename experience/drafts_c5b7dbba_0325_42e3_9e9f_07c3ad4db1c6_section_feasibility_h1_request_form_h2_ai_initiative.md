---
url: '~/drafts/[^/?]+\?section=[^&]+~'
title: Request form - Intake Portal
mergedFrom:
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=feasibility
  - /drafts/c5b7dbba-0325-42e3-9e9f-07c3ad4db1c6?section=risk-assessment
---
## ACTION: answer both Feasibility radio questions with 'No'

Solution: Target the Feasibility radio inputs by their unique value attributes ('false' and 'NO'). Avoid relying on role/text or card-text scoping, which can be ambiguous or fail to match the actual radio input.

```javascript
I.checkOption('input[type="radio"][value="false"]')
I.checkOption('input[type="radio"][value="NO"]')
```





---

## ACTION: tick the GDPR compliance concern checkbox

Solution: Use the GDPR checkbox's role and visible text to select it. Avoid using input[value='GDPR'] or bundling it with the unrelated Internal sensitivity selection, as the earlier Internal step can fail and prevent the GDPR checkbox from being reached.

```javascript
I.checkOption({"role":"checkbox","text":"GDPR"})
```



