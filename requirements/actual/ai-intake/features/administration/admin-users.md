# Admin user list

[Features](../../README.md) › [Administration](../README.md) › Admin user list

The Administrator's directory of everyone who has signed in to the portal. The list gives each person's name, email, last seen time and the roles, review areas and Observer scope the portal resolves for them now, searchable by name or email. Opening a person shows where each role comes from and the DXM attributes last received, so an Administrator can tell a mapping from the portal's first Administrators setting, an email domain or the every-signed-in-user Requestor setting.

## Behaviors

- Users is the second tab of Access and is open to an Administrator only.
- The tab lists everyone who has signed in, sorted by name, 20 rows a page.
- The list has a search field "Search by name or email".
- A search matches users whose email, or a word of whose name, starts with the text, ignoring case, and is at most 100 characters.
- A new search starts again at the first page.
- The table has the columns "Name", "Email", "Last seen", "Roles", "Review areas" and "Observer scope".
- "Roles" reads "Requestor", "Reviewer", "Administrator" or "Observer" for each role the user resolves.
- "Observer scope" reads "Enterprise" or the business unit code.
- "Last seen" is the last time the portal read the user's profile.
- With no match the tab shows "No users match".
- Selecting a user's name opens a side panel with their email, "Where each role comes from" and "DXM attributes last received".
- A user with no stored attribute shows "None" under "DXM attributes last received".
- The side panel states "As of their last visit. DXM changes show after their next one."
- A role's source reads "Mapping: {{sourceType}} {{sourceValue}}", "The portal's first Administrators setting", "Their email domain" or "Every signed-in user (the Requestor setting is off)".
- A role's grant also names its review area or Observer scope.
- A user's roles are resolved from their stored profile and the current mappings and settings.
- A DXM change shows after the user's next visit, while a mapping change shows at once.
- The user list holds personal data for Administrators only, and nothing about users is logged.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
