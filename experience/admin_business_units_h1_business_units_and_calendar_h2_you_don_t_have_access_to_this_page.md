---
url: /admin/business-units
title: Business units and calendar - Intake Portal
---
## FLOW: add a business unit as Local Admin and confirm it appears in the grid

* Open the account menu to switch roles, since business unit creation requires administrator access

```js
I.click({"role":"button","text":"Your account"})
```

> A user menu appears listing role-switch options: Local Requester, Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer, plus a Sign out button

* Switch to the Local Admin user to reveal the admin navigation

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Admin navigation links appear (Admin, Review queue, AI Council, Dashboards) along with the business units grid; note the baseline footer (e.g. "1–3 of 3") so the increase can be checked later

* Open the add business unit form

```js
I.click({"role":"button","text":"Add business unit"})
```

> A dialog appears with Code, Name and Mission text fields plus Cancel and Save buttons

* Fill the Code, Name and Mission fields of the dialog

```js
I.fillField({"role":"textbox","text":"Code"}, 'PST', '.MuiDialog-root');
I.fillField({"role":"textbox","text":"Name"}, 'PleasedSensibleTeal79 Unit', '.MuiDialog-root');
I.fillField({"role":"textbox","text":"Mission"}, 'Created by automated test PleasedSensibleTeal79', '.MuiDialog-root');
```

> Scope the fields to the ".MuiDialog-root" container so the grid's own inputs are not targeted

* Save the new business unit

```js
I.click({"role":"button","text":"Save"}, '.MuiDialog-root')
```

> The dialog closes, a "Business unit added" toast appears, a new row with the entered Name and Active status shows in the grid, and the footer count increments (e.g. "1–4 of 4")


