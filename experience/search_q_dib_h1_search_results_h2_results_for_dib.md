---
url: /search?q=DIB
title: Search results - Intake Portal
related:
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
  - /search?q=attention
  - /search?q=DIB-1226-00346
---
## FLOW: reload the search results page to confirm the submitted query and matching rows persist

* Reload the search results page from the server

```js
I.refreshPage()
```

> After reloading `/search?q=attention`, the heading still reads `Results for "attention"` and the matching rows remain listed in the results grid.

---

## FLOW: search for a full request id by opening the search results url directly

* Open the search results page with the full Request ID as the query

```js
I.amOnPage('/search?q=DIB-1226-00346')
```

> Enter in the search box selects an autocomplete suggestion instead of submitting, so navigating to `/search?q=<Request ID>` is the reliable way to run the search. The heading reads `Results for "DIB-1226-00346"` and exactly one row is listed with that Request ID.

## FLOW: refine global search results by entering a new term and pressing Enter

* Focus the global search box on the search results page

```js
I.click({role: 'searchbox', text: 'Search requests'})
```

* Type the refined search term into the focused global search box

```js
I.fillField('input[type="search"]', 'attention')
```

* Submit the refined search query

```js
I.pressKey("Enter")
```

> Pressing Enter submits the refined query; the URL updates to `/search?q=attention` and the results heading reflects the new term, with matching rows listed and non-matching rows removed.

## FLOW: open an under review request's detail page from the search results grid by clicking its request ID link

* Click the Request ID link in the Under Review row to open that request's detail page

```js
I.click({"role":"link","text":"DIB-1226-00346"})
```

> The detail page URL changed to `/requests/...`, and the header showed the same Request ID `DIB-1226-00346` with an `UNDER REVIEW` status chip.

---


