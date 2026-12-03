---
url: /
title: Home - Intake Portal
related:
  - /drafts/d0c56b6d-0f04-44ef-ac18-87c1f9938944
  - /drafts/new?type=system-integration
  - /drafts/new?type=technology-procurement
  - /drafts/new?type=ai-initiative
  - /drafts/9e3520d8-08b3-4d8b-8271-854b5c61e1dd?section=title
  - /requests/3583934a-58a0-4e17-9308-2ccd0185e276
  - /search?q=DIB-1226
  - /drafts/new?type=data-access
  - /drafts/f41efc5a-087c-42f9-adef-7eaef9989f1b?section=title
---
## FLOW: save a Data Access draft and return Home to verify it in Your requests

* Click the Data Access card in the "What do you need?" section to open the request form

```js
I.click('Data Access', '.MuiCard-root:has-text("What do you need?")')
```

> The card sits inside a `.MuiCard-root` containing the "What do you need?" heading; clicking it opens the Data Access request form with an empty Request name field.

* Fill the Request name field to enable saving

```js
I.fillField('Request name', 'Data Access Draft PilotSave UsualPleasantGreen602')
```

> Entering a name marks the Request name section complete and enables the Save draft button.

* Click Save draft to persist the draft

```js
I.click({"role":"button","text":"Save draft"})
```

> The save fires `POST /api/drafts` returning 201 and the URL changes to `/drafts/<id>`, confirming the draft is stored server-side.

* Navigate back to Home to see the saved draft in Your requests

```js
I.click({"role":"link","text":"Home"})
```

> The Home page's "Your requests" list should now include the draft with a Draft status chip and "No ID yet · Data Access" metadata, indicating it was saved but not submitted.

## FLOW: search from the header with a partial request ID to open a results list

* Click the header search box to focus it

```js
I.click({"role":"searchbox","text":"Search requests"}, ".MuiToolbar-root")
```

> On the request detail page, the header search box sits inside `.MuiToolbar-root`; focusing it lets you type a new query without leaving the page.

* Type a partial request ID into the search box

```js
I.type("DIB-1226")
```

> A partial ID such as `DIB-1226` is enough to trigger the results view; searching the exact full ID from the header jumps straight to that request’s detail page instead.

* Submit the search with Enter

```js
I.pressKey("Enter")
```

> The app navigates to `/search?q=DIB-1226` and displays a "Results for \"DIB-1226\"" heading plus a results grid with columns Request name, Request ID, Request type, Status, and Last updated, including a row with request ID `DIB-1226-00346`.

## FLOW: save an AI Initiative draft and confirm it appears in Your requests on Home

* Click the AI Initiative type card in the "What do you need?" section to open a pre-typed draft

```js
I.click('AI Initiative', '.MuiCard-root:has-text("What do you need?")')
```

> The card lives inside a `.MuiCard-root` containing the "What do you need?" heading; clicking opens the request form with an empty "Request name" field and an unsaved draft state.

* Type the request name into the "Request name" field so the draft is identifiable later

```js
I.fillField('Request name', 'AI Initiative Draft PilotSave DrySparklingTan55')
```

> Filling this field flips the "Request name" section tab from Incomplete to Complete and enables the "Save draft" button, which only appears once there is something to save.

* Click "Save draft" to persist the draft

```js
I.click({"role":"button","text":"Save draft"})
```

> The save fires `POST /api/drafts` returning 201, and the URL switches to `/drafts/<id>` — proof the draft now has a server-side identity.

* Click the Home link in the global navigation to return to the Your requests list

```js
I.click({"role":"link","text":"Home"})
```

> The new entry shows up under "Your requests" as a link labeled with the exact request name, followed by "No ID yet · AI Initiative", a "Draft" chip, and a "Finish and submit" cue — i.e. saved but not yet submitted, with no DIB- request ID assigned.

## FLOW: start a Technology Procurement draft from its type card

* Click the Technology Procurement type card in the "What do you need?" section to open a pre-typed draft

```js
I.click('Technology Procurement', '.MuiCard-root:has-text("What do you need?")')
```

> The card lives inside a `.MuiCard-root` containing the "What do you need?" heading; clicking opens a new draft editor with an empty "Request name" field, no DIB- request ID, and a "Not saved yet" draft state.

---

## FLOW: start a System Integration draft from its type card

* Click the System Integration type card in the "What do you need?" section to open a pre-typed draft

```js
I.click('System Integration', '.MuiCard-root:has-text("What do you need?")')
```

> The card lives inside a `.MuiCard-root` containing the "What do you need?" heading; clicking opens `/drafts/new?type=system-integration` with an empty "Request name" field and a "Not saved yet" draft state (no DIB- request ID).

---

## FLOW: open an unfinished draft from your requests so the editor opens pre-filled

* Click the draft's title link in the Your requests list to open it

```js
I.click({"role":"link","text":"AI Initiative Draft Autotest Reload42 UnhappyAttractiveFuchsia284"})
```

> The link's accessible name is the exact draft name; opening it lands on `/drafts/...` ("Request form") with section tabs and the "Request name" input pre-filled with that same draft name.

