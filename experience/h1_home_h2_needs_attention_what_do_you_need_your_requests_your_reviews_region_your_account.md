---
url: /
title: Home - Intake Portal
region: Your account
related:
  - /search?q=Data%20Access
  - /requests/fbb295e5-a110-40d0-aa4c-f638e9144b89
---
## FLOW: search by a request title fragment and open the matching request detail

* Dismiss the account popover if it is covering the Home page

```js
I.pressKey("Escape")
```

> The open "Your account" popover can overlay the page and intercept clicks; Escape clears it before using the header search.

* Focus the header global search box

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> The search field lives in the `.MuiToolbar-root` header bar; clicking it focuses the input for the next step.

* Type the title fragment into the focused header search box

```js
I.type("Data Access")
```

> Types into the currently focused element, so the prior click-to-focus is required.

* Submit the search query

```js
I.pressKey("Enter")
```

> Navigates to the search results page showing matching requests.

* Open the first matching search result

```js
I.click({"role":"link","text":"[test] data-access-low-funding 974299-683, TSA-1226-00650"})
```

> The result link text combines the request title and request ID; opening it loads the request detail view, where the matching title/reference and status chip (e.g. "Under Review") are displayed.


