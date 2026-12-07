---
url: /review-queue
title: Review queue - Intake Portal
related:
  - /review-queue?view=all
---
## FLOW: select two statuses in the review queue Status filter as Local Reviewer

* Open the account switcher to change identity to Local Reviewer.

```js
I.click({"role":"button","text":"Your account"}, 'header.MuiAppBar-root')
```

> The account dialog lists role options including Local Reviewer; switching there exposes the Review queue and its filters.

* Select the Local Reviewer identity.

```js
I.click({"role":"menuitemradio","text":"Local Reviewer"}, 'div[role="dialog"][aria-label="Your account"]').at(1)
```

> The Review queue page renders with reviewer tabs and filters; use the first matching Local Reviewer menu item.

* Switch to the "All in my areas" tab to get a broader set of rows for filtering.

```js
I.click({"role":"tab","text":"All in my areas"}, 'div.MuiTabs-root')
```

> The Review queue tabs live in `div.MuiTabs-root`; this view scopes the grid to the reviewer's areas.

* Open the Status multi-select filter.

```js
I.click({"role":"combobox","text":"Status"}, '.MuiCard-root')
```

> The Status combobox opens a listbox with options including Under Review and Additional Info Needed.

* Select the first status option, "Under Review".

```js
I.click({"role":"option","text":"Under Review"})
```

> The Status listbox stays open after selecting an option so you can add another status.

* Select the second status option, "Additional Info Needed", while the listbox remains open.

```js
I.click({"role":"option","text":"Additional Info Needed"})
```

> Both selected statuses appear in the Status filter as chips/values.

* Close the Status listbox to inspect the filtered grid.

```js
I.pressKey("Escape")
```

> The Status filter then reads "Under Review, Additional Info Needed" and the grid is filtered to those two statuses.

## FLOW: switch to a Legal-only reviewer and open the All in my areas queue to see only Legal requests

* Open the account menu to switch identities.

```js
I.click({"role":"button","text":"Your account"}, 'header.MuiAppBar-root')
```

> The user menu lists Local Reviewer 2 and other roles.

* Select the Legal-only reviewer identity.

```js
I.click({"role":"menuitemradio","text":"Local Reviewer 2"}, 'div[role="dialog"][aria-label="Your account"]')
```

> Queue tabs appear with "Waiting in my areas" selected.

* Switch to the All in my areas view.

```js
I.click({"role":"tab","text":"All in my areas"}, 'div.MuiTabs-root')
```

> The view tab is selected, URL includes `view=all`, and every row's Review area is Legal.


