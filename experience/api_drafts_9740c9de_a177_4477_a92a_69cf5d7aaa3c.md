---
url: '~/api/drafts/[a-f0-9-]+~'
title: Unknown Page
mergedFrom:
  - /api/drafts/9740c9de-a177-4477-a92a-69cf5d7aaa3c
---
## ACTION: inspect the draft’s active step-set configuration and answers

Solution: Use the draft JSON endpoint `/api/drafts/{draftId}` to inspect active step sets and answer data. Avoid querying `/api/forms/data-access`, which did not provide the draft-specific step-set state needed here.

```javascript


```



