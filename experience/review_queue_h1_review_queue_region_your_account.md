---
url: /review-queue
title: Review queue - Intake Portal
region: Your account
related:
  - /requests/be3cc439-c432-4b36-938d-3d177fa99316
---
## FLOW: search the header box for a Request ID and land on that request's page

* Focus the header search box so the Request ID can be typed into it.

```js
I.click({"role":"searchbox","text":"Search requests"})
```

> The header carries a "Search requests" searchbox alongside the nav links (Home, My requests, Review queue, AI Council) and the Notifications / Your account buttons.

* Type the Request ID copied from the queue's first row into the focused search field.

```js
I.type('TSA-1226-00597')
```

> Request IDs on the Review queue data grid look like TSA-1226-00597; grab one from the first row rather than inventing an ID.

* Submit the search with Enter.

```js
I.pressKey("Enter")
```

> The app leaves the queue and resolves to /requests/be3cc439... rendering a request page whose Request ID matches the one searched for — the queue grid is no longer displayed.

---


