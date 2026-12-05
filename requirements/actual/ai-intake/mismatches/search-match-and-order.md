# Search matches any part of a Request ID and ranks name matches

Feature: [Browse and search › Search](../features/browse-and-search/search.md)

## Difference

Search matches any part of a Request ID and ranks name matches above later-updated ID-contains matches; the API summary
and service comment say the Request ID matches by start and results are newest-update first.

- **Code:** The search matches a middle-of-ID fragment and orders exact ID, then prefix, then name, then last update; a name match can outrank a newer ID-contains match.
- **API summary:** "whose Request ID starts with the text … newest update first."
- **Comment:** "at most 20 … newest update first."
- **Slice note:** "then the rest by last update", omitting the name-match rank.

## Impact

Medium. Searching a middle-of-ID fragment returns a hit and a name match can rank above a newer ID-contains match, contrary to the API summary and slice note; API readers and QA expect prefix-only and strict last-update order.

## Solution

Update the API summary, the search class comment and the slice note to "any part of the Request ID; order exact ID, then IDs that start with the text, then name matches, then last update". Keep the code, which the tests prove is intended.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Any part of a Request ID matches; order exact, prefix, name, last update | `backend/src/main/java/com/dlr/intake/intake/internal/SearchQuery.java:48-51` and `backend/src/main/java/com/dlr/intake/intake/internal/RequestSearch.java:101-104` | 2026-11-10 |
| Test | A middle-of-ID fragment matches; a name match outranks a newer ID-contains | `backend/src/test/java/com/dlr/intake/intake/SearchIT.java:117-146` | 2026-11-10 |
| API summary | "Request ID starts with the text … newest update first" | `backend/src/main/java/com/dlr/intake/intake/internal/SearchController.java:42-43` | 2026-11-10 |
| Comment | "at most 20 … newest update first" | `backend/src/main/java/com/dlr/intake/intake/internal/RequestSearch.java:24-25` | 2026-11-10 |
| Slice note | "then the rest by last update" | `docs/specs/slice-10c-review-area-screens.md:31` | 2026-11-30 |
