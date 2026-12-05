# Ask an administrator covers STEP questions and Unknown answers

Feature: [Request intake › STEP compliance questions](../features/request-intake/step-compliance.md)

## Difference

The behavior doc says "Ask an administrator" shows only when the only outstanding items are STEP questions; the code
also offers it when an Unknown answer is outstanding.

- **Code:** The ask is allowed when nothing is invalid, at least one item is outstanding, and every outstanding item is a fired STEP set or an Unknown answer.
- **Developer docs:** "Shown only when the only outstanding items are STEP questions; the server says when."
- **Same doc, elsewhere:** "Unknown cost asks an administrator, like the STEP override."

## Impact

Low. A requester with an Unknown cost can ask an administrator although the first line says they cannot; a tester may log the button as wrong.

## Solution

Change the line to "STEP questions or an Unknown answer", matching the other line and the code.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | Ask allowed for STEP questions or Unknown answers | `backend/src/main/java/com/dlr/intake/forms/Evaluation.java:116-120` | 2026-11-06 |
| Contract | "questions of fired STEP sets or Unknown answers" | `backend/src/main/java/com/dlr/intake/forms/EvaluationView.java:30-32` | 2026-11-18 |
| Developer docs | Only STEP questions | `docs/app-behavior.md:160` | 2026-11-06 |
| Developer docs | Unknown cost asks an administrator | `docs/app-behavior.md:624` | 2026-11-16 |
