---
url: /admin
title: Admin - Intake Portal
region: >-
  Configuration | Access | Business units and calendar | Audit log | Email
  outbox
related:
  - /notifications
---
## FLOW: open the full notifications list from the Admin hub bell popover

* Open the notifications popover from the bell in the top app bar

```js
I.click({role:'button', text:/Notifications/}, 'header.MuiAppBar-root')
```

> The popover lists notification entries and includes a "See all" link.

* Click the 'See all' link to open the full notifications list

```js
I.click({role:'link', text:'See all'})
```

> The full notifications page shows the same notification entries in a list without an error or empty-state message.


