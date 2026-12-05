# Business value and KPIs

[Features](../../README.md) › [Request intake](../README.md) › Business value and KPIs

The two sections every request records before it can be submitted: Business Value, whose fields follow the value drivers the requester picks, and KPI Definition, a repeatable group of measurable targets. A missing KPI or a missing field of an entry leaves the section Incomplete and keeps Submit waiting.

## Behaviors

- A Business Value field that names a value driver shows only while that driver is picked, and hides when the driver is unpicked.
- In the live release (configurable), the required "Primary Value Driver" offers Revenue Growth, Productivity Impact, Cost Reduction, Risk Mitigation, Customer Experience and Strategic Alignment.
- In the live release (configurable), "Estimated annual savings", "Savings description", "Productivity Impact Level", "FTE hours saved estimate", "Risk Mitigation Level", "Risk mitigation description", "Customer Impact Direction", "Customer impact description", "Revenue Impact" and "Estimated revenue value" show with their matching driver, and "Strategic Alignment" is always required.
- A repeatable group marked required needs at least one entry, and each entry is checked for its own required fields.
- In the live release (configurable), the required "KPIs" group takes "Add KPI", one "Remove" per entry, and a "Metric Name", "Baseline Value", "Target Value", "Unit", "Target Date", "Measurement Method" and "Metric Owner" for each entry.
- "Add KPI" adds an empty KPI entry, and "Remove" takes one away; removing the last entry leaves the group unanswered.
- A missing KPI or a missing field inside a KPI entry is named at its position, such as `kpis[0].kpi_target`, and blocks Submit.
- A missing KPI leaves the KPI Definition item "Incomplete" in the stepper.
- The read-only review lists each KPI entry with its field labels and the values the requester gave.
