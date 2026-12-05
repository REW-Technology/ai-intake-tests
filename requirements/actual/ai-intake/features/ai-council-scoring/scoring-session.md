# Scoring session and Ready for decision

[Features](../../README.md) › [AI Council scoring](../README.md) › Scoring session and Ready for decision

The end of an area's scoring: a reviewer marks a complete sheet Ready for decision, and an Administrator sets the area's next session date. A model with sessions offers "READY FOR DECISION" on the Scores tab; the mark shows the session it is for, and the mark and the date reach the request's history and audit log.

## Behaviors

- A model with sessions offers "READY FOR DECISION" on the Scores tab.
- A model without sessions has no "READY FOR DECISION".
- "READY FOR DECISION" is off until every criterion is confirmed, with "Confirm every criterion first."
- "READY FOR DECISION" is off while the sheet may not be written.
- "READY FOR DECISION" says "For the session on <date>" when the area's session date is set.
- "READY FOR DECISION" says "No session date set" when no session date is set.
- Marking "READY FOR DECISION" marks the request Ready for decision for the area.
- Taking "READY FOR DECISION" back unmarks it.
- Marking Ready before every criterion is confirmed is refused with "Confirm every criterion first."
- Marking Ready on a model without sessions is refused with "This area doesn't hold decision sessions."
- Marking Ready is recorded in the request's history.
- Taking Ready back is recorded in the request's history.
- An Administrator sets the area's next session date to today or a later date.
- An Administrator clears the area's next session date.
- A date before today is refused with "Pick today or a later date."
- Setting the session date is recorded in the audit log.
- Clearing the session date is recorded in the audit log.
- Only an Administrator sets the session date; a Reviewer and an Observer are refused.
- An area without an active model has no session date to set.
