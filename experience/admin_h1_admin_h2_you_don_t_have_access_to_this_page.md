---
url: /admin
title: Admin - Intake Portal
related:
  - /requests/5cedafc6-f196-4c57-b065-4208fb2a3d56
  - /requests
  - /search?q=00080
  - /requests/b19efbea-c027-4d6d-b833-98b20e9f47a7
  - >-
    /search?q=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
---
## FLOW: verify the admin global search stays usable after submitting an overlong term

* Open the account popover and switch to Local Admin so the admin global search is under test

```js
I.click({"role":"button","text":"Your account"}, 'header.MuiAppBar-root')
```

> The role-switch menu appears with the current role checked and Local Admin available.

* Choose Local Admin from the role menu

```js
I.click({"role":"menuitemradio","text":"Local Admin"}, 'ul[role="menu"]')
```

> Admin navigation and the top app bar "Search requests" searchbox become available.

* Press Enter in the searchbox to submit the overlong term already in the field

```js
I.pressKey("Enter")
```

> The input enforces maxlength=100, so a 12000-character term is truncated before submission; the Search results view opens with zero matching rows and no error or broken layout.

* Type a character into the focused searchbox to confirm it still accepts input

```js
I.type('z')
```

> The searchbox remains visible, enabled, focused and accepts the character while the no-match results view stays stable.

* Select all and clear the test character

```js
I.pressKey(['CommandOrControl', 'a']);
I.pressKey('Backspace')
```

> The field is left clean and the application remains stable.

## FLOW: search globally for a request ID and open the matching result's detail view

* Open the account popover to switch roles

```js
I.click({"role":"button","text":"Your account"}, 'header.MuiAppBar-root')
```

> The account popover lists role-switch options including Local Admin.

* Switch to the Local Admin role

```js
I.click({"role":"menuitemradio","text":"Local Admin"}, 'ul[role="menu"]')
```

> Admin navigation and the global search field appear in the top bar.

* Open the All requests list to find a request ID to search for

```js
I.click({"role":"link","text":"All requests"})
```

> The requests grid lists identifiers such as TSA-1226-00080.

* Focus the global search field

```js
I.click({"role":"searchbox","text":"Search requests"})
```

* Type a request ID fragment into the search field

```js
I.type('00080')
```

* Submit the global search

```js
I.pressKey("Enter")
```

* Open the matching request result from the search results grid

```js
I.click({"role":"link","text":"[test] api-3.3-refusals 844776-391, TSA-1226-00080"}, '.MuiDataGrid-root')
```

> The results page lists the matching request row, and clicking it opens the request detail view with the Request ID and request name in the header.

---

## FLOW: open an individual notification from the top bar bell and land on its request detail

* Open the notifications popover from the bell in the top bar

```js
I.click({"role":"button","text":"Notifications, 62 unread"})
```

> The popover lists a "Mark all as read" button plus one clickable notification button per request (e.g. TSA-1226-00768), each acting as a navigation link and showing a status indicator such as "New".

* Click the individual notification entry for the request you want to inspect

```js
I.click({"role":"button","text":"Your request \"[test] scope-report-e2e-mobile 947021-516\" was submitted TSA-1226-00768 · Dec 6, 2026, 3:25 PM"})
```

> The popover closes and the main content area is replaced by the request detail page for that notification (e.g. /requests/5cedafc6...), confirming the entry's content is now displayed.


