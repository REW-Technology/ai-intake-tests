# Notifications

[Features](../README.md) › Notifications

How the portal tells people that something happened. A signed-in user with a portal role has a notifications bell in the top bar and a Notifications page for their own notifications. Events across the request's life — submission, a new step in a review queue, assignment, a question and its reply, rejection, override, withdrawal, overdue steps, reminders, escalation and delegation — write an in-portal notification and queue an email to the same person. Emails leave an outbox through DXM's Notifications API, with retries, a hold when the portal's own email setup is refused, a 24-hour expiry, and two switches that suppress email.

## Features

- [In-portal notifications](in-app-notifications.md) — the bell, the unread count, the panel, the Notifications page, who gets what, and reading and marking notifications.
- [Email delivery](email-delivery.md) — the outbox, templates, DXM delivery, retries, the hold, the expiry, the email switches and the background-jobs alert.
