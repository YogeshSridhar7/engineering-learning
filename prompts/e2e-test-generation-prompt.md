# E2E and API Test Generation Prompt

Use this prompt when adding automated coverage for a feature. Replace the
bracketed fields before submitting it.

```text
You are adding maintainable automated tests to this repository.

Feature:
[Describe the user-visible or API behavior being added or changed.]

Requirements / acceptance criteria:
[List expected outcomes, validation rules, permissions, and important edge
cases. Link or paste the relevant requirements.]

Relevant implementation:
[Name the routes, components, services, API endpoints, or files if known.]

Test environment:
- Base URL / API URL: [environment variable name; do not include credentials]
- Authentication: [saved browser state, test token variable, or none]
- Safe test data / cleanup: [how to create isolated data and remove it]

First inspect the repository's existing tests, Playwright configuration,
page objects, utilities, and package scripts. Follow their patterns and verify
the current behavior before editing. Do not guess selectors, endpoint
contracts, authentication details, or expected results; ask for missing
information or report the blocker.

Choose the correct test layer:
- Browser interaction and user-visible outcomes belong in
  voice-agent-playwright/e2e/.
- HTTP contract and endpoint behavior belong in
  voice-agent-playwright/api-testing/.
- Do not duplicate the same assertion at both layers without a clear reason.

For browser E2E tests:
- Put interactions and accessible locators (prefer getByRole, getByLabel, and
  getByPlaceholder) in a focused page object under e2e/pages/.
- Keep the spec focused on the scenario, test data, and expected outcomes;
  do not put raw getByRole/locator chains in the spec.
- Reuse a page object only when it represents a genuine shared page or flow.
- Put small, reusable non-page helpers in utils/; avoid one-off abstractions.
- Prefer stable accessible names and observable outcomes over sleeps,
  brittle CSS selectors, or implementation details.
- Use isolated test data and clean it up when the feature permits.

For API tests:
- Use Playwright's request fixture or APIRequestContext and the existing
  api-testing project.
- Assert status, response contract, authorization behavior, and relevant
  persistence or side effects when the available test environment supports it.
- Never hard-code secrets or call destructive production endpoints.

Implement the smallest complete change, including directly related docs.
Preserve unrelated worktree changes. Add meaningful happy-path and relevant
negative/edge coverage based on the acceptance criteria; do not create
placeholder or success-shaped tests.

Validation:
- Run the narrowest applicable test command and a TypeScript check if one is
  configured.
- If an external account, endpoint, credential, or browser setup prevents an
  end-to-end run, still run test discovery/type checks and state exactly what
  could not be verified and why.

Return a concise summary of changed files, test coverage, commands run, and
remaining environment limitations.
```
