# No portal access

[Features](../../README.md) › [Access and identity](../README.md) › No portal access

What a signed-in person sees when the portal has no role for them, or when the portal is closed and they are not a bootstrap Administrator. Both cases show one system page without the app shell, and the page's only action is Sign out.

## Behaviors

- A signed-in person with no role, while the portal is open, sees one page without the menu showing "You don’t have access to the AI Intake Portal" and "If you need access, contact the AI Intake Portal administrators."
- The No access to the portal page appears whatever address the person opens, because there is no page their roles allow.
- The No access to the portal page's only action is "Sign out", with no links and no account button.
- The No access to the portal page sets the tab title to "You don’t have access to the AI Intake Portal - Intake Portal".
- While the portal is closed, a person who is not a bootstrap Administrator sees "Coming soon", "The AI Intake Portal isn't open yet." and "Sign out", without the menu.
- A bootstrap Administrator uses the closed portal as usual.
- A person with no role can sign out from the No access to the portal page and return with another account.
- The portal never shows the app shell to a person with no role.
