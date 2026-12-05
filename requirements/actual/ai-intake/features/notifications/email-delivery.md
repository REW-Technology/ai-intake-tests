# Email delivery

[Features](../../README.md) › [Notifications](../README.md) › Email delivery

Every in-portal notification also queues an email to the same person, and an email outbox sends the due ones through DXM's Notifications API. The outbox retries a busy provider with a growing wait, holds every email while the email provider refuses the portal's own email client, expires an email queued longer than 24 hours, and keeps an email as suppressed when the email switches stop it. Sending is off until the email provider's gateway address, client id and client secret are all set.

## Behaviors

- Every in-portal notification also queues one email to the recipient's stored email address.
- The notification and its email are written together in one transaction.
- An email says what happened and the request's name.
- An email's subject starts with the Request ID in brackets.
- An email ends with "Open the request: " followed by a link to the request.
- A "step override asked" email has no Request ID and no link.
- A request name with a line break cannot add a header line to the email subject.
- A draft with no name is named "Untitled draft" in the email.
- The outbox keeps an email as plain text and turns it into HTML when it is sent.
- When the body becomes HTML, every character is escaped.
- In the HTML body, a blank line starts a paragraph.
- In the HTML body, a line end is a break.
- In the HTML body, only the portal's own links become clickable.
- The outbox sends due emails oldest first, at most 50 per run.
- The sender runs every 30 seconds on one replica at a time.
- An accepted email is recorded SENT with the email provider's id and its message count.
- An accepted email with a message count below the number of addresses sent is still recorded SENT, with one warning.
- A refusal that retrying cannot fix fails the email at once.
- A rate-limited provider is tried again later.
- A failing provider is tried again later.
- A provider that does not answer is tried again later.
- A retry waits 1, 2, 4, 8, 16 and 32 minutes after each failed attempt.
- The seventh failed attempt is the last.
- The email fails after the seventh failed attempt.
- A run stops at the first email the provider asks to retry.
- The emails after a stopped run wait for the next run.
- An email that cannot be handled for another reason is tried again later without stopping the run.
- When the email provider refuses the portal's own email client, the email stays PENDING and its attempt is not counted.
- While an email is held, the outbox asks the provider again only after 5 minutes.
- While the outbox is held, no email goes to the provider, including one queued meanwhile.
- When the provider accepts the portal's client again, every held email goes out and the hold ends.
- An accepted email whose record fails is still recorded SENT and is not sent again.
- A run that stops before recording an outcome leaves the email to be claimed again after 5 minutes.
- An email queued longer than 24 hours is marked EXPIRED at the next run and never sent.
- With email off, every waiting email is marked SUPPRESSED with EMAIL_OFF and is never sent or tried again.
- The email on and off setting is configurable, on by default.
- With an allowed-recipients list set, an email to anyone not on it is marked SUPPRESSED with RECIPIENT_NOT_ALLOWED.
- With an allowed-recipients list set, an email to an allowed recipient still goes.
- The allowed-recipients list is configurable.
- An empty allowed-recipients list allows everyone.
- An allowed-recipients entry matches a domain exactly, ignoring case, or a full address ignoring case.
- A parent domain does not match its subdomain in the allowed-recipients list.
- Two sender runs at once never send the same email twice.
- Email sending is on only when the email provider's gateway address, client id and client secret are all set.
- Without all three email settings, emails stay PENDING in the outbox.
- When email sending is off, a start-up log line says so.
- When email sending is on, no secret is logged.
- An email log line never holds an address, a subject, a body, a token or a secret.
- An email provider token is reused until 5 minutes of its life remain.
- A send that answers 401 is tried once more with a fresh token.
- A setup problem that holds an email is logged once when it starts and once when it ends.
- When background jobs stop, Administrators get an alert email at once, outside the outbox.
- The background-jobs alert names the stopped jobs and since when, in UTC.
- The background-jobs alert goes to all Administrators in one call, or in groups of 100.
- The background-jobs alert counts as sent once any group of Administrators gets it.
- With email off or no allowed Administrator, the background-jobs alert logs instead and counts as done.
