# Notifications

[Catalog](../README.md) › Notifications

The catalog for how the portal tells people that something happened: the in-portal bell, panel and Notifications page with who gets what and the read state, and email delivery through the outbox and DXM. Each feature lists the implementation files and the tests that prove it.

## Features

- [In-portal notifications](in-app-notifications.yaml) — the bell, the unread count, the panel, the Notifications page, who gets what, and reading and marking notifications.
- [Email delivery](email-delivery.yaml) — the outbox, templates, DXM delivery, retries, the hold, the expiry, the email switches and the background-jobs alert.
