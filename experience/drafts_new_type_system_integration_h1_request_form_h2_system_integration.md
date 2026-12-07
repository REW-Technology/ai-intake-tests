---
url: /drafts/new?type=system-integration
title: Request form - Intake Portal
---
## ACTION: enter the request name into the Request name field for a new draft

Solution: Use the ARIA textbox locator for the Request name input, e.g. I.fillField({"role":"textbox","text":"Request name"}, value). Avoid clicking or filling by the generic 'Request name' text because it is ambiguous and can match the duplicate label/tab instead of the actual textbox.

```javascript
I.fillField({"role":"textbox","text":"Request name"}, 'Pilot Draft 7412 UnpleasantCriminalLavender475')
```



