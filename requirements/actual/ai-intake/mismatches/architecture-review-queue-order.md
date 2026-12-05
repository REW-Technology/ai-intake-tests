# Architecture reviewers see waiting area steps, priority first

Feature: [Review workflow › Review queue](../features/review-workflow/review-queue.md)

## Difference

The requirements say Architecture reviewers see a queue of requests assigned to them sorted by submission date; the
Waiting view lists unassigned Received steps in the reviewer's areas and every view sorts High priority first, then
Medium, then Low, then the oldest submission.

- **Code:** "Waiting in my areas" is Received steps with no assignee in the reviewer's areas; the queue orders by priority before submission time.
- **Requirements:** "a queue of requests assigned to them, sorted by submission date."

## Impact

Low to medium. A tester expecting only assigned requests in submission order instead sees unassigned area steps and priority-first ordering.

## Solution

Update the acceptance criterion to the three views and the priority-first order, or change the queue if the criterion is authoritative.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Waiting = Received, no assignee, in the reviewer's areas | `backend/src/main/java/com/dlr/intake/workflow/internal/ReviewQueue.java:211-214` | 2026-11-15 |
| Code | Order by priority, then submitted time | `backend/src/main/java/com/dlr/intake/workflow/internal/ReviewQueue.java:162-164` | 2026-11-15 |
| Requirements | "assigned to them, sorted by submission date." | `docs/requirements/mvp-requirements-2026-11-03.txt:389-390` | 2026-11-05 |
