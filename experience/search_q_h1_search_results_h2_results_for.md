---
url: /search?q=_*
title: Search results - Intake Portal
---
## FLOW: Clear the header search input "Search requests" and enter exactly the characters %_*&?#=+ then press Enter to submit the search

* Clear the header search input "Search requests" and enter exactly the characters %_*&?#=+ then press Enter to submit the search

```js
I.click({ "role": "searchbox", "text": "Search requests" });
I.pressKey(['Control', 'a']);
I.pressKey('Backspace');
I.type('%_*&?#=+');
I.pressKey('Enter');
```

---


