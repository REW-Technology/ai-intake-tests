# Admin landing page

[Features](../../README.md) › [Administration](../README.md) › Admin landing page

The door to the portal's administration, open to Administrators only. It offers one card per admin screen — Configuration, Access, Business units and calendar, Audit log and Email outbox — each a link to that screen with a short description. Every admin screen sits under this page and shows a link back into administration, and below the small breakpoint replaces itself with a notice to use a laptop or tablet.

## Behaviors

- The Admin page is at `/admin` and is open to an Administrator only.
- The Admin page shows five cards in this order: "Configuration", "Access", "Business units and calendar", "Audit log" and "Email outbox".
- The "Configuration" card reads "Releases, settings, SLA policies and review areas" and links to `/admin/configuration`.
- The "Access" card reads "Role mappings, users and escalation users" and links to `/admin/access`.
- The "Business units and calendar" card reads "Business unit codes and non-working days" and links to `/admin/business-units`.
- The "Audit log" card reads "Every audited change, with its reason" and links to `/admin/audit-log`.
- The "Email outbox" card reads "Emails sent, waiting, held or suppressed" and links to `/admin/email-outbox`.
- Every admin screen other than the Admin page shows a back link "Admin".
- The draft page and the requests-on-older-releases page show a back link "Configuration" instead of "Admin".
- Below the small breakpoint an admin page shows the heading "Use a laptop or tablet" and "Admin pages need a wider screen." instead of its content.
- The Admin page does not link to itself.
