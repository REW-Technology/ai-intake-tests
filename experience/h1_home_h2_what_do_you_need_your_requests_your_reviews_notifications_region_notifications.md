---
url: /
title: Home - Intake Portal
region: Notifications
related:
  - /requests?attention=OVERRIDE_REQUESTED
---
## FLOW: switch to Local Admin and open the Asked an administrator to submit attention queue from Home

* Open the account popover to access the role switcher

```js
I.click({"role":"button","text":"Your account"})
```

> The account popover opens with role options including Local Admin.

* Switch to the Local Admin perspective

```js
I.click({"role":"menuitemradio","text":"Local Admin"})
```

> Home now shows the Needs attention region with the “6 Asked an administrator to submit” tile.

* Click the Asked an administrator to submit attention tile

```js
I.click({"role":"link","text":"6 Asked an administrator to submit"})
```

> The All requests page opens with the attention filter set to Asked an administrator to submit and request rows displayed.

* Scroll to the grid footer to read the total count

```js
I.scrollTo('//table[contains(@class,"MuiTable-root")]/ancestor::div[contains(@class,"MuiPaper-root")]//div[contains(@class,"MuiTablePagination")] | //*[contains(text(),"of")]');
```

> The footer pagination total matches the count shown on the Home tile for this queue.


