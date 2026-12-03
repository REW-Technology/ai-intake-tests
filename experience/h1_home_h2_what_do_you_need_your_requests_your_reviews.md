---
url: /
title: Home - Intake Portal
related:
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
---
## FLOW: switch perspectives to Local Requester and open an in-flight request from your requests

* Open the account menu in the header to reveal the perspective-switch options

```js
I.click({"role":"button","text":"Your account"})
```

> The menu lists the available perspectives as radio items — Local Requester, Local Reviewer, Local Reviewer 2, Local Admin, Local Observer — plus a Sign out button.

* Select the Local Requester perspective so the requester's own requests are shown

```js
I.click({"role":"menuitemradio","text":"Local Requester"})
```

> After switching, the header exposes the Home and My requests links, a "Search requests" input, the notifications bell, and the category links (AI Initiative, Data Access, System Integration, Technology Procurement).

* Click the request ID link on the Your requests card to open that request's detail

```js
I.click({"role":"link","text":"DIB-1226-00346"})
```

> The link text is the bare request ID; opening it lands on `/requests/<uuid>` where the summary card shows the request title, the request type (e.g. "AI Initiative"), and the status chip (e.g. "UNDER REVIEW").

---


