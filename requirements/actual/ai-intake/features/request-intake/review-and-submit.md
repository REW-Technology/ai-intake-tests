# Review and submit

[Features](../../README.md) › [Request intake](../README.md) › Review and submit

The read-only summary of a draft before it is submitted. The page names what is still missing or invalid, shows every visible section and STEP set with its answers, and gives the requester "Submit request". A submit the server accepts creates the Request ID and opens the submitted page; a submit the server refuses returns the server's own list of what needs attention.

## Behaviors

- Review and submit shows "Finish these before you submit" with each missing or invalid answer, in the form's order with the Request name first, each linking to its item.
- Review and submit shows every visible section and STEP set read-only with its answers, each with an "Edit" link.
- The page says "You'll get a Request ID, and the request goes to review."
- "Submit request" is disabled while anything is outstanding.
- Beside Submit while answers are missing, the page says "1 answer still needed" or "N answers still needed", and "See what is missing" moves the focus to the outstanding list.
- Submit drops each file whose file answer is hidden; a note on Review and submit lists those files.
- A submit the server refuses for missing or invalid answers shows "Some answers need attention. Fix them and submit again." and replaces the draft's list with the server's field errors and outstanding items.
- A submit that fails in any other way shows "The request could not be submitted. Try again." and creates no Request ID.
- A successful submit opens the submitted page for the new Request ID.
- When only STEP questions and Unknown answers are outstanding and nothing is invalid, "Ask an administrator" appears; after an ask the page says "An administrator has been asked to help. You asked on <date>.", and until the requester saves again the administrator holds the submit.
- An Administrator reading another person's draft sees "<requester>'s draft. You can read it, not change it.", the requester's note and when it was asked, and no Edit links and no Submit.
- "Override and submit" needs a reason of at most 2,000 characters, submits the draft as the requester, and on a conflict offers "Reload".
- A draft already submitted elsewhere shows "This request has already been submitted." to its requester.
- A draft that is gone shows Not found to its requester, and "This draft was submitted or deleted." with "Go to All requests" to an Administrator.
