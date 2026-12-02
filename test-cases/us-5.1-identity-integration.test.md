<!-- suite
tags: test, us-5.1, identity, sso, session, regression
-->

# US 5.1 — Identity Integration

A user signs in with the corporate identity and needs no separate portal username or password. The portal shows the signed-in name, email and roles, keeps the identity across reloads, and signs the user out when the platform session ends.

Source: `requirements/mvp-requirements-2026-11-03.txt` (local snapshot), User Story 5.1 AC1–AC6. Behaviour: `../ai-intake/docs/architecture.md` (DXM SSO, platform session), `../ai-intake/docs/app-behavior.md`; UI copy in `../ai-intake/frontend/src/i18n/en/common.json`.

Effective behaviour and requirement gaps in this release (D-36, D-37, D-39):

- **D-36** — the portal consumes the DXM platform session; it does not implement its own SAML 2.0 or OIDC client. The user authenticates at the platform, and the portal reads the resulting identity. A portal-local password is never created or requested.
- **D-37** — the portal receives **name**, **email** and **roles** from DXM. Business unit and job title are not disclosed by the platform profile, so AC3 is met for name and email only.
- **D-39** — sign-in failures happen at the platform and are never visible to the portal; the portal cannot surface them to a Security Administrator. Failed-authentication visibility remains a platform/DXM control (AC6 not met in the portal).
- Session lifetime is the platform session; the portal does not run its own idle timer. Re-authentication and expiry are controlled by DXM (AC5 is a platform setting).
- Locally, and only locally, the app's fake-user switcher substitutes for SSO.
- The identity comes from a trusted platform principal; an unknown or disabled principal is refused without the portal creating an account.

Automation:

- `tests/api/us-5.1-identity-integration.test.ts` — AC1/AC2 (identity and environment are stable across sessions, admin-readable profile and grants, no local password endpoints), refusal of an unknown principal with no account creation, and sign-out. It also pins D-37: the platform profile discloses no business unit or job title.
- `tests/ui/us-5.1-identity-integration.test.ts` — AC2/AC3 on the mocked UI: the account menu shows name, email and roles, asks for no portal password, and is read-only (no edit fields and no business-unit/job-title attributes); switching identity reloads the shell with that user's roles.
- `tests/e2e/us-5.1-identity-journey.test.ts` — AC2/AC3/AC4 end to end: the real sign-in identity persists across a reload, and the local fake-user switch changes the role-based menu.
- `tests/ui/session-expired.test.ts` — AC5 on the mocked UI: a 401 while a page is open reloads once, and a continued 401 shows **Your session has ended** without the menu.

Preconditions (common to all cases):

- `requester1` is the default persona; the account menu is behind the user's name (local names: `Local Requester`, `Local Reviewer`, `Local Reviewer 2`, `Local Admin`, `Local Observer`).
- Below the `md` width the main menu is a drawer behind **Open menu**; the account menu is always in the header.
- `${portalUrl}` is the portal's canonical entry URL; local app is `http://127.0.0.1:5173`, local API is `http://127.0.0.1:8080`.
- Dev data is disposable; do not use real or confidential data.

<!-- test
type: manual
priority: critical
tags: test, us-5.1, ac2, ac3, sso, smoke
-->

# The account menu shows the corporate identity and asks for no portal password

A signed-in user must see the identity the platform supplied and must never be asked for a portal-specific password (US 5.1 AC2, AC3).

Requirement: `US 5.1 AC1`, `US 5.1 AC2`, `US 5.1 AC3`.

## Steps

- Open `${portalUrl}` while signed in through the platform
  *Expected*: The app opens without a portal login form, username field or password field.
- Open the account menu in the top-right
  *Expected*: The sign-in name is shown as a heading, the email is shown below it, and **Roles:** lists the granted roles (for example Requestor).
- Reload the page
  *Expected*: The same name, email and roles are shown; no re-authentication prompt appears while the platform session is valid.
- Inspect the page and network traffic for a portal password or credentials endpoint
  *Expected*: No portal password input and no `/login` or password endpoint is used; only the platform session is present.
- Sign out from the account menu
  *Expected*: The local session ends and the next call is refused; the user returns to the platform sign-in when the platform session is also ended.

<!-- test
type: manual
priority: major
tags: test, us-5.1, ac3, profile, attributes, gap
-->

# Profile attributes come from the identity provider, not from portal-edited fields

Name, email and roles must come from the platform identity; the portal must not offer a way to edit them (US 5.1 AC3, D-37).

Requirement: `US 5.1 AC3`, `US 5.1 AC4`; gap `D-37`.

## Steps

- Sign in as a known persona and open the account menu
  *Expected*: The name, email and roles match that person's DXM profile and role mappings.
- Try to edit the name or email from the account menu or a profile page
  *Expected*: There is no edit control; the portal profile is read-only.
- Check whether business unit and job title are shown anywhere in the account menu or profile
  *Expected*: They are not shown; DXM does not disclose them to the portal (D-37). Name, email and roles are the synchronised attributes.
- Sign in as a second persona
  *Expected*: The menu shows the second person's name, email and roles; no values from the first session remain.

<!-- test
type: manual
priority: major
tags: test, us-5.1, ac5, session, expiry, platform
-->

# Session expiry and re-authentication follow the platform session

The portal must not outlive the platform session; expiry is configured in DXM, not by a portal idle timer (US 5.1 AC5, D-36).

Requirement: `US 5.1 AC5`; gap `D-36`.

## Steps

- Sign in and note the platform session lifetime for the environment
  *Expected*: The lifetime is a DXM configuration; the portal exposes no separate timeout setting.
- Leave the app idle until the platform session expires, then reload or call any API
  *Expected*: The request is refused (401/403) and the user is sent to the platform sign-in; the portal does not keep serving the old identity.
- End the platform session in another tab, then use the portal
  *Expected*: The portal's next call is refused and the session is cleared.
- Sign in again through the platform
  *Expected*: A new session is issued and the current identity and roles are read again.

<!-- test
type: manual
priority: major
tags: test, us-5.1, ac6, failed-auth, security, gap
-->

# Failed authentication is a platform event and is not surfaced by the portal

The portal never sees a failed sign-in, so it cannot show or log the event; Security Administrators read it from DXM (US 5.1 AC6, D-39).

Requirement: `US 5.1 AC6`; gap `D-39`.

## Steps

- Attempt a sign-in with wrong corporate credentials at the platform entry point
  *Expected*: The platform refuses the sign-in; the portal is not reached and creates no session.
- Attempt to call a portal page or API directly without a platform session
  *Expected*: The portal refuses with 401/403 and creates no account and no session.
- Look for a failed-authentication list in the portal's admin area (Users, Audit log)
  *Expected*: There is none; the portal only records actions of already-authenticated users (D-39). Use DXM/platform logs for sign-in failures.
- Confirm that a valid sign-in after a failure still works and shows the correct identity
  *Expected*: The failed attempt does not lock or alter the portal account.

<!-- test
type: manual
priority: major
tags: test, us-5.1, ac1, ac4, local, switcher, roles
-->

# On local, switching the fake user changes identity and role-based access

Local non-production builds substitute the platform with fake users; switching one must replace identity and roles exactly as a new platform sign-in would (US 5.1 AC1, AC4; D-36).

Requirement: `US 5.1 AC1`, `US 5.1 AC4`; local-only substitute for `D-36`.

## Steps

- On local, open the account menu and choose **Local Admin**
  *Expected*: The menu shows `Local Admin`; **Admin** and **Review queue** appear in the main menu.
- Choose **Local Reviewer**
  *Expected*: The menu shows `Local Reviewer`; **Review queue** remains and **Admin** disappears.
- Choose **Local Observer**
  *Expected*: The menu shows `Local Observer`; **All requests** and **Dashboards** appear; **Review queue** and **Admin** disappear.
- Reload after each switch
  *Expected*: The chosen identity and its role-based menu remain.
- Repeat on Dev or UAT
  *Expected*: The switcher and the **Local user** section are absent; sign-in is the platform SSO.

<!-- test
type: manual
priority: critical
tags: us-5.1, ac5, session, expiry, smoke
-->

# A session that ends while a page is open shows Your session has ended

The portal follows the platform session and never leaves the user on a broken page (US 5.1 AC5; Spec 4.15).

Requirement: `US 5.1 AC5`.

## Steps

- Sign in and open _My requests_
  *Expected*: The page and its menu load normally.
- End the platform session (sign out in another tab, or let the platform session expire), then trigger a page read (for example reload or change a filter)
  *Expected*: The first `401` reloads the page, which goes through the platform sign-in.
- If the session is still refused after that reload
  *Expected*: The page shows **Your session has ended**, **Sign in again to continue.** and a **Sign in again** button.
  *Expected*: The main menu and account menu are not shown.
- Select **Sign in again**
  *Expected*: The page reloads through the platform sign-in; a working session returns to the portal.
- Repeat on local with a mocked `401` on `/api/me` after a reload
  *Expected*: The same page shows, without a reload loop.
