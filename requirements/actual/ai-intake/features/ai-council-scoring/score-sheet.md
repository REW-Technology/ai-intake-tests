# Score sheet

[Features](../../README.md) › [AI Council scoring](../README.md) › Score sheet

A review area's scoring model and its score sheet on one request, on the request's Scores tab. The model groups criteria by output, each criterion with a scale, a level for every score and a weight; a reviewer confirms each criterion, changes a confirmed one only with a reason and a comment, and the outputs and class follow from the confirmed values. The tab also shows the scorecard, the risk screen, the other requests of the type scored, the earlier rounds and the business unit's mission.

## Behaviors

- The Scores tab appears on a request whose area's scores the user may see.
- When the request has more than one scoring area, the user picks the area from "Area"; otherwise the tab opens that area's sheet.
- A link to the Scores tab names its area in the address, so the tab opens that area.
- A user who may not see the area's scores is shown "You can't see this area's scores."
- A read that fails is shown "The scores could not be loaded." with a retry.
- The Scores tab names the area as its heading.
- The Scores tab says "Model of release <number>".
- Before every criterion of an output is confirmed, the header says "<output>: <confirmed> of <total> confirmed".
- Once every output has its value, the header shows each output's value to 2 decimals and the class as a chip.
- The "Council brief" button is outlined and disabled until every criterion is confirmed.
- Hovering or focusing the disabled "Council brief" button says "The brief is ready once every criterion is confirmed."
- A reviewer of an area that only scores for this one is not offered "Council brief".
- The criteria are grouped by output, in the model's order, each under the output's label.
- A criterion inside a combination is grouped under the combination's label and "Weight <weight>%".
- A criterion outside a combination shows its own "Weight <weight>%".
- Each criterion shows its label.
- A criterion with a definition shows the definition.
- Each criterion shows its scale as one radio per level, worded "<score>: <description>".
- Where the model allows it, a criterion also offers "Not applicable".
- A confirmed criterion shows "Confirmed by <name>, <at>".
- A criterion another area holds says "Scored by <area>" while only that area may score it.
- A criterion another area is still scoring says "<area> is scoring this criterion." while the sheet is open.
- Where the model lets the sheet's area change another area's confirmed score, that criterion offers its radios and "Change".
- Where the model does not let the sheet's area change another area's confirmed score, that criterion is read only.
- A criterion whose model marks it shows the business unit's mission, or "No mission recorded for <unit>."
- The scores are read only before the area's review starts, with "Scoring opens when the <area> review starts."
- The scores are read only once the area's review is closed, with "Scores are read only: this area's review is closed."
- A reviewer of an area that scores for this one sees "Your area's scores are read only: its review is closed." when their own area is closed.
- A pick not saved when the sheet becomes read only is replaced by the stored score.
- A user who may write a criterion picks a score and selects "Confirm".
- "Confirm" is off until a score or "Not applicable" is picked.
- A first confirm saves the picked value and shows who confirmed it.
- Changing a confirmed criterion to a different value opens "Why this score?".
- "Why this score?" needs a "Reason" category and a "Comment".
- The reason categories are "Missed evidence in attachment", "Rubric read differently", "New information" and "Other".
- "Change" in "Why this score?" saves the new value with its reason.
- A change of a confirmed criterion keeps its previous and new value and its reason in the request's History.
- Confirming the same confirmed value again changes nothing and asks no reason.
- A score off the model's scale is refused with "Pick a score on the scale."
- "Not applicable" on a criterion that does not allow it is refused with "This criterion can't be Not applicable."
- A comment over 2,000 characters is refused with "Keep the comment to 2000 characters."
- A write after someone else changed the scores is refused with "Someone else changed the scores. Reload." and the tab offers "Reload".
- A write before the area's review starts is refused with "Scoring opens when the <area> review starts."
- A write once the area's review is closed is refused with "Scores are read only: this area's review is closed."
- A criterion held by another area is refused with "<area> is scoring this criterion." while that area holds it.
- While a write to the sheet is on its way, the sheet's other controls wait.
- With every criterion of the model confirmed, the sheet shows each output's weighted average to 2 decimals and the class.
- A Not applicable criterion does not count toward its output; the output's other weights count in full.
- A combination counts as one term: the larger score plus a share of the smaller, capped at the scale's maximum.
- The class is the first in the model's order whose condition holds on the rounded outputs.
- The "Scorecard" shows one table per output, each row with its "Weight", its "Score" and its "Weighted" contribution.
- A criterion's score is shown as dots up to the score out of the scale's maximum.
- A combination is one row under its label, with its member criteria under it.
- A row not yet confirmed says "Not confirmed".
- A Not applicable row says "Not applicable".
- An output's table ends with its "<output> score", or "<confirmed> of <total> confirmed" until complete.
- The scorecard says the class and its description once a class is reached.
- The scorecard's "Disposition" says where the area's step is: "Ready for decision", "In review", "On hold", "Waiting for earlier reviews", "Recommended", "Not recommended", "Not applicable", "Overridden" or "Cancelled".
- The scorecard shows "Risk screen" with its line.
- The scorecard shows "Delivery path", "Synergy" and "Expected impact", with "Not stated" for an empty note.
- A decision card's "Scorecard" link opens the Scores tab at the "Scorecard" anchor.
- The "Risk screen" says "Higher vigilance: <areas>" for the other areas that recorded Add Recommendation or Not recommend in the round.
- The "Risk screen" says "Cleared" when no other area raised a point.
- "Other <type> requests scored" lists up to 5 other complete sheets of the same type, same business unit first, then newest.
- The similar list leaves out withdrawn requests and the request being viewed.
- The similar list shows each request's Request ID, name, decision status, outputs and class.
- The similar list says "No other <type> requests scored yet" when there is none.
- "Earlier rounds" lists each earlier complete round, newest first, with its outputs and class.
