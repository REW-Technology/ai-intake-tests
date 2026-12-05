# Notification recipients for held, resumed and cancelled steps

Feature: [Notifications › In-portal notifications](../features/notifications/in-app-notifications.md)

## Difference

The code notifies the requester (and, on rejection, every Administrator; on override, the reviewer who did not
recommend) as well as the affected step assignees; the module contract says those steps notify their assignee only.

- **Code:** Rejection sends to the requester, Administrators and held-step assignees; override sends to the requester, the not-recommending reviewer and resumed-step assignees; withdrawal sends to cancelled-step assignees only.
- **Comment:** "Held, resumed and cancelled steps notify their assignee only; a step nobody was assigned notifies nobody."

## Impact

Medium. QA or a maintainer reading the contract may expect only assignees and raise a false bug, or miss a required recipient when testing rejection or override.

## Solution

Reword the comment to match the table: rejection tells the requester, Administrators and held assignees; override tells the requester, the not-recommender and resumed assignees; withdrawal tells cancelled assignees only.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Recipient sets for rejection, override and withdrawal | `backend/src/main/java/com/dlr/intake/notification/internal/NotificationRecipients.java:138-147` | 2026-11-10 |
| Comment | Held/resumed/cancelled steps notify their assignee only | `backend/src/main/java/com/dlr/intake/notification/internal/NotificationRecipients.java:41-42` | 2026-11-10 |
| Spec | Rejection and override recipients as the code does | `docs/specs/slice-5-review-screens.md:336-337` | 2026-11-10 |
