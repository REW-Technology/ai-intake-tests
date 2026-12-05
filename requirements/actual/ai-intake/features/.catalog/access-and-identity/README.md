# Access and identity

[Catalog](../README.md) › Access and identity

The catalog for how a person gets into the DLR Intake Portal, how the portal knows who they are and what they may do, and how they leave. Each feature lists the implementation files and the tests that prove it.

## Features

- [Sign in and first visit](sign-in.yaml) — how a person is signed in, identified and given a portal record.
- [Session, expiry and reload](session-lifecycle.yaml) — how a session is checked, when the portal reloads, and when it says the session has ended.
- [Roles resolved from mappings](roles-and-access.yaml) — how DXM attributes, Entra groups, emails and settings give roles, review areas and observer scope, and what each role may open.
- [User menu and profile](user-menu.yaml) — the account menu with the person's name, email, roles and review areas, and the local user switcher.
- [Sign out](sign-out.yaml) — how the portal ends a session and sends the browser to the platform's sign-out page.
- [No portal access](no-portal-access.yaml) — what a person with no role sees, and what everyone but the bootstrap Administrators sees while the portal is closed.
