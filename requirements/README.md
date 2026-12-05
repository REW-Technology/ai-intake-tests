# Requirements

## Actual behavior built from code

- [`actual/ai-intake/`](actual/ai-intake/README.md) — how the DLR Intake Portal works now, built from the
  `../ai-intake` source at commit `581b0b7c` (one page per feature, plus code-vs-claims mismatches).

## Requirements snapshot

Local, read-only copy of the authoritative requirements used by the test cases. It exists so coverage and the
traceability matrix do not depend on the application repository being checked out.

DLR information: confidential. It stays in this repository; do not publish or share it.

## Source and provenance

| Item          | Value                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------- |
| Source folder | `../ai-intake/docs/requirements`                                                               |
| Source commit | `5932f22f`                                                                                     |
| Copied        | 2026-11-28                                                                                     |
| Editor        | Never edit the copied `.txt` files. Re-copy them from the source when the requirements change. |

## Files

| File                              | SHA-256                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `mvp-requirements-2026-11-03.txt` | `aba2abbd76b7827d1afb8c3ea6c698cdff80aa5d922c399ff2d9c7ad41846c99` |
| `routing-rules-2026-11-03.txt`    | `a31424a05baf787d1bfaa0b6ec34a8ee00f7e3a570b2888ed54ed48bd1a3b3b8` |

The 31 October export (`mvp-requirements-2026-10-31.txt`) is deliberately not copied. The 3 November export
supersedes it, and tests must not use the older text.

## Order of trust

1. Decisions in the application repository override the requirement pages. See `../ai-intake/docs/app-behavior.md`
   section 1b (C1 to C9) and `../ai-intake/docs/architecture.md` decisions D19 to D25.
2. `mvp-requirements-2026-11-03.txt`.
3. The 31 October export only for a point the 3 November page does not mention. Not used by current tests.

Screen behavior and wording come from `../ai-intake/docs/app-behavior.md`; it is a companion to the requirements,
not a replacement.

## Referencing requirements in tests

Use the requirement's own heading and acceptance criterion so a row can be matched across cases:

- `US 1.1 AC1`
- `US 1.1 AC3`
- `US 1.4 AC2`
- `NFR: availability`
- `NFR: WCAG 2.1 AA`

Put the reference in the suite description and in each test case whose result proves it. For a requirement shared
by two stories, list both references and say which story owns the behavior.

## Updating

1. Re-copy the changed files from `../ai-intake/docs/requirements`.
2. Update the source commit and the copied date in this file.
3. Update the SHA-256 values.
4. Re-check affected test cases and the traceability matrix.
