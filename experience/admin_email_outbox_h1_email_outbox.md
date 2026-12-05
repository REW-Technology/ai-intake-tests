---
url: /admin/email-outbox
title: Email outbox - Intake Portal
summary: >-
  The Email outbox page is a monitoring and troubleshooting surface for
  administrators. Its primary interactive area is the outbox grid, where users
  can filter by status, search requests globally, inspe
related:
  - /admin/email-outbox?status=PENDING
  - /admin/email-outbox?status=SENT
---
## FLOW: filter the email outbox by Sent status

* Open the Status filter combobox in the Email outbox filter card.

```js
I.click({"role":"combobox","text":"Status"}, "main")
```

> A Status listbox appears with options including All, Waiting, Sent, Failed, Expired, and Suppressed.

* Select the Sent option from the Status listbox.

```js
I.click({"role":"option","text":"Sent"})
```

> The Status filter applies Sent as the selected value; the URL becomes `/admin/email-outbox?status=SENT` and the result area shows the empty state “No emails with this status” when no Sent emails exist.

## FLOW: Sort the Email outbox grid by the "Request ID" column in ascending order (toggle the column header sort), then report whether the column shows an ascending sort indicator and whether row order changed.

* Sort the Email outbox grid by the "Request ID" column in ascending order (toggle the column header sort), then report whether the column shows an ascending sort indicator and whether row order changed.

```js
I.click('Request ID');
```

---

## FLOW: filter the email outbox by Waiting status

* Open the Status filter combobox in the Email outbox filter card.

```js
I.click({"role":"combobox","text":"Status"}, "main")
```

> A Status listbox appears with options including All, Waiting, Sent, Failed, Expired, and Suppressed.

* Select the Waiting option from the Status listbox.

```js
I.click({"role":"option","text":"Waiting"})
```

> The Status filter applies Waiting as the selected value and the grid shows only Waiting emails with a matching footer range.


