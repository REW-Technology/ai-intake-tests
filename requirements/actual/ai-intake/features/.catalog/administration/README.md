# Administration

[Catalog](../README.md) › Administration

The catalog for the portal's administration: the Admin landing page and its screens for configuration releases, draft configuration editing, business units and the working calendar, role mappings, escalation users, the user directory, the audit log and the email outbox, plus the background-jobs warning on the Administrators' Home. Each feature lists the implementation files and the tests that prove it.

## Features

- [Admin landing page](admin-landing.yaml) — the Admin page's five cards, their addresses and descriptions, the back link, and the laptop-or-tablet notice on every admin screen.
- [Configuration releases](configuration-releases.yaml) — the live release, its download, the draft, starting, republishing and uploading a release, the requests on older releases, and the past releases.
- [Draft configuration editing](configuration-editing.yaml) — the Settings, SLA policies, Review areas and Scoring models tabs, Validate, Dry run, Publish and Discard draft.
- [Business units and working calendar](reference-data.yaml) — unit codes, names, missions, the one-time CSV import and export, and the non-working days by year.
- [Access role mappings](access-role-mappings.yaml) — mappings from a DXM attribute, Entra group or user email to a role, area or scope, standard mappings and their lock, with a reason.
- [Escalation users](escalation-users.yaml) — one escalation person per active review area, who is told when a late first response escalates a request.
- [Admin user list](admin-users.yaml) — everyone who signed in, their resolved roles and areas, and where each role comes from.
- [Audit log](audit-log.yaml) — every audited change newest first, its filters, an entry's before and after, and the CSV export.
- [Email outbox](email-outbox.yaml) — emails newest first with status, attempts and last error, one email's recipient address, and the held-email state.
- [Background job health](job-health.yaml) — the Administrators' Home warning for late jobs, held emails and failed Scope Summary Reports, and the late-job rule.
