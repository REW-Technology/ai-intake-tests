---
url: /admin
title: Admin - Intake Portal
related:
  - /admin/configuration
  - /admin/access
  - /admin/access?tab=users
  - /admin/access?tab=escalation
---
## FLOW: open the access admin area from the admin hub and check the users and escalation users tabs

* Click the Access card on the Admin hub to navigate to the Access admin area

```js
I.click({"role":"link","text":"Access Role mappings, users and escalation users"})
```

> The Access card lands on /admin/access, which renders a tablist with Role mappings, Users and Escalation users. Each tab has a stable unique id, so navigate tabs by id rather than by visible label.

* Click the Users tab to render the users list

```js
I.click('#access-tab-users')
```

> The Users tab shows user rows (e.g. Local Admin, Local Reviewer) with their roles and email addresses; the URL gains ?tab=users.

* Click the Escalation users tab to confirm its content loads

```js
I.click('#access-tab-escalation')
```

> The Escalation users tab renders a list of review-area rows (14 in this run) rather than named users.

---

## FLOW: open the configuration admin area from the admin hub

* Click the Configuration card on the Admin hub to navigate to the Configuration admin area

```js
I.click({"role":"link","text":"Configuration Releases, settings, SLA policies and review areas"})
```

> The card's accessible name promises settings, SLA policies and review areas, but /admin/configuration actually renders only release content — a Live release card, a Draft card and a Past releases grid. Don't assert on settings/SLA/review-area/scoring-weight sections here without first opening the draft editor.

---


