---
url: '~/requests/[a-f0-9-]+~'
title: Request - Intake Portal
related:
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scores
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1/scores/ai-council/brief
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1?tab=scores&area=ai-council
mergedFrom:
  - /requests/e3e6e2a7-cfaf-4b17-85d0-e4e8e30109f1
---
## FLOW: open the council brief from a request's scores tab and return

* Open the Scores tab on the request detail page

```js
I.click({"role":"tab","text":"Scores"}, '[role="tablist"]')
```

> The Scores tab sits in the request detail tablist and shows the AI Council scorecard plus a Council brief link.

* Open the Council brief link from the Scores tab

```js
I.click({"role":"link","text":"Council brief"})
```

> The link navigates to the brief page (e.g., /requests/.../scores/ai-council/brief) where the Request card shows the request ID and the Scores card shows AI Council values.

* Return from the Council brief to the request Scores tab

```js
I.click({"role":"link","text":"Back to the scores"})
```

> The back link returns to the Scores tab with ?tab=scores&area=ai-council, and the Scores panel is active again.

## FLOW: open the Scores tab to read the AI Council scorecard

* Click the Scores tab in the request tab strip to switch the request detail view to scoring.

```js
I.click({"role":"tab","text":"Scores"}, '[role="tablist"]')
```

> The Scores tab becomes aria-selected and the URL updates to include `?tab=scores`; the panel then renders the AI Council scorecard with "Expected value" (3.20) and "Feasibility" (2.60) tables and per-criterion rows such as "Strategic alignment to the core business", "Scale and reuse" and "Technical viability" with their weights and scores.

---


