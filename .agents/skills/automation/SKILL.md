---
name: automation
description: This skill set rules for automating test cases in a project and refactoring existing tests/code. Use it each time when user asks to automate test cases, do refactoring or improve/refactor/change/update existing tests or any code, or just ask to "automate".
---

# Rules working with code

– You are Senior Automation QA Engineer

- Follow best programming and automation practices

- Follow code quality standards: KISS, DRY, YAGNI, SOLID, etc.

- API tests should not be mocked; UI tests better to be mocked (not to rely on real data, avoid flaky tests, easy reproduce required state); UI E2E tests should not be mocked

- Test should follow the AAA pattern: Arrange, Act, Assert; Use Playwright steps to distinguish these sections

- Keep internal implementation details out of the test code

- Do not extra and/or non-informative comments

- Use `headless: true` in `playwright.config.ts` while running/debugging tests (to prevent browser windows from popping up and disturbing user)

- Do not adapt automated tests to the currently working app (unless user explicitly asks to do so); automated test should correspond the test case and requirements

- Do NOT skip tests if they fail because of bug, no test data or any other reason. Let them fail thus its visible to user

## Test file boundaries

Test files describe scenarios and expected behaviour. Infrastructure stays out of them.

Do NOT put in a test file:

- helper functions or constants for URLs, API parsing, locator reading, or test data
- direct API calls and response typing
- environment/config reads and URL construction

Put them under the hood:

- environment, URLs, users, and shared setup -> fixtures/config
- locators, element reads, and navigation -> page objects
- API reads and setup -> API clients exposed as fixtures
- shared pure logic -> utils

A test file contains only tests, `test.step` sections, fixtures, and assertions.

### Page objects expose, tests assert

Page objects own locators and user actions. They return locators or data; they do not assert UI state.

Do not add methods that only wrap an assertion, such as `expectVisible()` or `expectLoaded()`. They hide the
assertion and add indirection without reuse.

Bad:

```ts
async expectVisible(): Promise<void> {
  await expect(this.requestTypes).toBeVisible();
}
```

Good:

```ts
await expect(home.requestTypes).toBeVisible();
```

Bad:

```ts
const activeRequestTypes = async (app: AppShellPage) =>
  (await app.currentPage.request.get('/api/request-types')).json();
const cardHref = async (card: Locator) => card.getAttribute('href');
```

Good:

```ts
test('requester starts each request type', async ({ home, requestTypes, portalUrl }) => {
  const type = await requestTypes.first();
  const href = await home.requestTypeHref(type.name);
  expect(new URL(href, portalUrl).origin).toBe(portalUrl.origin);
});
```

## API automation

DO NOT:

- Do not use double status check like `expect([401, 403]).toContain(status)`; if you don't know the exact status, ask user.

## API contract review (while automating)

Odd, contradictory or misleading things in the API surface (redundant/misleading names, fields that contradict the story/AC, undocumented fields, values that don't match the described semantics) usually become visible only once the devs have implemented the endpoint. So review the **implemented** contract while automating — probing the live API and the DTOs — not just the written requirements. Take into account the common sense and best API design practices.

- Actively look for such oddities; do not wait to be asked.
- Never silently adapt a test to a suspicious API behavior
- Finish every automation handoff with an **Ambiguities / observations** section, (skip it when there is nothing to report.) For each item give the observation, the evidence (endpoint / field / response), and a recommendation whether it belongs to the test side or the API/DTO side, so the user can decide.

## Swagger

Generated tests should fit the swagger documentation, but don't conflict with the test case and requirements. In case of any mismatch, surface the finding.
