---
url: /search
title: Search results - Intake Portal
related:
  - /my-requests
  - /search?q=INITIATIVE
  - /search?q=IniT
  - /search?q=zzq-no-match-qa-7731
  - /search?q=zzq-%3C%3E%26%25*%3F!%27%22%40%23
  - /search?q=zzq-%E6%97%A5%E6%9C%AC%E8%AA%9E-%F0%9F%98%80-%C3%BCn%C3%AFcode
  - /search?q=re
  - /requests/7334071c-1ea5-4e33-9ded-a8a628535667
---
## FLOW: find a real request id by prefix, then search the full id to open its detail view

* Type a short prefix into the global search box to discover real request IDs.
```js
I.fillField({ "role": "searchbox", "text": "Search requests" }, 're')
```
> The results list surfaces actual requests with real IDs such as `TSA-1226-00005`.

* Submit the search query to render results.
```js
I.pressKey("Enter")
```

* Select all and clear the search box, then type the full request ID found in the results.
```js
I.pressKey(['CommandOrControl', 'a']);
I.pressKey('Backspace');
I.type('TSA-1226-00005')
```

* Submit the full-ID search.
```js
I.pressKey("Enter")
```
> The app navigates to `/requests/<uuid>` and the detail page displays the matching Request ID (e.g. `TSA-1226-00005`) together with its request title.

## FLOW: search with a unicode or emoji query and confirm an empty results view without errors

* Focus the global search box on the search page.
```js
I.click({"role":"searchbox","text":"Search requests"})
```

* Type a query containing unicode characters and an emoji.
```js
I.type('zzq-日本語-😀-ünïcode')
```

* Submit the query.
```js
I.pressKey("Enter")
```
> The URL becomes `/search?q=zzq-%E6%97%A5...`; the API returns 200, the grid shows a "No requests match" empty state, and no error page, banner, or alert appears.

## FLOW: search with a special-character query and confirm an empty results view without errors

* Focus the global search box on the search page.
```js
I.click({role: 'searchbox', text: 'Search requests'})
```

* Type a query containing special characters.
```js
I.type('zzq-<>&%*?!\'"@#')
```

* Submit the query.
```js
I.pressKey("Enter")
```
> The URL becomes `/search?q=zzq-%3C%3E...`; the API returns 200, the grid shows "No requests match", and no error page, banner, alert, or failure message appears.

## FLOW: search for a non-matching query and reload to verify the query heading persists

* Focus the global search box on the search page.
```js
I.click({role: 'searchbox', text: 'Search requests'})
```

* Type a distinctive non-matching query.
```js
I.type('zzq-no-match-qa-7731')
```

* Submit the search query.
```js
I.pressKey("Enter")
```
> The URL becomes `/search?q=zzq-no-match-qa-7731` and an empty results view is shown.

* Reload the page to confirm the submitted query is still reflected.
```js
I.refreshPage()
```
> After reload, the search box itself may be empty, but the heading still shows `Results for "zzq-no-match-qa-7731"` and the same empty results view remains.

## FLOW: search requests by text or prefix regardless of letter case

* Navigate to the My requests page to find an existing request whose name/ID you can search for.
```js
I.click({role: 'link', text: 'My requests'})
```
> The global search box in the top bar is labelled "Search requests" and matches against request names.

* Focus the global search box.
```js
I.click({role: 'searchbox', text: 'Search requests'})
```

* Type a mixed-case full-text query (uppercase "INITIATIVE" matches the stored lowercase "AI initiative request").
```js
I.type('INITIATIVE')
```

* Submit the query to open the results page.
```js
I.pressKey("Enter")
```
> On /search?q=INITIATIVE the heading reads Results for "INITIATIVE" and the Search results grid lists the matching request row.

* Type a mixed-case prefix query to confirm prefix matching also ignores case.
```js
I.type('IniT')
```
> On /search?q=IniT the results grid contains exactly one data row whose Request name "AI initiative request" contains "init" ignoring letter case.


