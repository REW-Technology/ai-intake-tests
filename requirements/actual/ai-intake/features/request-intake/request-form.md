# Request form and draft saving

[Features](../../README.md) › [Request intake](../README.md) › Request form and draft saving

How a requester fills a request type's form, item by item, and how the portal keeps the draft. A new form is not saved until something is typed; saves then run one at a time, on "Save draft", when an item is left, every 30 seconds while answers changed, and before leaving the form inside the portal. The portal takes a save at the draft's version and reports a save from another window.

## Behaviors

- The form's stepper lists the Request name first, then the shown sections and the triggered STEP sets in form order, then Attachments and "Review and submit".
- Each stepper item shows "Complete", "Incomplete" or "Has errors", and an optional section is marked "Optional".
- A requester opens any item from the stepper, and the open item's heading takes the focus.
- On a new form the requester sees the request type, "Draft" and "Not saved yet", and "Save draft" stays disabled until something changes.
- The first save creates the draft on the live release, and the address becomes the draft's own without a new history entry.
- A save happens on "Save draft", when the requester leaves an item, every 30 seconds while answers changed, and before the form is left inside the portal.
- While a save is on its way the form shows "Saving", and after it the form shows "Last saved" with the time.
- A save keeps an invalid answer as typed and shows its error, so nothing typed is lost.
- A save with a version older than the saved draft shows "This draft changed in another window. Reload to see the latest." with "Reload", and no further save is tried.
- A failed save shows "Your changes could not be saved. They are still on this page." with "Retry", and the answers stay on the page.
- When a save fails while the requester leaves the form inside the portal, the form asks "Your changes could not be saved. Leave anyway?" with "Stay" and "Leave without saving".
- "Delete draft" shows only once the draft exists, asks "Delete this draft?", and once confirmed deletes the draft and its attachments, shows "Draft deleted" and opens My requests.
- If a newer release went live before a new form's first save, the form loads the live release, keeps the answers whose fields it still has, shows "This form was updated while you were filling it in. Check your answers." and saves again.
- When answers were removed in that move, the form shows "The form was updated. 1 answer no longer applies and was removed." or the same with a count and "answers no longer apply".
- The Request name is required, and a name longer than 200 characters is refused.
- A required answer shows "This is required" once its item has been left or "Review and submit" opened, and an invalid answer shows its error at once.
- A "This answer can't change now" read-only answer appears on the form of a submitted request.
