# Search

[Features](../../README.md) › [Browse and search](../README.md) › Search

The top bar's search and the Search results page. Enter with a full Request ID opens that request; any other text opens the results page with up to 20 requests the user can see, matched on Request ID and name only, with an exact ID and then IDs that start with the text ranked first. Observers find the requests of their scope as summary-only results.

## Behaviors

- Every signed-in user with a portal role can search; a user with no portal role is refused.
- The top bar shows a search field labelled "Search requests".
- Below md the search is an icon button named "Search" that opens the field full width.
- Enter with fewer than 2 characters shows "Type at least 2 characters" and sends nothing.
- The search field accepts at most 100 characters.
- Enter with a full Request ID the user can see opens that request at once.
- The full Request ID match ignores case.
- Enter with anything else opens the Search results page at "/search?q=".
- A full Request ID the user cannot see opens the results page, and that request is not among the results.
- The Search results page is headed "Results for \"q\"".
- The results table is named "Search results".
- The results table shows "Request name", "Request ID", "Request type", "Status" and "Last updated".
- Below md each result is a card.
- The results are at most 20 requests the user can see.
- The results page has no paging.
- Search matches a request by its Request ID or its name, and never by its answers or other content.
- Any part of a Request ID finds the request, not only its start.
- A name matches when each word of the search starts a word of the name.
- The name match ignores case.
- Search treats punctuation and symbols in the text as word breaks.
- Search ignores leading and trailing spaces.
- An exact Request ID ranks first, then Request IDs that start with the text, then name matches, then the most recently updated.
- A user finds their own drafts and own submitted requests.
- An Administrator finds every submitted request.
- A Reviewer finds requests with a step in their review areas in any round, and requests with a step assigned to them.
- An Observer finds the submitted requests of their Observer scope.
- A full Request ID in the Observer's scope opens its Request Summary.
- A full Request ID outside the Observer's scope does not open that request.
- A result the user sees only as a Request Summary shows its name, Request ID and status, and empty "Request type" and "Last updated" cells.
- A summary-only result is never found by a word that appears only in the request's answers.
- A draft result opens the draft's form.
- A submitted result opens the request.
- A summary-only result opens the Request Summary page.
- A search with no results says "No requests match".
- A search that fails says "Search failed" and offers "Try again".
- An address shorter than 2 characters says "Type at least 2 characters".
- An address longer than 100 characters searches its first 100 characters.
