---
url: /my-requests
title: My requests - Intake Portal
related:
  - /search?q=Seed%20Under%20review%202
  - /search?q=zzz-no-such-request-999
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc?section=systems-involved
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc?section=funding-information
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc?section=title
  - /drafts/1b2e7b84-4b82-4419-bc70-1ea073e30fcc?section=attachments
  - /requests/bc8739ff-885d-4c07-90dc-4ab457b37b57
---
## FLOW: filter own requests by submitted from date
* Scroll to the Submitted from month segment, open it, and enter December.
```js
I.scrollTo('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]');
I.click('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]');
I.type('12');
```
> The Submitted from date picker month segment is focused for day and year entry.
* Enter the day and year for Submitted from.
```js
I.type('04');
I.type('2026');
```
> Submitted from shows Dec 4, 2026; Submitted to stays empty; the grid filters by submitted date.
---

## ACTION: focus the submitted from date picker month segment
```js
I.click('.MuiPickersTextField-root:has-text("Submitted from") [aria-label="Month"]')
```
---

## FLOW: filter own requests by business unit and clear it
* Open the Business unit filter dropdown.
```js
I.click({ role: 'button', text: 'Open' })
```
> The Business unit combobox expands to options such as QA AHK risk (AHK), QA ARH budget (ARH), QA ASP policy, and QA BIA model.
* Select a business unit option.
```js
I.click({ role: 'option', text: 'QA AHK risk (AHK)' })
```
> A Clear button appears in the autocomplete and the grid narrows to matching rows.
* Clear only the Business unit filter.
```js
I.click('.MuiAutocomplete-root button[aria-label="Clear"]')
```
> The combobox empties and the unfiltered request list returns.
---

## FLOW: filter own requests by one or more statuses
* Open the Status multi-select filter.
```js
I.click({ role: 'combobox', text: 'Status' })
```
> A Status listbox opens with Draft, Submitted, Under Review, Architecture Review, Information Requested, Approved, Rejected, Withdrawn.
* Select the first status.
```js
I.click({ role: 'option', text: 'Under Review' })
```
> The listbox stays open so more statuses can be added.
* Select an additional status if needed.
```js
I.click({ role: 'option', text: 'Withdrawn' })
```
> The Status combobox shows applied values as chips.
* Dismiss the listbox so the grid is readable.
```js
I.pressKey("Escape")
```
> The listbox closes and the grid shows only matching statuses.
* Clear filters to restore the full list.
```js
I.click({ role: 'button', text: 'Clear filters' })
```
> The Status combobox empties and the unfiltered first page returns.
---

## FLOW: narrow own requests by request type tab and status
* Select the request type tab.
```js
I.click({ role: 'tab', text: 'AI Initiative' })
```
> The tab becomes selected and the grid shows only AI Initiative requests.
* Open the Status multi-select filter.
```js
I.click({ role: 'combobox', text: 'Status' })
```
> The Status listbox opens with available status options.
* Pick the status to filter on.
```js
I.click({ role: 'option', text: 'Information Requested' })
```
> Choosing an option keeps the listbox open until dismissed.
* Dismiss the Status listbox.
```js
I.pressKey("Escape")
```
> The Status combobox shows the selection and the tab remains selected.
---

## FLOW: navigate pages in the own requests grid
* Advance to the next page.
```js
I.click({ role: 'button', text: 'Go to next page' })
```
> The footer advances to the next row range and the previous-page button becomes enabled.
* Return to the previous page.
```js
I.click({ role: 'button', text: 'Go to previous page' })
```
> The footer returns to the first range and the first row matches the original first page.
---

## ACTION: sort the requests data grid by request name
```js
I.click({ role: 'columnheader', text: 'Request name' });
```
---

## FLOW: search own requests by request-name fragment from the top bar
* Focus the top-bar search box.
```js
I.click({"role":"searchbox","text":"Search requests"})
```
> The Search requests box is focused.
* Type a distinctive request-name fragment.
```js
I.type('Seed Under review 2')
```
> The fragment identifies the target request.
* Submit the search.
```js
I.pressKey("Enter")
```
> The request grid narrows to matching request names.
---

## FLOW: reply to a reviewer question from an Action needed card
* Click the reply textarea inside the target Action needed card.
```js
I.click('.MuiCardContent-root:has-text("Seed Under review 2") textarea[required]')
```
> Each card contains its own required textarea; scope by card title text.
* Type the reply into that card's textarea.
```js
I.fillField('.MuiCardContent-root:has-text("Seed Under review 2") textarea[required]', 'Providing the requested security architecture details')
```
> Filling the required textarea enables Send reply for that card.
* Click Send reply within the same card.
```js
I.click('Send reply', '.MuiPaper-outlined:has-text("Seed Under review 2")')
```
> A Reply sent message appears and the answered card leaves the Action needed block.
---
