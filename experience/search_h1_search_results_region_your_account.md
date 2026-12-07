---
url: /search
title: Search results - Intake Portal
region: Your account
related:
  - /search?q=zzqxjvnomatch
---
## FLOW: search for a term with no matching requests and confirm an empty results view

* Dismiss the account popover so the search controls are accessible.
```js
I.pressKey("Escape")
```
> Escape closes the open account popover over the search page.

* Focus the global search input.
```js
I.click({"role":"searchbox","text":"Search requests"})
```
> The search field is exposed as a searchbox named "Search requests".

* Type a term that should match no requests.
```js
I.type('zzqxjvnomatch')
```
> Use a deliberately unlikely term to exercise the empty-results state.

* Submit the search query.
```js
I.pressKey("Enter")
```
> The results page shows a heading like 'Results for "zzqxjvnomatch"', an empty results grid with no request rows, and no error page or failure message.

## FLOW: switch between local reviewer and admin roles from the account popover

* Open the account popover to reveal the local-user role options.
```js
I.click({"role":"button","text":"Your account"}, '.MuiAppBar-root')
```
> The popover lists menuitemradio options for Local Requester (checked), Local Reviewer, Local Reviewer 2, Local Reviewer 3, Local Admin, Local Observer, plus a Sign out button.

* Switch the acting user to Local Reviewer.
```js
I.click('//li[@role="menuitemradio"][normalize-space(.)="Local Reviewer"]')
```
> Reviewer-scoped navigation appears (Review queue, AI Council) and the Notifications button shows 2 unread.

* Switch the acting user to Local Reviewer 2 from the same popover.
```js
I.click('//li[@role="menuitemradio"][normalize-space(.)="Local Reviewer 2"]')
```
> The Notifications button now shows 52 unread, confirming the acting user changed.

* Switch the acting user to Local Admin.
```js
I.click('//li[@role="menuitemradio"][normalize-space(.)="Local Admin"]')
```
> Admin-scoped navigation appears (All requests, Dashboards, Admin, AI Council) and the Notifications button shows 36 unread.


