# Session, expiry and reload

[Features](../../README.md) › [Access and identity](../README.md) › Session, expiry and reload

How the portal follows a live session and what a person sees when it ends. The platform owns the session; the portal asks who the session belongs to, keeps the profile current, and reloads once when a call comes back unauthenticated. A second unauthenticated answer soon after a reload becomes the Session expired page instead of another reload.

## Behaviors

- A 401 from any API call reloads the page once, so the gateway can sign the person in again.
- A gateway redirect to the sign-in page is handled as a 401.
- While the page reloads for a 401, the portal shows "Loading".
- While the page reloads for a 401, the portal keeps the failed call waiting for up to 10 seconds, with no error state first.
- A 401 that arrives within 60 seconds of a reload for a 401 stops reloading and shows "Your session has ended", "Sign in again to continue." and "Sign in again", without the menu.
- The Session expired page sets the tab title to "Your session has ended - Intake Portal".
- "Sign in again" reloads the page and counts as a reload, so a 401 straight afterwards shows the Session expired page instead of reloading again.
- A 401 on a page's own data call reloads the page once and shows no error state first.
- Two API calls with the same platform session within a minute see the same profile.
- A profile change the platform reports appears in the portal within a minute.
- A role mapping change applies on the person's next API call.
- The portal refreshes an unchanged stored profile at least every 15 minutes.
- When the platform cannot answer after the minute's answer is up, the API answers 503 even when the portal has the person's stored profile.
