---
url: /admin/configuration/older-releases
title: Requests on older releases - Intake Portal
related:
  - /search?q=%5Btest%5D%20missing-required%20090758-315
  - /search?q=missing-required
  - /search?q=Untitled%20draft
  - /search?q=re
  - /drafts/2dd52922-3b29-4370-a7b7-b1f110edef3f
---
## FLOW: switch to the draft owner role and search for a draft by name prefix

* Open the account menu to switch away from the default admin role.

```js
I.click({"role":"button","text":"Your account"})
```

> The account menu exposes role-switching `menuitemradio` options including Local Requester.

* Switch to Local Requester, the owner of the drafts on the older-releases grid, before searching.

```js
I.click({"role":"menuitemradio","text":"Local Requester"})
```

> After switching, the search results grid appears with columns: Request name, Request ID, Request type, Status, Last updated.

* Search using a shorter prefix from the draft name rather than the full name.

```js
I.fillField({ "role": "searchbox", "text": "Search requests" }, 'missing-required');
```

> A full draft name may return 0 rows; the prefix "missing-required" surfaced the matching draft.

* Open the matching draft row from the results.

```js
I.click({"role":"link","text":"[test] missing-required 090758-315"})
```

> The result row link text is the exact request name.

## FLOW: advance the drafts grid to the second page on the older releases list

* Click the next-page button in the grid footer's pagination controls to load the following block of drafts.

```js
I.click({"role":"button","text":"Go to next page"}, '.MuiTablePagination-root')
```

> Pagination lives in `.MuiTablePagination-root`; after the click the footer range moves from "1-20 of 448" to "21-40 of 448" and the "Go to previous page" button flips from disabled to enabled — use those two signals to confirm the page actually advanced before asserting on row contents.


