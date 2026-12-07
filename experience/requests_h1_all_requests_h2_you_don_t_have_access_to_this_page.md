---
url: /requests
title: All requests - Intake Portal
related:
  - /
  - /search?q=tsa-1226-0005
  - /requests/bc8739ff-885d-4c07-90dc-4ab457b37b57
---
## FLOW: switch to Local Observer and search the header for an exact request ID to open a read-only request summary

* Open the account menu

```js
I.click({"role":"button","text":"Your account"})
```
> A Local user switcher menu appears with role options including Local Observer and a Sign out button.

* Choose Local Observer

```js
I.click({"role":"menuitemradio","text":"Local Observer"})
```
> The Observer view shows 'All requests' and 'Dashboards' nav links, Status and Request type filter comboboxes, and a header searchbox 'Search requests'.

* Focus the header search field

```js
I.click({"role":"searchbox","text":"Search requests"})
```

* Type the exact Request ID into the header search

```js
I.fillField('form[role="search"] input[type="search"]', 'TSA-1226-00055')
```

* Submit the search

```js
I.pressKey("Enter")
```
> The Observer lands on /requests/<uuid> showing only a single read-only "Request Summary" card (Request ID, title, Status, Business unit) — no Details, Reviews, Information requests, Attachments or History tab strip is rendered, so the full request detail is never exposed.

## FLOW: search all requests by a lowercase partial Request ID from the header

* Open the account menu
```js
I.click({"role":"button","text":"Your account"})
```
> Account menu appears with role options including Local Admin.

* Switch to Local Admin to access the All requests register
```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```
> Navigation gains an All requests link and the header searchbox appears.

* Type a lowercase partial Request ID fragment into the header search field
```js
I.fillField('form[role="search"] input[type="search"]', 'tsa-1226-0005')
```
> The header search input is targeted by the form[role="search"] input[type="search"] selector.

* Submit the header search
```js
I.pressKey("Enter")
```
> Results open at /search with heading 'Results for "tsa-1226-0005"'; listed Request IDs contain the fragment case-insensitively (e.g. TSA-1226-00055, TSA-1226-00059) and no server error page replaces the results.

## FLOW: return to the home page from the access-denied card

* Click the 'Go to Home' link in the access-denied card

```js
I.click({"role":"link","text":"Go to Home"}, '.MuiCard-root')
```

> The home page (dashboard) opens at URL "/" with requester home content, and the access-denied card and "Your roles: Requestor" line are no longer visible.

## FLOW: switch local user to Local Admin and verify All requests access persists after reload

* Open the account menu to access role-switch options

```js
I.click({"role":"button","text":"Your account"})
```

> Account menu exposes role-switch radio options: Local Requester (checked), Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer

* Switch the local user to Local Admin

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Local Admin view exposes navigation links including All requests; admin-specific controls and the request register become available

* Reload the page to confirm Local Admin persists and the register remains visible

```js
I.refreshPage()
```

> After reload, the All requests register remains displayed with request rows showing Request ID and Request name values, and the access-denied card is not displayed

---


