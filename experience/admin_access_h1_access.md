---
url: /admin/access
title: Access - Intake Portal
---
## FLOW: add a role mapping with a review area and reason

* Open the Add mapping dialog from the Role mappings card.
```js
I.click({"role":"button","text":"Add mapping"}, ".MuiCard-root")
```
> Dialog shows Source, Role, Value, Review area, Reason, Cancel, Save; Source defaults to DXM attribute and Role defaults to Reviewer.

* Enter a unique DXM attribute value.
```js
I.fillField({"role":"textbox","text":"Value"}, 'aiintake:reviewer:pilot-test-001-extraCognitiveOlive956')
```

* Select the review area.
```js
I.click({"role":"combobox","text":"Review area"}, "div[role=\"dialog\"]")
I.click({"role":"option","text":"AI Council"})
```
> Listbox options include AI Council, CDO/AI, Compliance, and Legal.

* Fill the reason and save.
```js
I.fillField({"role":"textbox","text":"Reason"}, 'Adding test mapping for pilot scenario ExtraCognitiveOlive956')
I.click({"role":"button","text":"Save"}, "div[role=\"dialog\"]")
```
> Dialog closes, the new row appears in the Role mappings grid, and the pager total increments.

---

## FLOW: edit a role mapping's review area and save with a reason

* Open the row actions menu for the mapping.
```js
I.click({role: 'button', text: 'Actions for this mapping'}, '.MuiDataGrid-root')
```
> Row actions menu shows Edit and Remove.

* Choose Edit.
```js
I.click({role: 'menuitem', text: 'Edit'})
```
> Edit mapping dialog shows Source, Value, Role, Review area, Reason, Cancel, and Save.

* Select the new review area.
```js
I.click({role: 'combobox', text: 'Review area'}, 'div[role="dialog"]')
I.click({role: 'option', text: 'Compliance'})
```
> Listbox options include AI Council, CDO/AI, Compliance, and Legal.

* Fill the reason and save.
```js
I.fillField({"role":"textbox","text":"Reason"}, 'Editing pilot test mapping extraCognitiveOlive956 HiddenExperimentalRose702 to change review area')
I.click({role: 'button', text: 'Save'}, 'div[role="dialog"]')
```
> Dialog closes, edited row shows Review area Compliance, total remains 17 rows, and other rows are unchanged.

---

## FLOW: remove a role mapping with a reason

* Open the row actions menu for the mapping to remove.
```js
I.click({"role":"button","text":"Actions for this mapping"}, '.MuiDataGrid-root')
```
> Row actions menu shows Edit and Remove.

* Choose Remove.
```js
I.click({"role":"menuitem","text":"Remove"})
```
> Remove role mapping dialog opens with a Reason textarea, Cancel button, and Remove mapping button.

* Fill the required reason.
```js
I.fillField('div[role="dialog"] .MuiDialogContent-root textarea', 'Removing mapping created by add test AppropriateExceptionalLime507')
```
> Use dialog-scoped textarea selector instead of relying on the Reason label.

* Confirm removal.
```js
I.click({"role":"button","text":"Remove mapping"}, 'div[role="dialog"]')
```
> Dialog closes, the removed mapping no longer appears in the Role mappings grid, and the row count decreases by one.

---

## ACTION: enter reason in the remove role mapping dialog

```js
I.fillField('div[role="dialog"] .MuiDialogContent-root textarea', 'Removing mapping created by add test AppropriateExceptionalLime507')
```
