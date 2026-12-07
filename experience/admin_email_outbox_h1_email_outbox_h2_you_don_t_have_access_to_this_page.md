---
url: /admin/email-outbox
title: Email outbox - Intake Portal
related:
  - /admin/email-outbox?status=FAILED
---
## FLOW: filter the email outbox by Failed status

* Open the Status filter combobox in the Email outbox filter card.

```js
I.click({"role":"combobox","text":"Status"}, "main")
```

> A Status listbox appears with options including All, Waiting, Sent, Failed, Expired, and Suppressed.

* Select the Failed option from the Status listbox.

```js
I.click({"role":"option","text":"Failed"})
```

> The Status filter applies Failed as the selected value; the URL becomes `/admin/email-outbox?status=FAILED` and the result area shows the empty state “No emails with this status” when no Failed emails exist.


