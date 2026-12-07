---
url: /dashboards/intake-volume
title: Dashboards - Intake Portal
---
## FLOW: switch the local user to Local Admin via the account menu

* Open the account menu from the top-right button

```js
I.click({"role":"button","text":"Your account"})
```

> The "Your account" popover opens with a "Local user" radio group: Local Requester (checked), Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer, plus a Sign out button.

* Select Local Admin from the local user list

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Selecting Local Admin swaps the navigation (Review queue, AI Council, All requests, Dashboards, Admin, Home, My requests appear) and unlocks restricted dashboard content, replacing any access-denied card.


