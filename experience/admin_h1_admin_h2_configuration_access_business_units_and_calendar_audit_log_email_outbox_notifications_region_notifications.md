---
url: /admin
title: Admin - Intake Portal
region: Notifications
related:
  - /search?q=zzqx9nonexistentrequestterm7f3k
---
## FLOW: verify the no-match empty state from the admin hub global request search

* Dismiss any open Notifications popover so it cannot block the global search input

```js
I.pressKey("Escape")
```

> The bell popover overlays the top app bar; Escape closes it so the searchbox inside `header.MuiAppBar-root` is clickable.

* Focus the global request search input in the top app bar

```js
I.click({"role":"searchbox","text":"Search requests"}, 'header.MuiAppBar-root')
```

> The global search is an accessible searchbox named "Search requests" scoped to the app bar header.

* Type a term that cannot match any request

```js
I.fillField({"role":"searchbox","text":"Search requests"}, 'zzqx9nonexistentrequestterm7f3k')
```

* Submit the search for the non-matching term

```js
I.pressKey("Enter")
```

> Lands on `/search?q=<term>`. The results grid shows only column headers (Request name/Request ID/Request type/Status/Last updated) with the empty-state message "No requests match" under the heading `Results for "<term>"`; no error, stack trace, or alert banner appears. The term is retained in the heading and the `?q=` URL only — the top-bar input itself renders empty, so assert against the heading/URL rather than the searchbox value.


