<!-- suite
tags: test, admin, configuration, releases, us-2.1, us-3.1, us-5.2, regression
-->

# Admin configuration — draft, releases, SLA policies, review areas and scoring models

An Administrator changes the portal's configuration without a deployment: they start a draft from the live release
(or upload one made with the workbook), edit its settings, SLA policies, review areas and scoring models, validate and
dry-run the whole release, then publish it. Earlier releases stay available to republish. There is at most one draft.

Source: US 2.1 AC5 (a STEP set is published in a release), US 3.1 AC2 (a routing rule is published in a release) and
US 5.2 (an administrator configures without a deployment). API `/api/admin/config/**`; UI
`../ai-intake/frontend/src/pages/ConfigDraftPage` and `.../ReleasesPage`. The configuration screens are the documented
deviation **D-26** (planned 4 December; not a gap in Release 8).

Automation:

- `tests/api/admin-config-draft.test.ts` — the draft lifecycle: start, persist a setting, stale version
  `409 VERSION_CONFLICT`, discard, publish needs a note (`400`) and the manual-assignment confirmation; the four item
  tables; unknown item `404 ITEM_NOT_FOUND`; check 15's SLA refusal (`422 ITEM_INVALID`,
  `firstResponse.workingDays = SLA_POLICY_INVALID`); a review area's name and Active state save; a wrong scoring weight
  sum (`SCORING_MODEL_INVALID`); the past releases, republish refusals (`RELEASE_IS_LIVE` / `RELEASE_NOT_FOUND`) and the
  older-release drafts/requests; and every config endpoint refused to a non-Administrator.
- `tests/ui/admin-configuration.test.ts` — the Releases and Draft screens with a mocked backend, at web, tablet and
  phone widths: the live release and its download; New draft, Upload and earlier-release Republish; the draft's start,
  history and four item tabs; a setting, an SLA policy and a review area saved through their dialogs; the scoring
  model's edit dialog; Validate and Dry run results; Publish with a required note and manual-assignment confirmation;
  Discard; and a Requester's **No access**.
- `tests/config-e2e/config-upload-request-type.test.ts` — the real app and backend on disposable local data: the live
  release is downloaded, a request type is added to it, the release is uploaded, validated and published, and Home
  offers the new type and opens its form. It deactivates the type again so the active list stays as before. Publishing
  replaces the live release, so this project runs after every other project in a full run and alone through
  `npm run test:e2e:config`.

The remaining publish and workbook-upload paths change the live release, so they stay manual; the API and UI tests
assert the refusals and the dialogs without publishing.

Preconditions (common to all cases):

- A signed-in **Administrator**; a live release exists. The configuration screens need a laptop or tablet; below the
  phone width the app shows **Use a laptop or tablet**.
- Take a screenshot of **Live release** before publishing, so the published result can be compared with it.
- Do not publish on shared Dev without coordinating; a publish replaces the live release. Dev data is disposable.
- `${portalUrl}` is the portal's canonical entry URL; local app is `http://127.0.0.1:5173`, local API is
  `http://127.0.0.1:8080`.

<!-- test
type: manual
priority: critical
tags: test, admin, configuration, draft, validate, dry-run, publish, smoke
-->

# A draft is edited, validated, dry-run and published as the next release

An Administrator starts a draft from the live release, changes a setting, validates and dry-runs the whole release,
then publishes it with a note; the new release becomes live and the previous one is kept (US 2.1 AC5, US 3.1 AC2).

Requirement: `US 2.1 AC5`, `US 3.1 AC2`, `US 5.2`.

## Steps

- Open **Admin → Configuration** and read **Live release**
  *Expected*: The release number, publish date and publisher are shown; **Download live release** downloads it.
- Choose **New draft**
  *Expected*: A draft is started as a copy of the live release and its **Open draft** link appears; **New draft** is
  no longer offered while the draft exists.
- Open the draft and read the four tabs
  *Expected*: **Settings**, **SLA policies**, **Review areas** and **Scoring models** each list their items.
- On **Settings**, **Edit** one numeric setting (for example the funding threshold) and save
  *Expected*: The new value shows in the table and "Last changed" names the Administrator and the time.
- Choose **Validate**
  *Expected*: A summary lists the problems by item, or says the release is valid; a setting's bad value is reported
  against its field.
- Correct any problem, then choose **Dry run**
  *Expected*: The panels report what would change (items added, edited, removed) without publishing; nothing is live.
- Choose **Publish**, leave the note blank, then enter a note
  *Expected*: Publish is refused without a note; with a note it asks to confirm manual assignment when a request type
  has no routing rule.
- Confirm **Publish**
  *Expected*: The draft becomes the live release with the next number; **Past releases** shows it as **Live** and the
  earlier release with a **Republish** action.
- Open a request of an affected type
  *Expected*: It reads the new release where the change applies; a request on an older release keeps it.

<!-- test
type: manual
priority: critical
tags: test, admin, configuration, sla-policy, review-area, validation
-->

# An SLA policy and a review area save in the draft, and bad numbers are refused at the field

SLA policies and review areas are editable in the draft; an SLA policy that breaks the working-day rules is refused
with a field error (US 3.1 AC2).

Requirement: `US 3.1 AC2`; SLA rules in `../ai-intake/docs/app-behavior.md`.

## Steps

- Open the draft and **SLA policies**, then **Edit** a policy
  *Expected*: The dialog edits the first-response and decision working days and their escalation users.
- Enter a first-response of **0** working days, or a decision sooner than the first response, and save
  *Expected*: The save is refused with a field error on the first-response days: whole working days from 1 to 260
  (escalate after from 0), and the decision no sooner than the first response.
- Enter valid numbers and save
  *Expected*: The policy shows the new days in the table; the draft version increases.
- Switch to **Review areas**, **Edit** an area's name and its **Active** switch
  *Expected*: The name and Active/Inactive state show in the table; deactivating an area leaves its requests readable.
- Choose **Validate**
  *Expected*: A routing rule that needs the now-inactive area is reported (`AREA_INACTIVE`), so the change can be
  corrected before publishing.
- Choose **Discard draft** and confirm
  *Expected*: The draft is removed; **New draft** is offered again and the live release is unchanged.

<!-- test
type: manual
priority: normal
tags: test, admin, configuration, scoring-model, ai-council
-->

# The AI Council scoring model opens in its dialog, and weights that do not add up are refused

A scoring model is edited in its own dialog; a model whose output weights do not add up (or whose levels, classes,
ranks or targets break a rule) is refused with a field error.

Requirement: `US 3.1 AC2`, `US 2.1 AC5`; scoring rules in `../ai-intake/docs/app-behavior.md`.

## Steps

- Open the draft, **Scoring models**, and open the **AI Council** model
  *Expected*: Its criteria, combinations, levels, classes and targets are editable in the dialog.
- Change one criterion's weight so an output's weights no longer add up to **100**, and save
  *Expected*: The save is refused with an error naming the scoring model (`SCORING_MODEL_INVALID`); the draft is not
  changed.
- Restore a valid weight (a combined criterion may leave its own weight empty when its combination carries it) and save
  *Expected*: The model saves; criteria without a weight are shown as combined, and a class with no thresholds is
  allowed.
- Choose **Validate** and then **Dry run**
  *Expected*: The model is valid; the dry run shows the model as changed, without publishing.

<!-- test
type: manual
priority: normal
tags: test, admin, configuration, upload, republish, releases
-->

# A workbook zip is uploaded as a draft, and an earlier release can be republished

An Administrator uploads a release made with the workbook as a draft, and republishes an earlier release when the live
one must be rolled back; a zip made from different content is refused.

Requirement: `US 2.1 AC5`; upload and republish rules in `../ai-intake/docs/app-behavior.md`.

## Steps

- Without a draft, choose **Upload release as draft** and pick the zip REW made from the live release
  *Expected*: The draft is created as "Uploaded, made from release N"; the file name is shown before upload.
- Upload a file that is not a zip, or one made from a release with different content
  *Expected*: The upload is refused with a message naming the cause (`UPLOAD_NOT_A_ZIP`, `UPLOAD_BASE_NOT_LIVE` or
  `UPLOAD_FOLDER_INVALID`); no draft is created.
- With no draft, on **Past releases** choose **Republish** on an earlier release
  *Expected*: A draft is started as a "Republish of release N"; it must still be validated, dry-run and published.
- Try **Republish** on the live release
  *Expected*: It is refused with `RELEASE_IS_LIVE`; only an earlier release can be republished.
- Publish the republish draft
  *Expected*: The earlier content becomes the next live release; the release history keeps every release.

<!-- test
type: manual
priority: normal
tags: test, admin, configuration, upload, request-type, publish
-->

# An uploaded release adds a request type to the portal

An Administrator adds a request type through an uploaded release and publishes it; the new type appears on Home and
opens its form. Because a published request type cannot be removed, the case deactivates it again at the end.

Requirement: `US 2.1 AC5`, `US 5.2 (an administrator configures without a deployment)`.

## Steps

- On disposable local data with no draft, open **Admin → Configuration** and choose **Download live release**
  *Expected*: `release-<n>.zip` is saved, holding the `release-<n>/` folder the workbook tool reads.
- Add a request type to the downloaded release with the workbook tool or by editing `request-types.json`, then make the
  upload zip from that folder against the live release
  *Expected*: The upload zip holds `base.json` naming the live release and the `release-<n>/` folder with the new type.
- Choose **Upload release as draft** and pick the zip
  *Expected*: The draft is created as "Uploaded, made from release N" and its start is recorded.
- Open the draft, choose **Validate**, then **Dry run**
  *Expected*: Validation reports no blocking problem; the dry run runs against recent requests without publishing.
- Choose **Publish**, enter a note, confirm any manual assignment the draft names, and publish
  *Expected*: The draft becomes the next live release.
- As a requester, open **Home**
  *Expected*: The "What do you need?" region lists the new request type.
- Open the new request type's card
  *Expected*: The request form opens for that type with an empty **Request name** field.
- Restore the environment: upload a release with the new request type set to **inactive** and publish it, or run
  `ai-intake/scripts/demo-reset.sh` on disposable local data
  *Expected*: The type no longer appears on Home. A published request type cannot be removed in the app (request-type
  editors are still planned), only deactivated through a release.
