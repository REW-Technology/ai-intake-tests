# In-portal notifications

[Features](../../README.md) › [Notifications](../README.md) › In-portal notifications

Every signed-in user with a portal role has a notifications bell in the top bar, and the Notifications page lists the user's own notifications newest first. An event writes one notification per recipient, naming what happened, the request and, when the moment has them, the review area, the person who acted, the new status, the STEP set and the person the notice is about. Opening a notification marks it read and opens its request.

## Behaviors

- A signed-in user with a portal role sees the notifications bell in the top bar.
- A signed-in user with no portal role cannot read notifications.
- The bell shows the user's unread notifications as a badge.
- The bell hides the badge when the unread count is zero.
- The bell shows "99+" when the unread count is above 99.
- The bell's name reads "Notifications, N unread" when the count is above 0.
- Above 99, the bell's name reads "Notifications, 99+ unread".
- The bell reads the unread count again every 60 seconds while the window is visible.
- The bell reads the unread count again when the window gets focus.
- Opening the bell shows the user's latest 20 notifications, newest first.
- The panel opens as a popover from the md breakpoint up.
- The panel opens as a full-screen dialog below md.
- The full-screen panel has a "Close" button.
- The panel offers "Mark all as read" only while the user has at least one unread notification, including an unread one older than the 20 shown.
- "Mark all as read" marks every unread notification of the user read.
- "See all" opens the Notifications page.
- The panel says "No notifications" when the user has none.
- The panel says "Notifications could not be loaded" with a retry when the list fails.
- The Notifications page is titled "Notifications".
- The Notifications page lists 20 notifications at a time, newest first.
- The Notifications page has "Unread only".
- Turning on "Unread only" shows only unread notifications and returns to the first page.
- The Notifications page offers "Mark all as read".
- The Notifications page goes back one page when marking the only notification on the last page read empties it under "Unread only".
- A notification shows its text and the time.
- A notification with a Request ID shows the Request ID before the time.
- A notification about a draft with no Request ID shows only the time.
- An unread notification is shown in bold with a "New" label.
- Opening a notification marks it read and opens its request.
- Opening a "step override asked" notification opens the Administrator's view of its draft.
- A notification about a draft without a name says "Untitled draft".
- An overdue notice and an overdue reminder are worded for their SLA target: a first response or a decision.
- A delegation notice to the original reviewer names the new reviewer.
- A delegation notice to the new reviewer says the review was delegated "to you".
- An escalation by an Administrator names that Administrator.
- An escalation by the timer says the review is late and the priority is High.
- The requester gets a notification when they submit, even as the actor.
- Reviewers of a review area get a notification when a step opens in that area's queue.
- An assignee gets a notification naming the person who assigned the step, unless they assigned it to themselves.
- A step that starts with an assignee notifies only that assignee, not the area's other reviewers.
- The requester gets a notification when the request's status changes, except when the status becomes Information Requested or Rejected, when it leaves Rejected, or when the requester made the change.
- The requester gets a notification when a reviewer requests information.
- The reviewer who asked gets a notification when the requester replies.
- The step's current assignee also gets the reply notification when another reviewer asked.
- Administrators get a notification when no routing rule matches a submitted request.
- Administrators get a notification when a requester asks an administrator to submit a draft.
- On rejection, the requester, every Administrator and the assignees of the held steps get a notification.
- On override of a Not recommend, the requester, the reviewer who did not recommend and the assignees of the resumed steps get a notification.
- On withdrawal, the assignees of the cancelled steps get a notification.
- Administrators get a notification when edited answers call for a STEP set whose review area has no step in the plan.
- An overdue step notifies its assignee, or the area's reviewers when nobody is assigned.
- An overdue reminder notifies the same people as the overdue notice.
- An escalation notifies the area's escalation user, or every Administrator when the area has none.
- The person who escalated and the person who submitted the request are not notified of the escalation.
- The actor is never notified of their own action, except the submit confirmation.
- A user in two of an event's recipient groups gets one notification.
- A requester who reviews the area is not notified of area-wide notices about their own request.
- A relaunch itself notifies nobody.
- The newly opened steps of a relaunch notify as new steps in the queue.
- An event with no matching notification rule notifies nobody.
- A repeated event does not write a second notification.
- A user cannot read or mark another user's notification; the attempt is refused as not found.
- Marking a read notification read again changes nothing.
- A notification is never edited or deleted.
