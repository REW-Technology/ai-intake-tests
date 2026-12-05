# AI-drafted scores

[Features](../../README.md) › [AI Council scoring](../README.md) › AI-drafted scores

The optional AI draft of an area's scores. When an area's scoring model has drafting on, a draft of the whole rubric is queued as the first review step that holds its criteria starts, and a reviewer can ask for a new one with "Draft again". A ready draft shows its value, reason, evidence and flags beside each criterion, is picked in advance, and is confirmed as drafted without a reason; it never changes a confirmed score. An Administrator can view what drafting sent the model.

## Behaviors

- A model with drafting on queues a draft of an area's scores when the first step that holds its criteria starts.
- A model with drafting on queues one draft for the whole rubric, whatever area's step starts first.
- A model whose area holds none of a sheet's criteria starts no draft.
- A step that waits for an earlier stage is not drafted.
- "Draft again" asks for a new draft of the whole sheet.
- "Draft again" is refused while a draft of the sheet is queued or running with "A draft is already on its way. Wait for it, then draft again."
- "Draft again" is refused on a sheet whose model drafts nothing with "Drafting is off for this area. Score by hand."
- "Draft again" is refused before the step starts and once it closes.
- While a draft is queued or running, the tab says "Drafting scores… started <time>" and asks again every 10 seconds.
- A ready draft says "Draft scores ready".
- A failed draft says why and that scoring by hand works: "Draft scores could not be made: <reason>. Score by hand."
- A failed draft leaves no drafted score.
- A ready draft shows beside each criterion an "AI draft" chip with its value, "AI score: <score>" or "AI score: Not applicable".
- A criterion drafted as not enough information shows the "Not enough information" flag and no score line.
- A ready draft's flags are "Runs disagree", "Evidence not found" and "Not enough information".
- A ready draft shows the run's "Why" reasoning when it has one.
- A ready draft shows each "Evidence" quote with its source.
- A quote not found in the source it names is marked "Not found in the request".
- A drafted value is picked in advance on a criterion not yet confirmed, while the sheet may be written.
- Confirming a criterion at its drafted value asks no reason.
- Confirming a criterion at another value than its draft asks a reason.
- Confirming a flag-carrying criterion asks a reason even at its drafted value.
- A criterion drafted as not enough information is confirmed only with a value and a reason.
- A draft never changes a confirmed criterion or a confirmed value.
- A draft made before drafting was turned off keeps its warning and its files for review.
- A draft's "Decision asked" and "Expected impact" fill the Council notes while the saved note is empty, labeled "Drafted from the request, saved only when you select Save".
- A saved note, even empty, stops the draft filling it.
- "Files not read" lists each file the draft could not read and why.
- A request whose text looks like an instruction to the AI shows "This request contains text that looks like an instruction to the AI. It was ignored." when at least two of the three runs report it, with the quote and its source.
- The instruction warning keeps the scores as drafted.
- The instruction warning stays with its draft after drafting is turned off, for a reviewer too.
- An Administrator alone is told "Drafting is off for this area" when drafting is off.
- "View prompt" is offered to an Administrator on a sheet that has a draft.
- "View prompt" shows "Prompt" rebuilt from the request as it is now, with "Instructions", the criteria and the request's sources.
- The prompt says "Scale: <min> to <max>, whole numbers."
- The prompt names "Not applicable allowed: yes" where the model allows it.
- The prompt names "Weighed together with: <criteria>" for a criterion in a combination.
- The prompt's sources are the request's name and answers, the business unit's mission and the request's files.
- A source over 60,000 characters shows "<label>: over 60,000 characters; the model picks its passages when it drafts."
- The prompt shows no person's name or email address.
- A sheet with no draft has no "View prompt".
- An Administrator's "Preview prompt" on a configuration draft shows one criterion of that draft's model on a request without calling a model.
- "Preview prompt" refuses an unknown request, criterion or model as not found.
