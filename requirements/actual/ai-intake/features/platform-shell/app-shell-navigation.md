# App shell and navigation

[Features](../../README.md) › [Platform shell](../README.md) › App shell and navigation

The frame around every page and how a person moves through the portal. From md up the left menu is a rail on the blue branding gradient that expands to show labels and the Digital Realty brandmark; below md it is a drawer opened from the top bar. The menu lists the pages a person's roles allow, marks the current page, and keeps Admin, Dashboards and the review areas item current on the pages under them. The top bar holds the page title, search, notifications and the account. A page the roles do not allow shows No access, an unknown address shows Page not found, and opening an app address directly loads the portal.

## Behaviors

- A signed-in person with at least one portal role sees the app shell around every page.
- The app shell has a left menu, a top bar and the page on a light grey (#F5F7FF) background.
- From md (900 px) up, the left menu is a permanent rail on a blue branding gradient with white content.
- The branding gradient runs from #1456E0 at the top to #0D2497 at the bottom.
- The rail starts collapsed at 72 px wide.
- The rail's "Expand menu" button widens the rail to 240 px.
- The expanded rail shows each menu item's label.
- The expanded rail shows the Digital Realty brandmark at its top.
- The rail's "Collapse menu" button returns the rail to 72 px and its icons only.
- The collapsed rail hides the brandmark.
- The collapsed rail shows the Digital Realty symbol at the top, hidden from screen readers.
- From md up, each icon in the collapsed rail shows a tooltip on its right with the item's label.
- Below md (under 900 px), the left menu is a drawer.
- The top bar's "Open menu" button opens the drawer from the left.
- The drawer shows the Digital Realty brandmark and every item's label.
- Choosing an item in the drawer opens its page.
- Choosing an item in the drawer closes the drawer.
- Widening the window to md or wider closes the drawer.
- Narrowing the window again after it closed at md does not reopen the drawer.
- The top bar stays at the top of the page while the page scrolls.
- The top bar shows the page title as the page's only h1.
- Below md the page title uses the smaller heading size.
- The top bar shows the search, the notifications bell and the account button to the right of the title.
- From md up, a page's own header actions, such as EXPORT, sit in the top bar left of the search.
- Below md, a page's own header actions sit at the top of the page content on the right.
- The menu marks the current page's item as the current page for assistive technology.
- The current page's menu item has a lighter background.
- The Admin item stays current on every page under Admin.
- The Dashboards item stays current on every page under Dashboards.
- The review areas item stays current on every page under it.
- The menu shows Home to every signed-in person with a portal role.
- The menu shows My requests to a person with the Requestor role.
- The menu shows Review queue to a Reviewer or an Administrator.
- The menu shows All requests to an Administrator or an Observer.
- The menu shows Dashboards to an Administrator or an Observer.
- The menu shows Admin to an Administrator.
- The menu shows a review areas item to a Reviewer or an Administrator who reviews at least one scoring area.
- The review areas item is named after the area when the person reviews exactly one scoring area.
- The review areas item is named "Review areas" when the person reviews more than one scoring area.
- The menu keeps this order: Home, My requests, Review queue, Review areas, All requests, Dashboards, Admin.
- A person with several roles sees each menu item once, in menu order.
- Opening a page the person's roles do not allow shows the No access page inside the shell, under the page's own title.
- Opening an address the app does not have shows Page not found inside the shell.
- A page whose feature is off in the environment shows Page not found.
- A Reviewer who opens /dashboards is taken to their review areas page.
- Opening an app address directly in the browser loads the portal and its page.
- A missing file address answers 404 and is not loaded as the app.
- The browser tab title is "<page title> - Intake Portal".
