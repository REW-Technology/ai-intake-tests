# Mismatches

[Requirements](../README.md) › Mismatches

Places where the running `ai-intake` code disagrees with a claim about it (developer docs, specs, requirements text,
comments, config and test titles). Each page states the behavior as a user meets it, the code, the claim, the impact and
a suggested fix. Highest user impact first.

All `Link` paths in the Sources tables are relative to the `ai-intake` repository (local checkout `../ai-intake`), not to
this requirements folder.

## Differs

| Mismatch | Impact |
| --- | --- |
| [Automatic approval and rejection vs "No auto-reject"](automatic-approval-and-rejection.md) | High |
| [Requestor comes from a mapping, not from every sign-in](requestor-only-from-mapping.md) | Medium |
| [Standard mappings: 17 created, guide says 16](standard-mappings-count.md) | Medium |
| [Sign-in uses the platform session cookie, not a bearer token](bearer-token-not-used.md) | Medium |
| [Profile and roles refresh within a minute, not 15 minutes](me-cache-one-minute.md) | Medium |
| [Five reviewer decisions, not four](four-versus-five-reviewer-actions.md) | Medium |
| [Reassign works on an open step of the current round only](reassign-only-open-current-round.md) | Medium |
| [Architecture reviewers see waiting area steps, priority first](architecture-review-queue-order.md) | Medium |
| [Advisory "Not recommend" shows the rejection message](advisory-not-recommend-dialog.md) | Medium |
| [Search matches any part of a Request ID and ranks name matches](search-match-and-order.md) | Medium |
| [Notification recipients for held, resumed and cancelled steps](notification-recipients-for-held-steps.md) | Medium |
| [Reviewer and Observer left-menu audiences differ](left-menu-audience.md) | Medium |
| [Ask an administrator covers STEP questions and Unknown answers](ask-administrator-step-or-unknown.md) | Low |
| [All requests CSV adds a "Waiting on" column](all-requests-csv-columns.md) | Low |
| [Email 401 and 403 hold the message, not fail it](email-4xx-failure-codes.md) | Low |
| [A queued email can be SUPPRESSED, not only PENDING](queued-email-suppressed.md) | Low |
| [Collapsed rail shows the Digital Realty symbol](collapsed-rail-symbol.md) | Low |
| [Service unavailable "Try again" retries in place on a profile failure](service-unavailable-try-again.md) | Low |
| [The local user switcher has six users, not five](local-user-count.md) | Low |

## Not implemented

| Mismatch | Impact |
| --- | --- |
| ["Move to the new form" is not built; only a new form follows the live release](request-form-move-to-new-form.md) | Medium |
