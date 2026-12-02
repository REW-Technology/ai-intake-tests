<!-- suite
tags: attachments, intake, regression
-->

# Attachments — attach files to a request

A requester attaches supporting files to a draft, sees the upload rules, has bad files refused with a reason, and removes a file before submission. An attached file stays with the submitted request and can be downloaded.

Source: `../ai-intake/docs/specs/slice-3-intake.md` sections 2, 3 and 5; `../ai-intake/docs/app-behavior.md`; decisions B27 (settings), B28 (multipart limit), B46/B48 (allowlist and logging), B49 (rules for the browser and pre-upload check), B50 (Attachments item vs `FILE` answers), B52 (binary file-size units), B157 (the file name is the download link's name). Reference implementation: `../ai-intake-portal/frontend/src/features/request-form/attachments/AttachmentUpload.tsx` and `../ai-intake-portal/backend/src/main/java/com/dlr/intake/files/AttachmentRules.java`.

Effective behaviour in this release:

- The **Attachments** item sits between the last STEP set and **Review and submit**, and lists the draft's files that no `FILE` answer holds.
- **Attach a file** opens the browser's file picker filtered to the server's allowed extensions. The help text reads **Up to 25 MB per file** (the local default), and the client refuses an over-limit or off-list file before uploading it.
- A file needs a draft: the first pick saves a new form first.
- Each attached file is a chip with its name (a download link), its size, and a **Remove** button. Its accessible names are **Download &lt;file&gt;** and **Remove &lt;file&gt;**.
- The server still decides every upload: **413 `ATTACHMENT_TOO_LARGE`**, **422 `ATTACHMENT_TYPE_NOT_ALLOWED`**, or an upload failure, each shown inline under the list and naming the file.
- Removing a file deletes it from the draft. A **404** counts as already removed; any other failure keeps the file and says it could not be removed.
- After submission the file is listed on the request's **Attachments** tab with its size, source, uploader and time, and its link downloads the original bytes.

Preconditions (common to all cases):

- A signed-in user with the Requestor role: persona `requester1`.
- `${portalUrl}` is the portal's canonical entry URL.
- The live release has an **Attachments** item; the local upload settings allow `pdf`, `docx`, `png`, `txt`, `csv` and cap a file at **25 MB**.
- A draft of this requester can be created, saved and deleted without affecting other requests.

Automation:

- `tests/ui/attachments.test.ts` — attaching on a new draft (the draft is saved first, the file is listed with its size and link), the pre-upload size/type refusals, the server's 413/422/5xx refusals, removing a file, and a failed removal keeping the file.
- `tests/e2e/attachments-journey.test.ts` — a real file attached during creation is on the submitted request's Attachments tab and downloads with the same bytes.

<!-- test
type: manual
priority: critical
tags: attachments, ac1, intake
-->

# Requester attaches a file to a new draft

A requester must be able to add a supporting file to a request, and the file must belong to a saved draft.

Requirement: `slice-3-intake` section 2 (a file needs a draft), section 3 and section 5; decisions B49, B50.

## Steps

- Start a new **AI Initiative** form
- Open the **Attachments** item
  *Expected*: The help text **Up to 25 MB per file** is shown under **Attach a file**.
  *Expected*: The file picker is filtered to the allowed extensions (for example `.csv,.docx,.pdf,.png,.txt`).
- Select **Attach a file** and pick a small valid PDF
  *Expected*: A draft is created first; the form's address becomes `/drafts/<id>` and the last-saved state updates.
  *Expected*: The file is listed with its name and its size (for example **plan.pdf (2 kB)**), and the name is a download link.
  *Expected*: The download link is named **Download plan.pdf** and points to `/api/attachments/<id>/content`.
  *Expected*: A **Remove plan.pdf** button is shown.
  *Expected*: No error is shown.

<!-- test
type: manual
priority: critical
tags: attachments, validation, intake
-->

# A file over the limit or of a refused type is not uploaded

The browser must stop an unusable file before sending it, so the requester gets an immediate, named reason.

Requirement: `slice-3-intake` decision B49; B27/B46 allowlist and size limit.

## Steps

- Open the **Attachments** item of a form and wait for the upload rules
- Pick a PDF larger than **25 MB**
  *Expected*: The file is refused inline: **&lt;file&gt; is larger than 25 MB**.
  *Expected*: Nothing is uploaded and no new draft is saved by this pick.
- Pick a file with an off-list extension (for example `tool.exe`)
  *Expected*: The file is refused inline: **tool.exe is not a file type the portal accepts**.
  *Expected*: Nothing is uploaded, and neither file appears in the list.
- Pick several refused files at once
  *Expected*: Every file gets its own message; the messages name the files in the order they were picked.

<!-- test
type: manual
priority: important
tags: attachments, validation, server, intake
-->

# The server's refusal for a file is shown inline

The server is the final check: a file the browser let through may still be refused, and the requester must see why, named for the file.

Requirement: `slice-3-intake` section 5; decisions B28, B46, B48.

## Steps

- Attach a file the server answers with **413 ATTACHMENT_TOO_LARGE**
  *Expected*: An inline error reads **&lt;file&gt; is larger than 25 MB**.
  *Expected*: The file is not added to the list.
- Attach a file the server answers with **422 ATTACHMENT_TYPE_NOT_ALLOWED**
  *Expected*: An inline error reads **&lt;file&gt; is not a file type the portal accepts**.
- Attach a file the server fails to store (5xx)
  *Expected*: An inline error reads **&lt;file&gt; could not be uploaded. Try again.**
- Pick several such files at once
  *Expected*: Each refusal is shown, naming its own file, in the order picked.

<!-- test
type: manual
priority: important
tags: attachments, remove, intake
-->

# Requester removes a file from the draft

A requester must be able to take back a file before submission, and a failed removal must not lose the file silently.

Requirement: `slice-3-intake` section 3; decision B50.

## Steps

- Open a saved draft that already has one attached file, at the **Attachments** item
  *Expected*: The saved file is listed with its name, size and download link.
- Select **Remove &lt;file&gt;**
  *Expected*: The file is deleted from the draft and disappears from the list.
  *Expected*: No error is shown.
- Repeat on a draft where the server answers the delete with a failure (for example 5xx)
  *Expected*: The file stays in the list.
  *Expected*: An inline error reads **&lt;file&gt; could not be removed. Try again.**
- Remove a file the server no longer has (404)
  *Expected*: The file is treated as removed and disappears from the list.
  *Expected*: No error is shown.

<!-- test
type: manual
priority: critical
tags: attachments, submit, download, e2e
-->

# An attached file is on the submitted request and downloads

Files attached to a draft must become part of the request at submission and stay downloadable afterwards.

Requirement: `slice-3-intake` sections 2, 3 and 6; decisions B49, B50, B51, B157.

## Steps

- Fill an **AI Initiative** so it is ready to submit, then open **Attachments**
- Attach a small text file and confirm it is listed
- Go to **Review and submit** and submit the request
  *Expected*: A Request ID is issued and the Submitted page opens.
- Open the submitted request and select the **Attachments** tab
  *Expected*: The file is listed with its name, its size, its source **Request**, the uploader and the upload time.
  *Expected*: The name is a download link.
- Select the file
  *Expected*: The browser downloads it with the same name and the exact bytes that were attached.
