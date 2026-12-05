# Background job health

[Features](../../README.md) › [Administration](../README.md) › Background job health

The Administrators' early warning that the portal's background work has stalled. On Home, an Administrator sees a warning when a recurring job is late, when DXM refuses the portal's email setup and emails are waiting, or when Scope Summary Reports could not be generated; nothing shows while all is well, and a check that cannot be read does not disturb the rest of Home. A watchdog emails the Administrators once per late-job incident.

## Behaviors

- Home shows the background-jobs warning only to an Administrator.
- Home shows nothing about background jobs while every job is on time and no email is held and no Scope Summary Report has failed.
- A recurring job is late when its run was due more than 30 minutes ago and nothing picked it up, or when it was picked up with no heartbeat for more than 30 minutes.
- A job the scheduler has never recorded is late once the portal has run for more than 30 minutes.
- The 30-minute late rule is configurable.
- A late-job warning is titled "Background jobs have stopped" and reads "Reminders, overdue checks and emails may not go out. Late since {{since}}: {{jobs}}".
- The late-job warning names the jobs as "Email sending", "Event delivery", "Pending file cleanup", "SLA reminders" and "Scope Summary Reports".
- The late-job warning gives the since time of the job that has been late longest.
- While DXM refuses the portal's email setup, Home shows "Emails are not being sent" and the number of waiting emails.
- The held-email warning reads "DXM refuses the portal's email setup: its credentials, permissions or gateway address. {{count}} email is waiting and goes out once that is fixed." for one email, or "DXM refuses the portal's email setup: its credentials, permissions or gateway address. {{count}} emails are waiting and go out once that is fixed." for more than one.
- When Scope Summary Reports could not be generated, Home shows "{{count}} Scope Summary Report could not be generated:" or "{{count}} Scope Summary Reports could not be generated:".
- The failed-report warning names the first five requests by Request ID as links to their Scope Summary Report tab and "and {{count}} more" for the rest.
- A check that cannot be read shows no warning.
- The rest of Home carries on when the job health check cannot be read.
- A watchdog checks the jobs every 5 minutes.
- The watchdog interval is configurable.
- A late job opens one alert.
- A late-job watchdog emails the Administrators once per incident, directly rather than through the email outbox.
- A failed watchdog email is tried again at the watchdog's next run.
- The job health check is at `/api/admin/job-health` and is open to an Administrator only.
- The job health check answers the late jobs longest late first, the number of held emails, and the failed reports with at most five requests.
- The Admin landing page has no job health card; the warning lives on Home.
