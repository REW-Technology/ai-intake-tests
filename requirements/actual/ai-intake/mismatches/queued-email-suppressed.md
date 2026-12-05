# A queued email can be SUPPRESSED, not only PENDING

Feature: [Notifications › Email delivery](../features/notifications/email-delivery.md)

## Difference

The code queues a SUPPRESSED email when a switch stops the address, while its contract says each notification gets one
PENDING email.

- **Code:** A notification queues SUPPRESSED when the email switch stops the address, otherwise PENDING; a restricted recipient is stored SUPPRESSED at queue time.
- **Comment:** "one PENDING email with each".

## Impact

Low. Readers may assume every notification yields a sendable PENDING email; with email off or a restricted recipient list, some are SUPPRESSED and never sent.

## Solution

Say "one email with each: PENDING, or SUPPRESSED when a switch stops it".

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | SUPPRESSED when a switch stops the address, otherwise PENDING | `backend/src/main/java/com/dlr/intake/notification/internal/NotificationWriter.java:115-120` | 2026-11-18 |
| Test | An unlisted recipient is SUPPRESSED at queue time | `backend/src/test/java/com/dlr/intake/notification/EmailAllowedRecipientsIT.java:50-54` | 2026-11-18 |
| Comment | One PENDING email with each | `backend/src/main/java/com/dlr/intake/notification/internal/NotificationWriter.java:36` | 2026-11-10 |
