---
url: >-
  /search?q=%3Cscript%3Ealert(%22XSS%22)%3C%2Fscript%3E%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E%3Csvg%2Fonload%3Dalert(2)%3EAAAAAAAAAAAAAAAAAAAAAA
title: Search results - Intake Portal
---
## ACTION: test search-field handling of a combined XSS/emoji payload within the field's allowed input limit

Solution: Use the accessible searchbox locator, e.g. {role: 'searchbox', text: 'Search requests'}, rather than the form/input CSS selector. Keep the payload short enough to fit the 100-character limit; avoid padding with thousands of characters and oversized emoji strings, since that prevents the intended script/emoji combination from being submitted.

```javascript
I.click({role: 'searchbox', text: 'Search requests'})
I.fillField({role: 'searchbox', text: 'Search requests'}, '😀🔥💥🚀🧪<script>alert("FewDominantPink547")</script><img src=x onerror=alert(1)>FewDominantPink547😀🔥💥🚀🧪')
```



