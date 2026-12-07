---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
summary: '**Accessibility / QA observations to verify**'
related:
  - /requests/e2b7e47a-2257-475d-b6b0-a147fad255f6?tab=informationRequests
  - /requests/e2b7e47a-2257-475d-b6b0-a147fad255f6?tab=history
mergedFrom:
  - /requests/e2b7e47a-2257-475d-b6b0-a147fad255f6
---
## FLOW: answer a reviewer question and verify the reply in the Information requests and History tabs

* Open the Information requests tab

```js
I.click({"role":"tab","text":"Information requests"}, '[role="tablist"]')
```

> The tab shows the reviewer question and its current Action needed state.

* Fill the reply textarea in the Actions rail

```js
I.fillField({role: 'textbox', text: 'Your reply'}, 'Reply QA RapidStrikingTeal280 — architecture metric integration details provided in the description.', 'aside[aria-labelledby]')
```

> The reply composer is in the aside Actions rail, with a "Your reply" textbox.

* Submit the reply

```js
I.click({"role":"button","text":"Send reply"}, 'aside[aria-labelledby]')
```

> A "Reply sent" toast appears, the status changes to Under Review, and the Action needed region is removed from the Actions rail.

* Open the History tab to verify the new reply entry

```js
I.click({"role":"tab","text":"History"}, '[role="tablist"]')
```

> History shows a new row for the reply, e.g. Local Requester | Information provided.

---


