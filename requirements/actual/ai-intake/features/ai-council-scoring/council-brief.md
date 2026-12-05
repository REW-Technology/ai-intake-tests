# Council brief

[Features](../../README.md) › [AI Council scoring](../README.md) › Council brief

The Council brief for an area's complete score sheet, as a page and a PDF. The brief gathers the request, the confirmed scores, the class and rank, the Council notes, the requested answers and the risk screen into eight sections, with a status line that says what the PDF prints. An optional AI-drafted text can be edited and confirmed; until then the PDF prints the request's answers.

## Behaviors

- The "Council brief" page opens from the Scores tab once every criterion is confirmed.
- The page shows "Back to the scores".
- The page names the area and "model of release <number>".
- "Download" saves the brief as a PDF named "<Request ID>-council-brief.pdf".
- The brief's page and its PDF show the same lines.
- The brief's sections are "Request", "Scores", "Decision asked", "Problem", "Expected outcome", "Cost and value", "Risks" and "Delivery path and synergy".
- The "Scores" section shows each output, the class and "Rank in the backlog" as "<rank> of <ranked>".
- The "Scores" section lists each criterion under its output with its score or "Not applicable".
- The "Decision asked" section shows the Council note "Decision asked".
- The "Expected outcome" section shows the Council note "Expected impact".
- The "Risks" section shows "Risk screen", the risk areas and the STEP answers the release places on it.
- "Cost and value" shows "Cost" and "Value" side by side.
- "Delivery path and synergy" shows the Council notes "Delivery path" and "Synergy".
- A line with no answer says the brief's own wording, such as "Not stated".
- A request whose area has no active model says "Not ranked: the area's backlog doesn't list it" instead of a rank.
- A decided request says "Not ranked: the <area> review is closed" instead of a rank.
- The brief and its PDF are refused until every criterion is confirmed.
- The page for an incomplete sheet names the request and offers "Back to the scores".
- The requester is refused the brief; an Observer and a missing request are shown "You can't see this brief."
- A failed brief load says "The brief could not be loaded." with a retry.
- The status line and the PDF footer say "No text drafted. The PDF prints the request's answers." until a text is drafted.
- A drafted but unconfirmed text says "Not confirmed. The PDF prints the request's answers until you confirm."
- A confirmed text says "Confirmed by <name>, <date>. The PDF prints this text."
- A score change after confirmation says "Scores changed on <date>, after the text was confirmed. Check it and confirm again."
- A score change after confirmation takes the text back to a draft.
- "Draft brief" asks for a draft once every criterion is confirmed and drafting is on.
- While the brief text drafts, the page says "Drafting the brief…" and asks again every 10 seconds.
- A drafted text has one field per section, "Problem", "Proposed solution", "Expected outcome" and "Risks", each up to 3,000 characters.
- "Save" saves the edited sections.
- "Confirm brief" is off while an edit is unsaved.
- "Confirm brief" is off while a sentence fails a check.
- "Confirm brief" confirms the text; the page and PDF then print it in place of the answers, with "Proposed solution".
- A confirmed text says "Confirmed: the brief and its PDF print this text. A change takes it back to a draft."
- A drafted sentence whose quote is not in the source it names is flagged under its field.
- A drafted sentence with a number not in the request is flagged under its field.
- A flagged sentence shows "Check this sentence: its quote or a number isn't in the request." with the sentence.
- A reviewer's own sentence has only its numbers checked.
- Moving, joining or re-splitting a drafted sentence never clears a failed check.
- "Draft brief again" replaces the text and is off while an edit is unsaved.
- A brief draft that fails says why and offers to draft it again, with no text.
- A failed redraft keeps the earlier text and status and says why.
- A confirmed text is read only to a viewer who may not score.
- A save after someone else changed the brief says "Someone else changed the brief. Reload." and drops the edit.
