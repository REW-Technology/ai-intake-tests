# Attachments and file fields

[Features](../../README.md) › [Request intake](../README.md) › Attachments and file fields

The files a request carries. The Attachments item and each file field offer "Attach a file" and list the files with their size, a download link and a Remove button. A file is checked against the size limit and the type allowlist, uploads one at a time, and when removed leaves the answers that name it. After submit the files stay, and a relaunch adds new files that wait as pending until the resubmit.

## Behaviors

- The Attachments item and each file field show "Attach a file" and each of their files with its size, a download link and a Remove button.
- A new form saves its draft before it uploads a file, because a file needs a draft to belong to.
- The upload help shows the largest file, "Up to 25 MB per file" by default (configurable).
- A file larger than the limit or with an extension off the allowlist is refused before it uploads when the portal knows the rules, and the server decides either way.
- An empty file is refused as a bad request.
- The server refuses a file over the size limit with ATTACHMENT_TOO_LARGE, and a file whose extension or declared content type is not on the allowlist with ATTACHMENT_TYPE_NOT_ALLOWED.
- A refused file shows "<file> is larger than <max>", "<file> is not a file type the portal accepts" or "<file> could not be uploaded. Try again."
- Files upload one at a time, and each stored file appears in the list.
- A file field lists the files its answer names, and the Attachments item lists the files no file answer names.
- Removing a file deletes it and takes its id out of every saved file answer that names it, raising the draft's version when an answer changed.
- Removing a file with an older draft version conflicts like a save and shows "This draft changed in another window. Reload to see the latest."
- After submit the request's files stay and can be downloaded, but no file can be added to or removed from the draft.
- A relaunch's new files wait as "Not sent yet" and can be removed until the resubmit, while a file already sent cannot be removed.
- A file downloads through the portal as an attachment under its own name.
