# Configuration releases

[Features](../../README.md) › [Administration](../README.md) › Configuration releases

The Administrator's view of the portal's configuration from the outside: which release is live, whether a draft is open and how it started, the past releases, and the requests that kept an older release. From here an Administrator downloads the live release, starts a draft that copies it, starts a draft that republishes an earlier release, uploads a release made with the configuration workbook, and opens the read-only lists of drafts and open requests that are not on the live release.

## Behaviors

- Configuration is at `/admin/configuration` and is open to an Administrator only.
- The page shows the "Live release" card with "Release {{number}}, published {{date}} by {{name}}" and, when present, the release note.
- With no release live the page shows "No release is live yet".
- "Download live release" downloads the live release as `release-<n>.zip`, holding the folder `release-<n>/`.
- A failed download says "The live release could not be downloaded. Try again."
- While drafts or open requests are on an older release, the live release card counts them and links each count to the "Drafts" or "Open requests" tab of "Requests on older releases".
- The "Draft" card shows "Draft release {{number}}, last changed {{date}} by {{name}}" and how the draft started: "Copy of release {{number}}", "Uploaded, made from release {{number}}", "Republish of release {{number}}" or "Started before this version of the portal".
- An open draft offers "Open draft", which opens `/admin/configuration/draft`.
- With no draft the page shows "There is no draft. Start one from the live release, or upload one made with the workbook." with "New draft" and "Upload release as draft".
- "New draft" copies the live release into a draft, says "Draft release {{number}} started" and opens the draft page.
- Starting a draft while one is open is refused with "There is already a draft. Open it, or discard it first."
- "Upload release as draft" opens a dialog that names the live release in its help and offers "Choose zip file", "Chosen: {{name}}" and "Upload".
- An accepted upload becomes the draft, says "Draft release {{number}} uploaded, made from release {{base}}" and opens the draft page.
- An upload is accepted when it was made from the live release or from a release with the same content.
- An upload that is not a zip is refused with "This file isn't a zip file. Upload the zip REW sent you."
- An upload over 1 MB is refused with "This file is too large for a release. Check that it's the right file."
- An upload whose folder cannot be read is refused with "This file doesn't hold a release folder the portal can read. Ask REW for a new file."
- An upload that does not say which release it was made from is refused with "This file doesn't say which release it was made from. Ask REW for a file made with the workbook tool."
- An upload made from a different release than the live one is refused with "This file was made from release {{base}}, and release {{live}} is live now with different content. Download the live release and make the change again from it."
- An upload whose release fails the publish checks is refused with "This release has problems, so it wasn't uploaded:" and lists each problem.
- An upload with no live release is refused with "No release is live yet, so there is nothing to upload against."
- The "Past releases" table is newest first and has the columns "Release", "Published", "Published by" and "Note".
- The live release's row shows "Live"; a retired release's row offers "Republish" while no draft is open.
- "Republish" asks "Republish release {{number}}?" and "This starts a draft that copies release {{number}}. Validate, dry-run and publish it as the next release." with the confirm "Republish".
- Republishing the live release is refused with "This release is the live one. Only an earlier release can be republished."
- Republishing a release that no longer exists is refused with "This release no longer exists. Reload the page."
- "Requests on older releases" is at `/admin/configuration/older-releases` and shows "These keep the release they started on. Check them by hand if a change matters to them." above the tabs "Drafts" and "Open requests".
- The "Drafts" tab lists drafts on a release other than the live one with "Name", "Request type", "Release", "Requester" and "Last saved", an untitled draft as "Untitled draft", and "None" when there are none.
- The "Open requests" tab lists submitted requests on a release other than the live one that are neither Approved nor Withdrawn, with "Request", "Name", "Release", "Requester" and "Status", and "None" when there are none.
- The requests on older releases are read-only.
- The lists show 20 rows a page.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
