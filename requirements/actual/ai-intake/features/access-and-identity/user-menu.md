# User menu and profile

[Features](../../README.md) › [Access and identity](../README.md) › User menu and profile

The account menu in the top bar shows the person the portal has signed in, with the roles and review areas it has resolved for them. In the local environment the same menu switches between the fake users; outside local it does not.

## Behaviors

- The top bar shows an account button named "Your account" that opens the user menu.
- The user menu shows the person's name and email.
- The user menu shows "Roles: <role names>", naming the roles "Requestor", "Reviewer", "Administrator" and "Observer".
- The user menu shows "Review areas: <area names>" when the person reviews at least one area.
- The Review areas line uses the live configuration's names.
- An area key with no name shows as the key.
- The user menu leaves out the Review areas line when the person reviews no area.
- In the local environment the user menu lists the fake users under "Local user", with a check mark on the current one.
- Picking a fake user in the local environment remembers the choice and reloads the page as that person.
- Outside the local environment the user menu has no fake user list.
- The user menu ends with Sign out.
- The user menu opens as a dialog labelled "Your account".
