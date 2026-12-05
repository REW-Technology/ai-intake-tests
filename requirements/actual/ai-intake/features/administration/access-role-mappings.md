# Access role mappings

[Features](../../README.md) › [Administration](../README.md) › Access role mappings

The Administrator's map of who gets which role. The "Role mappings" tab turns a DXM attribute, an Entra group or one person's email into a Requestor, Reviewer, Administrator or Observer role, with a review area for a Reviewer and Enterprise or a business unit for an Observer. Each change needs a reason and is audited. Standard mappings are marked and locked while their review area is active, and the last Administrator mapping cannot be removed or turned into another role.

## Behaviors

- Access is at `/admin/access`, is open to an Administrator only, and keeps its open tab in the address as `?tab=`.
- The Access tabs are "Role mappings", "Users" and "Escalation users".
- The "Role mappings" tab states "Changes apply on each person's next page load. People get DXM attributes from the DXM team, not here." and offers "Add mapping".
- The mappings table has the columns "Source", "Value", "Role", "Review area" and "Observer scope".
- The "Source" column reads "DXM attribute", "Entra group" or "User email".
- The "Role" column reads "Requestor", "Reviewer", "Administrator" or "Observer".
- An Observer mapping's scope reads "Enterprise" or the business unit code.
- A standard mapping shows the chip "Standard".
- With no mapping the tab shows "No role mappings. Only the first Administrators from the portal's settings have access."
- A mapping's actions menu "Actions for this mapping" offers "Edit" and "Remove".
- A locked standard mapping shows a lock instead of its actions.
- A locked standard mapping whose review area is active says "A standard mapping can't change while its review area is active."
- A locked standard mapping with no area says "A standard mapping can't change."
- "Add mapping" opens "Add role mapping" with "Source", "Value", "Role" and a required "Reason".
- A new mapping's "Source" offers "DXM attribute" and "User email" only.
- An existing Entra group mapping keeps its type, shows "The platform's sign-in doesn't send Entra groups today, so this mapping gives no one a role.", and cannot be changed to another type.
- Adding an Entra group mapping is refused with "Entra group mappings can't be added, and an existing one keeps its type".
- A mapping's value is required and at most 200 characters.
- A "User email" mapping's value is saved in lower case; a value that is not one email address is refused with "Enter an email address".
- A "DXM attribute" value's help reads "As DXM sends it, for example aiintake:reviewer:legal", and a "User email" value's help reads "One person's email".
- A Reviewer mapping needs a "Review area" that exists, and an unknown area is refused with "Pick a review area".
- A Reviewer mapping whose area is inactive is refused with "This review area is inactive".
- An Observer mapping needs an "Observer scope" of "Enterprise" or an existing business unit code, and anything else is refused with "Pick Enterprise or a business unit".
- A mapping needs a "Reason" of at most 2,000 characters, and a missing reason is refused with "Enter a reason".
- A mapping identical to an existing one is refused with "This mapping already exists".
- The last Administrator mapping cannot be removed or turned into another role, which is refused with "This is the last Administrator mapping. Add another before you remove or change it."
- Adding a mapping says "Mapping added".
- Editing a mapping says "Saved".
- "Remove" asks "Remove this role mapping?" with "People who get {{role}} only from this mapping lose it on their next page load. Reviews assigned to them stay assigned." and the confirm "Remove mapping"; a removed mapping says "Mapping removed".
- The portal creates a standard Reviewer mapping for each active review area, plus the standard Administrator, enterprise Observer and Requestor mappings, once per environment.
- Publishing a release that adds or activates a review area creates that area's Reviewer mapping.
- Every mapping change is audited with its reason.
- A change refused because someone else changed the mapping says "Someone else changed this. Reload to see the latest." and offers "Reload".
- A failed load says "This part of the page could not be loaded." and offers "Try again".
