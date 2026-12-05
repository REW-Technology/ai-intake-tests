# "Move to the new form" is not built; only a new form follows the live release

Feature: [Request intake › Request form and draft saving](../features/request-intake/request-form.md)

## Difference

The behavior doc describes a banner with a "Move to the new form" button that carries a draft to a newer configuration
release; the code moves only an unsaved new form to the live release at its first save, shows a dismissible notice, and
leaves a saved draft on its pinned release.

- **Code:** On a release change, the first save of a new form retries on the live form, keeps answers whose fields remain, shows "This form was updated while you were filling it in. Check your answers.", and saves again; a saved draft loads on its stored release. No "Move to the new form" control exists.
- **Developer docs:** "A newer config release exists. Banner with 'Move to the new form'…"
- **Spec template:** lists "Move to the new form" as a page action.

## Impact

Medium. A requester with an existing draft on an older release, or a tester checking the documented state, looks for a button that is not built; the only automatic move is a new form's first save.

## Solution

Rewrite the doc line to state that a new unsaved form follows the live release at its first save and shows the "This form was updated…" notice, while a saved draft stays on its pinned release; mark "Move to the new form" as not built.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | First save retries on the live form only on a release change; the notice has no action | `frontend/src/features/request-form/hooks/useDraftForm.ts:275-299` and `frontend/src/pages/RequestFormPage/RequestFormPage.tsx:200-205` | 2026-11-11 |
| Code | The notice text | `frontend/src/i18n/en/requests.json:97-99` | 2026-11-11 |
| Developer docs | Banner with "Move to the new form" | `docs/app-behavior.md:144` | 2026-11-04 |
| Spec template | "Move to the new form" as an action | `docs/specs/TEMPLATE.md:35` |  |
