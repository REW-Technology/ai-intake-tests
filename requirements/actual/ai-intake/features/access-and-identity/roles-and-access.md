# Roles resolved from mappings

[Features](../../README.md) › [Access and identity](../README.md) › Roles resolved from mappings

How the portal turns a person's platform profile and the Administrator's role mappings into the four portal roles, their review areas and their observer scope, and what those roles open. Roles come from DXM attributes, Entra groups, user emails, email domains and the first Administrators setting, and are resolved again on every API call.

## Behaviors

- A signed-in person holds any of four roles: Requestor, Reviewer, Administrator and Observer.
- A person's roles are listed with Requestor first, then Reviewer, Administrator and Observer.
- A role appears at most once in a person's list.
- With the requestor setting off, every signed-in person is a Requestor.
- With the requestor setting on, a person is a Requestor only through a Requestor role mapping or an email address in a listed domain.
- With the requestor setting on, a person with no matching mapping and no listed email domain holds no role.
- An attribute role mapping gives its role when the person holds that attribute exactly, letter case included.
- An Entra group role mapping gives its role when the person holds that group exactly.
- An email role mapping gives its role when its address equals the person's email, ignoring letter case.
- A Reviewer role mapping also names the review area the person reviews.
- A person's review areas are sorted and each appears once.
- An Observer role mapping also names the business unit code or enterprise the person observes.
- A person's observer scopes are sorted and each appears once.
- The scope enterprise covers every business unit.
- An email in the configured bootstrap Administrators list makes the person an Administrator whatever the role mappings give, ignoring letter case and surrounding spaces.
- A closed portal gives every person except a bootstrap Administrator no role, whatever their role mappings give.
- A bootstrap Administrator uses the closed portal as usual.
- A person with no role may view only their own profile and sign out.
- A person with no role is refused every other action with 403.
- The portal refuses an action the person's roles do not allow with 403, even when the page hides the button.
- A request the person may not see answers 404, so the portal does not reveal that it exists.
- A Reviewer without the Requestor role can read forms, request types, business units and their own information requests.
- A Reviewer without the Requestor role cannot start a request.
- A Reviewer without the Requestor role does not see My requests in the menu or as a page.
- Home appears in the menu for every person who holds at least one role.
- My requests appears in the menu for a Requestor.
- Review queue appears in the menu for a Reviewer and an Administrator.
- Review areas appears in the menu for an Administrator or Reviewer who has at least one scoring area.
- When the person has exactly one scoring area, the Review areas item takes the area's name.
- All requests appears in the menu for an Administrator and an Observer.
- Dashboards appears in the menu for an Administrator and an Observer.
- Admin appears in the menu for an Administrator.
- A person who opens a page their roles do not include sees "You don't have access to this page", "Your roles: <role names>" and "Go to Home", inside the app shell.
