# Sign in and first visit

[Features](../../README.md) › [Access and identity](../README.md) › Sign in and first visit

How a person arrives at the DLR Intake Portal and becomes a known user. On Dev and Prod a platform session names the person and the portal reads that person's profile before showing a page; locally a fake user stands in for the platform. The first signed-in call creates the person's portal record, which keeps a stable id on later visits.

## Behaviors

- A person who opens the portal on Dev or Prod is signed in by the platform session, and the portal shows them as the person the platform names.
- The portal loads the signed-in person before it shows a page, so the first page already has the person's name, email, roles and review areas.
- A person's portal record is created the first time the portal sees their platform profile, and the same person keeps the same portal id on later calls.
- The portal uses the platform username as the person's display name, and their email when the platform gives no username or a blank one.
- The portal stores the person's email in lower case.
- A request to the API with no platform session is refused with 401, without a sign-in challenge header.
- A platform answer that redirects to the sign-in page is treated as not signed in, and the API answers 401.
- A bearer token or any cookie other than the platform session cookie signs nobody in.
- When the platform cannot answer who a session belongs to, the API refuses the call with 503.
- When the signed-in person's profile cannot be loaded, the portal shows "The portal isn't available right now", "Try again in a moment." and "Try again", without the menu.
- In the local environment the signed-in person is the fake user named by the "X-Local-User" header, else by the "intake-local-user" cookie, else Local Requester.
- A local user id the portal does not know is refused with 400 and the code LOCAL_USER_UNKNOWN, and no person is created.
- The fake-user header and cookie have no effect on Dev or Prod: a request with only "X-Local-User" is refused with 401, and a valid platform session still names the person.
