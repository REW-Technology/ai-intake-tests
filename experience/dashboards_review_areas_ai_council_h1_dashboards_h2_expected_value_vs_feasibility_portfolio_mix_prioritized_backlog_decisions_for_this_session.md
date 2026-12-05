---
url: /dashboards/review-areas/ai-council
title: Dashboards - Intake Portal
---
## FLOW: open the review areas dashboard with an unknown area key to confirm it falls back to a valid area

* Navigate to the Review areas dashboard using a nonexistent area key
```js
I.amOnPage('/dashboards/review-areas/area-that-does-not-exist-qa')
```
> Instead of a blank panel, 404 or error state, the page falls back to the AI Council review area and renders the full dashboard: 'Expected value vs Feasibility', 'Portfolio mix', 'Prioritized backlog', and 'Decisions for this session', with exactly one 'Data as of' caption covering all four blocks.

## FLOW: set the next session date from the Decisions panel and verify it persists after reload

* Open the session date dialog from the Decisions for this session panel
```js
I.click({ role: 'button', text: 'Set session date' }, '#decisions')
```
> The dialog exposes Month, Day, and Year spinbuttons plus Cancel and Save.

* Focus the Month spinbutton and type the month
```js
I.click({"role":"spinbutton","text":"Month"}, '.MuiDialog-root');
I.type('12');
```

* Type the day into the Day spinbutton
```js
I.click({"role":"spinbutton","text":"Day"}, '.MuiDialog-root');
I.type('31');
```

* Type the year into the Year spinbutton
```js
I.click({"role":"spinbutton","text":"Year"}, '.MuiDialog-root');
I.type('2026');
```
> The Choose date button reflects the selected date, e.g. Dec 31, 2026.

* Confirm the newly chosen session date with Save in the dialog
```js
I.click({ role: 'button', text: 'Save' }, '.MuiDialog-root')
```

* Reload the dashboard to verify the session date is persisted
```js
I.refreshPage();
```
> After reload, the Decisions for this session panel still shows the selected session date.


