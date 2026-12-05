# Sign out

[Features](../../README.md) › [Access and identity](../README.md) › Sign out

How a person leaves the portal. The portal forgets what it knows about the current session and answers the platform's sign-out address; the browser then goes there with a full navigation, and the platform ends the session. The same action is offered in the user menu and on the No access to the portal page.

## Behaviors

- Sign out in the user menu sends the browser to the platform's sign-out address, where the platform ends the session.
- Sign out on the No access to the portal page sends the browser to the same platform sign-out address.
- The portal answers the configured platform sign-out address.
- The local environment answers "http://localhost:5173/local-sign-out-stub".
- The portal refuses to start when the sign-out address is neither https nor http on localhost.
- Sign out without a signed-in session is refused with 401.
- Sign out without a valid CSRF token is refused with 403 and the code CSRF_TOKEN_INVALID.
- The Sign out button is disabled while sign-out runs and after it succeeds, so a second click cannot sign out twice.
- When sign-out fails, the person stays signed in and the portal says "Sign-out didn't work. Try again."
