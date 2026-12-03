---
url: /
title: Home - Intake Portal
region: Notifications
---
## FLOW: switch the active local user via the account menu and verify the new selection

* Close any open popover so the header toolbar is clickable

```js
I.pressKey("Escape")
```

> Escape unmounts the popover (e.g. notifications); the account button in `.MuiAppBar-root` is then reachable.

* Open the account menu from the header toolbar

```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
```

> The popover exposes role options as `menuitemradio` elements — Local Requester (checked by default), Local Reviewer, Local Reviewer 2, Local Admin, Local Observer — plus a "Sign out" action.

* Pick the target user from the role radio list

```js
I.click({"role":"menuitemradio","text":"Local Reviewer","exact":true})
```

> Switching role rewrites the header nav (Review queue and Dashboards links appear for Local Reviewer) and the bell label becomes `Notifications, 99+ unread`; the menu closes and the page data reloads.

* Reopen the account menu to confirm which user is now checked

```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
```

> The `menuitemradio` for the newly chosen user carries the checked/selected styling while the previous user's option no longer does — assert both the positive and the negative case, then close with Escape and check the page content for that user's data.


