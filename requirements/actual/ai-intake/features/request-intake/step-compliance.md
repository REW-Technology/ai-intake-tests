# STEP compliance questions

[Features](../../README.md) › [Request intake](../README.md) › STEP compliance questions

How the STEP compliance questions appear in a request form. A STEP set is a group of required questions with a reason; it shows as its own item when the answers fire its trigger, placed after the section it belongs to. The portal works out what shows and what fires from the answers alone, announces a set that appears or goes, and lets a requester ask an administrator to submit when only STEP questions or an Unknown answer are left.

## Behaviors

- A STEP set shows as its own stepper item when its trigger matches the visible answers, placed after the section the set names.
- A STEP set with no visible fields does not show.
- A shown STEP set opens with its reason, such as "Because you identified a new vendor, the following compliance questions are required."
- Every field of a STEP set is required.
- An answer that a condition hides neither shows nor fires a trigger, and a hidden STEP set's answers are dropped at submit.
- What shows and what fires follows the server's evaluation of the answers, so a change to an answer updates the shown sections and STEP sets after a short pause in typing.
- When a STEP set appears the form announces "New questions added: <title>", and when it goes it announces "Questions no longer needed: <title>".
- When every outstanding item is a STEP question or an Unknown answer and nothing is invalid, Review and submit offers "Ask an administrator".
- The note to the administrator is required and has at most 2,000 characters.
- After an ask, Review and submit shows "An administrator has been asked to help. You asked on <date>." and records the ask time on the draft.
- After a save, the requester can "Ask again"; asking again without a save is refused.
- An ask is refused when something other than STEP questions or Unknown answers is outstanding, and when nothing is outstanding.
- An Administrator reading the draft sees the requester's note and when it was asked; the requester's own draft shows no note.
