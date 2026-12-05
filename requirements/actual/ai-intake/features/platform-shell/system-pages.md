# System pages

[Features](../../README.md) › [Platform shell](../README.md) › System pages

The pages the portal shows when it cannot show a normal page: No access for a page the roles do not allow, Not found for an unknown address, Service unavailable when the profile cannot be read, a page error when a page cannot load or render, Session expired when sign-in has ended, No access to the portal for a signed-in person with no role, and Coming soon while the portal is closed. Some sit inside the app shell; the whole-page messages do not.

## Behaviors

- A signed-in person with no portal role, while the portal is open, sees one page without the app shell headed "You don’t have access to the AI Intake Portal".
- The No access to the portal page shows "If you need access, contact the AI Intake Portal administrators."
- The No access to the portal page's only action is "Sign out".
- The No access to the portal page appears at every address.
- While the portal is closed, a person who is not a bootstrap Administrator sees "Coming soon" and "The AI Intake Portal isn't open yet." without the app shell.
- The Coming soon page's only action is "Sign out".
- A bootstrap Administrator uses the closed portal as usual.
- Opening a page the person's roles do not allow shows the No access page inside the app shell, under the page's own title.
- The No access page shows "You don't have access to this page".
- The No access page shows "Your roles: <role names>".
- The No access page shows a "Go to Home" link.
- Opening an address the app does not have shows Page not found inside the app shell.
- The Page not found page shows "Check the address, or go back to Home."
- The Page not found page shows a "Go to Home" link.
- A page that cannot load or render shows "The portal isn't available right now" and "Try again in a moment." without the app shell.
- The page-error page never shows the error itself or its details.
- The page-error page's "Try again" reloads the page.
- When the profile cannot be loaded, the portal shows "The portal isn't available right now" and "Try again in a moment." without the menu.
- The profile-error page's "Try again" asks for the profile again without reloading the page.
- A 401 that arrives within 60 seconds of a reload for a 401 shows "Your session has ended" and "Sign in again to continue." without the app shell.
- The Session expired page's "Sign in again" reloads the page.
- A whole-page message without the app shell is one centred card with one main heading, one message and one action.
- A whole-page message without the app shell sits on the light grey background and reads the same on a phone.
- Every system page sets the browser tab title to "<title> - Intake Portal".
- The Session expired, Service unavailable, page-error, No access to the portal and Coming soon pages show no menu and no account button.
- The No access and Page not found pages are shown inside the app shell.
- A page whose feature is off in the environment shows Page not found.
