# Edit answers

[Features](../../README.md) › [Request intake](../README.md) › Edit answers

How the requester changes a submitted request's answers while the request is Information Requested. The form opens on the request's own pinned release with the answers as they are, the fields the requester may not change are read-only, and "Save changes" writes a new revision without moving the request's status or its review plan.

## Behaviors

- "Edit answers" is offered on a request while its status is Information Requested, and opens the request's form.
- The form shows the request's answers on the release the request is pinned to, with the request type, the status and the Request ID.
- An answer the requester may not change in this status shows read-only with "This answer can't change now".
- The business unit cannot change after submit, and shows read-only.
- An edit leaves out the Attachments item and "Review and submit".
- "Save changes" saves the whole set of answers as a new revision, shows "Answers saved" and opens the request detail.
- A save leaves the request's status and its review plan as they were.
- A save with a missing or invalid answer is refused, and the page shows "Finish these before you save" with each item.
- A save that changes a locked answer is refused, and the locked answer shows "This answer can't change now".
- A save with a version older than the request shows "This request changed. Reload to see the latest" with "Reload".
- A save after the request left Information Requested shows "This request can't be changed now. Reload to see the latest."
- Leaving the form with unsaved changes asks "Leave without saving?".
