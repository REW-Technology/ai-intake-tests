# Update and resubmit

[Features](../../README.md) › [Request intake](../README.md) › Update and resubmit

How a requester changes a Rejected request and sends it back to review. The form opens on the request's pinned release with the answers as they are and the fields the requester may not change read-only; the Attachments item takes new files that wait as pending; "Resubmit request" sends the answers and the files, keeps the Request ID and starts a new round in which every review area reviews again.

## Behaviors

- "Update and resubmit" is offered on a Rejected request, and opens the request's form.
- The form shows the request's answers on the release the request is pinned to, with the request type, the status and the Request ID.
- An answer the requester may not change when the request is Rejected shows read-only with "This answer can't change now".
- The Attachments item lists the request's files without Remove, and "Attach a file" uploads new files marked "Not sent yet".
- A new file can be removed until the resubmit, and the pending list is shared by the Attachments item and the Review page.
- "Go to review" opens the relaunch review with what is missing, every item read-only, the request's files and the new ones, and "Resubmit request".
- The relaunch review says "The request keeps its Request ID. Every review area reviews it again."
- "Resubmit request" sends the answers and the pending files, shows "Request resubmitted" and opens the request detail.
- The request keeps its Request ID and submit time, and the answers become a new revision.
- Every held step of the old round is cancelled, and a new round is planned in which every review area reviews again.
- A resubmit with a missing or invalid answer is refused, and a changed answer the requester may not change is refused.
- A resubmit after the request left Rejected shows "This request can't be changed now. Reload to see the latest."
- When a STEP question cannot be answered, the page says "If you can't answer a STEP question, withdraw the request or contact an administrator."
