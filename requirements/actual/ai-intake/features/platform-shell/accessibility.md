# Accessibility and keyboard

[Features](../../README.md) › [Platform shell](../README.md) › Accessibility and keyboard

The rules that make every screen usable without a mouse and understandable to assistive technology: one main heading per page, a named menu landmark, names for icon-only controls, current-page marking, labelled search and account controls, polite loading and alert errors, dialogs that name and describe themselves, and focus and keyboard operation.

## Behaviors

- A loaded page has exactly one main heading: the top bar's page title inside the shell, or the system page's title without it.
- Every page sets the browser tab title to "<page title> - Intake Portal".
- The left menu is a navigation landmark named "Main menu".
- The current page's menu link is marked as the current page for assistive technology.
- From md up, the rail shows a button named "Expand menu" when collapsed and "Collapse menu" when expanded.
- The rail's button tells assistive technology whether the rail is expanded and which list it controls.
- From md up, an icon in the collapsed rail has an accessible name equal to its menu label.
- A focused menu item shows a 2 px white outline against the gradient.
- Below md, the top bar's menu button is named "Open menu".
- The phone drawer's menu is a navigation landmark named "Main menu".
- Escape closes a phone drawer that is open.
- The account button is named "Your account".
- Pressing the account button opens a dialog named "Your account".
- Escape closes the open account menu.
- The account button tells assistive technology whether its menu is open.
- The notifications button is named "Notifications, N unread" when notifications are unread.
- The notifications button is named "Notifications" when nothing is unread.
- The bell's visible count is hidden from screen readers so it is not read twice.
- The notifications panel is a dialog named "Notifications".
- The top bar's search field is labelled "Search requests".
- Below md, the search is a button named "Search".
- Below md, pressing the "Search" button opens the search field and puts focus in it.
- While the search field is open below md, the page title is hidden from view but stays available to screen readers.
- A loading area is announced politely as "Loading" and shows a progress indicator.
- A failed area is announced as an alert.
- A failed area offers "Try again" when it can retry.
- An empty result is not announced as an alert or a status.
- A phone notice is not announced as an alert or a status.
- A status chip shows the status as text, never by colour alone.
- Links are bold and not underlined, so they are not distinguished by colour alone.
- A dialog is named by its title and described by what happens.
- A dialog with a required comment marks the comment as required.
- A dialog with a required comment shows "This is required" when the comment is left empty.
- A dialog's confirm button is on the right and its cancel button on the left.
- A dialog keeps keyboard focus inside it while it is open.
- Escape closes a dialog that is not busy.
- A menu item is a link that can be focused with Tab and opened with Enter.
- The rail's button and the icon-only buttons can be focused with Tab and pressed with Enter or Space.
- A dialog's actions can be focused with Tab and pressed with Enter.
- A No access or notice heading is a level 2 heading under the page title.
- A whole-page system message is a main landmark.
- Automated accessibility checks find no violations on the Home page, the Page not found page, the shell menu and the visual-rule screens.
