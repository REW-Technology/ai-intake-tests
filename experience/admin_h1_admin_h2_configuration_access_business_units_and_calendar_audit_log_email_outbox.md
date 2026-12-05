---
url: /admin
title: Admin - Intake Portal
related:
  - /admin/configuration
  - /admin/access
  - /admin/access?tab=users
  - /admin/access?tab=escalation
  - /admin/business-units
  - /admin/business-units?tab=calendar
  - /admin/audit-log
  - /admin/email-outbox
---
## FLOW: open the email outbox admin area from the Admin hub

* Click the Email outbox card on the Admin hub

```js
I.click({"role":"link","text":"Email outbox Emails sent, waiting, held or suppressed"})
```

> Lands on /admin/email-outbox with the heading 'Email outbox' and an Email outbox grid listing queued emails with columns Created, Email, Request ID, To, Status (waiting), Attempts, Last error and Sent.

## FLOW: open the configuration admin area from the admin hub

* Click the Configuration card on the Admin hub to navigate to the Configuration admin area

```js
I.click({"role":"link","text":"Configuration Releases, settings, SLA policies and review areas"})
```

> The card's accessible name promises settings, SLA policies and review areas, but /admin/configuration actually renders only release content — a Live release card, a Draft card and a Past releases grid. Don't assert on settings/SLA/review-area/scoring-weight sections here without first opening the draft editor.

---


