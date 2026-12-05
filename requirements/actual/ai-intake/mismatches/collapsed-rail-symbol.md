# Collapsed rail shows the Digital Realty symbol

Feature: [Platform shell › App shell and navigation](../features/platform-shell/app-shell-navigation.md)

## Difference

The behavior doc says the collapsed rail's top stays empty; the running shell shows the Digital Realty symbol there.

- **Code:** When the rail is collapsed it renders the Digital Realty symbol, drawn from the symbol file at the navigation icons' size.
- **Developer docs:** "The collapsed rail's top stays empty until the UX designer provides the symbol file."

## Impact

Low. A reader of Spec 3 can log the visible symbol as a defect; it appears on every screen at the medium breakpoint and wider.

## Solution

Update Spec 3 to say the collapsed rail shows the Digital Realty symbol at the navigation icons' size.

## Sources

| Source | Says | Link | Updated |
| --- | --- | --- | --- |
| Code | A collapsed rail renders the symbol | `frontend/src/app/shell/SideMenu.tsx:44-46` | 2026-11-05 |
| Code | The symbol comes from the symbol file | `frontend/src/app/shell/Brandmark.tsx:26-31` | 2026-11-05 |
| Test | The symbol is the icons' size | `frontend/e2e/shell.spec.ts:140-152` | 2026-11-18 |
| Developer docs | The collapsed rail's top stays empty | `docs/app-behavior.md:62` | 2026-11-04 |
