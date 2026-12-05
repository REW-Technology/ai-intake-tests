# Business units and working calendar

[Features](../../README.md) › [Administration](../README.md) › Business units and working calendar

The reference data every request and every due date depends on. The "Business units" tab holds the unit codes that go into Request IDs, their names, missions and active state, with a one-time CSV import for the first list and an EXPORT of every unit. The "Calendar" tab holds the non-working days a year at a time on top of Monday-to-Friday working days in UTC. Changes here need no reason, take effect at once and are audited.

## Behaviors

- Business units and calendar is at `/admin/business-units`, is open to an Administrator only, and keeps its open tab in the address as `?tab=`.
- The page's tabs are "Business units" and "Calendar".
- The "Business units" tab lists each unit's "Code", "Name", "Status" and "Used in Request IDs", with the status "Active" or "Inactive" and used "Yes" or "No".
- The "Business units" tab offers "Add business unit" and, on each row, "Edit".
- With no business unit the page shows "No business units yet. Import the list from a CSV file." with "Import CSV" and "A CSV UTF-8 file whose first line is code,name (or code,name,mission), then one business unit per line."
- The CSV import runs only while the list is empty.
- Importing into a list that already has business units is refused with "The list already has business units. The import runs once."
- An import file over 1 MB is refused with "The file is over 1 MB".
- A file that is not a .csv is refused with "Choose a .csv file".
- An empty file is refused with "The file is empty".
- A file that is not UTF-8 is refused with "The file isn't UTF-8. In Excel, save it as \"CSV UTF-8 (Comma delimited)\" and try again."
- A file with only its first line is refused with "The file has only its first line, no business units".
- An import whose first line is not code,name or code,name,mission is refused with "The first line must be code,name or code,name,mission".
- An import line with fewer or more values than the first line is refused with "The line needs as many values as the first line".
- An import row with no code is refused with "The code is empty", a code not 2 or 3 letters A to Z with "The code must be 2 or 3 letters A to Z", a repeated code with "The code is on an earlier line too", no name with "The name is empty", a name over 200 characters with "The name has more than 200 characters" and a mission over 300 characters with "The mission has more than 300 characters".
- A refused import lists each line at fault as "Line {{row}}: {{message}}" and imports nothing.
- A successful import says "{{count}} business units imported".
- "Add business unit" opens "Add business unit" with a "Code", a "Name" and a "Mission".
- A business unit's "Code" is 2 or 3 letters A to Z, saved in capitals, and "2 or 3 letters. It goes into the Request ID."
- A business unit's "Name" is required and at most 200 characters.
- A business unit's "Mission" is optional, at most 300 characters, and "A line or two on what the unit is for. Reviewers see it when they score this unit's requests."
- A code another business unit already has is refused with "Another business unit has this code".
- Adding a business unit says "Business unit added".
- Editing a business unit that is used in a Request ID shows its code read-only with "Used in Request IDs, so it can't change".
- Changing a code that is used in a Request ID is refused with "Used in Request IDs, so it can't change".
- Changing a code that an Observer role mapping uses is refused with "An Observer role mapping uses this code. Change the mapping in Access first."
- Editing a business unit offers an "Active" switch; "Inactive units can't be picked on new requests. Submitted requests keep theirs."
- Editing a business unit says "Saved".
- EXPORT downloads every business unit as `business-units-<UTC date>.csv`, sorted by code, with the header "code", "name", "active" and "mission", UTF-8 with a byte order mark.
- A failed business unit export says "The export failed. Try again."
- Business unit changes need no reason and are audited.
- The "Calendar" tab states "Working days are Monday to Friday, UTC, except the days below."
- The "Calendar" offers a "Year" select of last year through five years ahead and "Add non-working day".
- The "Calendar" lists the chosen year's non-working days by "Date" and "Name", and "No non-working days in {{year}}" when there are none.
- A year outside 2000 to 2100 cannot be listed.
- "Add non-working day" offers a weekday from today through 31 December five years ahead, with weekends and earlier days disabled.
- Adding a weekend is refused with "Pick a weekday. Weekends are never working days."
- Adding a day before today is refused with "Pick today or a later day".
- Adding a day after 2100 is refused with "Pick a day in 2100 or earlier".
- Adding a day already in the list is refused with "This day is already in the list".
- Adding a non-working day whose name is empty is refused with "Enter a name".
- Adding a non-working day says "Non-working day added".
- A non-working day before today shows "Past days can't change." instead of "Rename" and "Remove".
- Renaming a non-working day opens "Rename non-working day" and says "Saved".
- Removing a non-working day asks "Remove {{name}} on {{date}}?" with the confirm "Remove" and says "Non-working day removed".
- Renaming or removing a day before today is refused with "Pick today or a later day".
- The calendar states "Due dates already set don't move when the calendar changes. New and resumed reviews use the new calendar."
- Calendar changes need no reason and are audited.
- A failed load says "This part of the page could not be loaded." and offers "Try again".
