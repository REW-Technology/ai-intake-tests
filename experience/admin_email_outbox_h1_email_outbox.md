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
## FLOW: reset the email outbox status filter to All and verify the full listing

* Open the Status filter combobox in the Email outbox filter card.

```js
I.click({"role":"combobox","text":"Status"}, "main")
```

> A Status listbox appears with options including All, Waiting, Sent, Failed, Expired, and Suppressed.

* Select the Waiting option to reproduce a filtered outbox state.

```js
I.click({"role":"option","text":"Waiting"})
```

> The grid is now filtered to Waiting emails, which is the state to reset from.

* Select the All option to reset the status filter.

```js
I.click({"role":"option","text":"All"})
```

> The Status combobox shows All again and the URL returns to `/admin/email-outbox` without a status query parameter.

* Go to page 2 of the unfiltered list to confirm the grid contains mixed statuses and full pagination.

```js
I.click({"role":"button","text":"Go to next page"})
```

> The footer pagination updates to the next range of the full outbox count, confirming the complete listing is restored.

* Return to page 1 of the unfiltered outbox listing.

```js
I.click({"role":"button","text":"Go to previous page"})
```

> Page 1 shows the full outbox range again, e.g. “1–20 of 2,224”, with All selected in the Status filter.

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


