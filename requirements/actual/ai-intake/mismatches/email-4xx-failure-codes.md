# Email 401 and 403 hold the message, not fail it

Feature: [Notifications › Email delivery](../features/notifications/email-delivery.md)

## Difference

The code holds an email on 401 (after one fresh token) and 403 and fails it only on other 4xx codes; the sender summary
says any 4xx other than 429 fails at once.

- **Code:** 401 and 403 hold the message; 429 and 5xx retry; other 4xx fail. A held email stays PENDING with the attempt given back.
- **Comment:** "Refused for good (a 4xx other than 429): FAILED at once."
- **Spec:** agrees with the code — a 4xx other than 401 or 403 fails.

## Impact

Low. An operator or QA could expect a 403 to fail an email, while it actually stays PENDING and pauses the outbox for about 5 minutes.

## Solution

Change the summary to "a 4xx other than 401, 403 and 429".

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | 401/403 hold, 429/5xx retry, other 4xx fail | `backend/src/main/java/com/dlr/intake/notification/internal/DxmEmailSender.java:67-80` | 2026-11-18 |
| Comment | Any 4xx other than 429 fails at once | `backend/src/main/java/com/dlr/intake/notification/internal/EmailOutboxSender.java:21` | 2026-11-18 |
| Spec | A 4xx other than 401/403 fails | `docs/specs/slice-0d-email-and-requestors.md:61` | 2026-11-18 |
