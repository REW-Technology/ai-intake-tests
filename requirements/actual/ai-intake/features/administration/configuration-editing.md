# Draft configuration editing

[Features](../../README.md) › [Administration](../README.md) › Draft configuration editing

The Administrator's workbench for the next configuration release. The draft page edits the draft's settings, SLA policies, review areas and scoring models, runs the publish checks with Validate and a dry run against recent requests, then publishes with a note or discards the draft. Every change is saved into the draft at its version, audited, and refused when it breaks a publish check on its own item; conflicts keep the dialog open with Reload.

## Behaviors

- The draft page is at `/admin/configuration/draft`, is open to an Administrator only, and shows a back link "Configuration".
- The page shows "Draft release {{number}}", how the draft started, and "Last changed {{date}} by {{name}}".
- The draft page offers "Validate", "Dry run", "Publish" and "Discard draft".
- The draft's tabs are "Settings", "SLA policies", "Review areas" and, when the draft has a scoring model, "Scoring models".
- The open tab is kept in the address as `?tab=`; the first tab leaves the address bare, so a link or reload opens the same tab.
- The "Settings" tab lists each setting's "Name" and "Value", with "No value" for none, and "Edit".
- Editing a setting opens "Edit {{name}}" with "Value"; an empty value saves no value.
- A setting's value is a number such as 50000 or 1250.50, or empty; anything else is refused with "Enter a number, such as 50000 or 1250.50, or leave it empty."
- The "SLA policies" tab states "Changes apply to review steps that start after you publish. Steps already started keep their SLA."
- The "SLA policies" tab lists each policy's "Name", "First response" and "Decision", reading "{{count}} working day" or "{{count}} working days" or "No target", and "Edit".
- Editing an SLA policy opens "Edit {{name}}" with a "Name", a "First response target" and a "Decision target".
- A first response target takes "Working days", "Remind every (working days)" and "Escalate after (working days)"; a decision target takes "Working days" and "Remind every (working days)".
- An SLA target uses whole working days from 1 to 260.
- An SLA "Escalate after" value uses whole working days from 0.
- An SLA policy is refused when its decision is due before its first response, or its escalation comes after the decision is due, with "Use whole working days from 1 to 260 (escalate after from 0), and a decision no sooner than the first response."
- The "Review areas" tab lists each area's "Name" and "Active", as "Active" or "Inactive", and "Edit".
- Editing a review area opens "Edit {{name}}" with a "Name" and an "Active" switch.
- The "Scoring models" tab states "Labels, definitions, levels, ranks, descriptions, advice and the posture change through the configuration workbook and Upload release."
- A scoring model's card shows its name, "{{criteria}} criteria · {{classes}} classes", each output's criteria and weights, "Preview prompt" and "Edit".
- Editing a scoring model opens "Edit {{name}}" with "Weights", "Scored by", a "{{area}} may change scores from another area" checkbox, "Thresholds" and "Target mix".
- A scoring model's weight is a whole number from 1 to 100.
- Each output's weights add up to 100.
- A scoring model's threshold is a number.
- A scoring model's target is a whole percentage from 0 to 100, with both halves of a range filled in or both left empty.
- A scoring model's criterion can be scored by its own review area or another area of the release.
- "Preview prompt" opens "Preview prompt: {{name}}", takes a "Criterion" and a "Request ID", and shows that criterion as the draft's model words it and the request as drafting would send it.
- "Preview prompt" refuses an unknown Request ID with "No submitted request has this Request ID.", an unknown criterion with "This model has no such criterion. Reload the page." and an unknown model with "This draft has no such model. Reload the page."
- "Validate" runs the publish checks on the draft and changes nothing.
- A draft with no problems shows "Validation" and "No problems found. You can publish this draft."
- A draft with problems shows "Validation" and "{{count}} problem to fix before publishing" or "{{count}} problems to fix before publishing", each problem with its item and message.
- A problem on a setting, SLA policy, review area or scoring model offers "Show" to the tab that edits it.
- A problem on an item the page does not edit says "Change this through the workbook."
- Every request type needs a required, always-visible business unit question in a mandatory section.
- A request type whose form tags more than one business unit question is refused with "This request type has more than one question tagged as the business unit. Keep the tag on its one business unit question."
- A request type with no routing rule is a publish problem "This request type has no routing rule. Confirm manual assignment when you publish."
- A routing rule that requires an inactive review area is refused with "This routing rule requires a review area that is inactive. Keep the area active, or change the rule through the workbook."
- A field keeps the type it was published with.
- A field whose type differs from its published type is refused with "This field's type differs from an earlier release. A field keeps its type once published."
- A condition that reads a question inside a repeatable group is refused with "A condition in this item reads a question inside a repeatable group. Conditions can only read questions outside groups."
- An item of the live release cannot be removed.
- Removing an item of the live release is refused with "This item is in the live release. Deactivate it instead of removing it."
- A scoring model that breaks its weights, levels, classes, ranks or targets is refused with "This scoring model breaks one of its rules: check its weights (each output's add up to 100), levels, classes, ranks and targets."
- "Dry run" evaluates the last 50 submitted requests against the draft and changes nothing.
- A dry run summarises "{{changed}} of {{total}} requests would get different STEP sets or review areas".
- A dry run shows each affected review area's gained and lost steps.
- A dry run lists each changed request with its "STEP sets now", "STEP sets with the draft", "Review areas now" and "Review areas with the draft".
- A dry run with no change says "No request would change".
- A dry run names the requests it could not evaluate and counts them.
- "Publish" opens "Publish release {{number}}" with "The draft becomes the live release. Requests already submitted keep the release they started on."
- Publishing requires a note with "Say what this release changes. Up to 2,000 characters."
- Publishing with a blank note is refused with "Enter a note."
- Publishing lists each request type with no routing rule and needs "Confirm manual assignment for {{type}}" for it before publishing.
- A successful publish says "Release {{number}} published" and returns to Configuration.
- A publish that fails a check lists the problems and changes nothing.
- "Discard draft" asks "Discard draft release {{number}}?" with "Its changes will be lost." and the confirm "Discard"; a discarded draft says "Draft discarded" and returns to Configuration.
- A change refused because someone else changed the draft says "Someone else changed the draft. Reload" and offers "Reload".
- A page opened with no draft says "There is no draft any more. Someone may have published or discarded it." with "Back to releases".
- A draft whose items cannot be read says "This draft can't be read, so it can't be edited here. Discard it, then start a new one." and offers "Discard draft".
- Every saved change to a setting, SLA policy, review area or scoring model is audited and says "Saved".
