# Escalation users

[Features](../../README.md) › [Administration](../README.md) › Escalation users

The Administrator's choice of who is told when a late first response escalates a request in each review area. The tab has one row per active review area, with its escalation person or "None: Administrators are told", when and by whom it was last changed, and Set, Change and Remove with a reason. Only people who have signed in can be chosen, and every change is audited.

## Behaviors

- Escalation users is the third tab of Access and is open to an Administrator only.
- The tab lists one row per active review area, sorted by area name.
- The tab states "Told when a late first response escalates a request. Only people who have signed in are listed."
- The table has the columns "Review area", "Escalation user" and "Last changed".
- An area with no escalation user reads "None: Administrators are told".
- An area with no escalation user offers "Set"; an area with one offers "Change" and "Remove".
- "Set" and "Change" open "Escalation user for {{area}}" with a "Person" picker and a required "Reason".
- The person list holds only people who have signed in.
- A person who has not signed in is refused with "This person hasn't signed in to the portal".
- Saving an escalation user says "Escalation user saved".
- "Last changed" reads "{{date}} by {{name}}", or the date alone when no person made the change.
- "Remove" asks "Remove the escalation user?" with "Escalations in {{area}} will go to every Administrator." and the confirm "Remove"; a removal says "Escalation user removed".
- Choosing the person already set changes and audits nothing.
- Every escalation-user change needs a reason and is audited.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
