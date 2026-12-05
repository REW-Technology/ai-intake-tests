# Information requests and replies

[Features](../../README.md) › [Review workflow](../README.md) › Information requests and replies

A reviewer's question on a review step and the requester's answer. Sending "Request Information" pauses the review and shows the question to the requester; the requester replies with text and files, the step returns to review, and the question closes once answered. A question is open only while it is unanswered and its step is Additional Info Needed.

## Behaviors

- A Reviewer sends "Request Information" with a question on a review step, and the question is shown to the requester.
- A request with an open question whose step is Additional Info Needed, while a blocking step is uncleared, shows Information Requested.
- The requester sees the open questions on their own requests, oldest first, each with its request and review area.
- The requester answers a question with a reply of at most 4,000 characters.
- A reply is refused when it is missing, blank or longer than 4,000 characters.
- A reply may name files uploaded for it.
- The files a reply names join the reply.
- A reply moves the step to Under Review, or to Received when nobody is assigned to it.
- The step's clock stops while the question is open.
- The step's due dates move later by the working time it was paused when the step resumes.
- When no question is left open, the request returns to its active stage's status.
- A question is open only while it is unanswered and its step is Additional Info Needed.
- A reply to a question that is closed is refused with "This question is closed. Reload to see the latest."
- A file uploaded for a reply after the question closes stays unsent and is seen only by its uploader.
- A question is answered once; a second reply is refused.
- Only the requester of the question's request may reply.
- Anyone other than the requester who replies gets the same answer as for a missing question.
- A successful reply says "Reply sent".
- A failed reply keeps the text and the files on the card and says "Your reply could not be sent. Try again."
- A reply shown on the request lists the answerer, the time, the answer and the reply's files.
- The "Information requests" tab on request detail lists every question and reply newest first, with the area that asked.
- The requester replies from the "Information requests" tab and from the request's action panel.
- A Reviewer sees the requester's answer and its files on the review step.
- The requester sees the recommendation of an "Add Recommendation" without a question being opened.
