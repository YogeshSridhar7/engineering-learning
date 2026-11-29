---
name: playwright-test-author
description: "Create or improve Playwright E2E tests, page objects, and API tests in this repository. Use when adding browser coverage for voice-agent-playwright or HTTP API coverage for voice-agent-demo."
---

# Playwright Test Authoring

Use this workflow for repeatable test-writing tasks in this repository. For a
single feature-specific request, use the
[test-generation prompt](../../../prompts/e2e-test-generation-prompt.md) to
provide requirements and acceptance criteria.

## Choose the test project

- Browser tests for the external voice-agent UI go in
  `voice-agent-playwright/e2e/`.
- The explicitly enabled employer contact API test goes in
  `voice-agent-playwright/api-testing/`.
- HTTP integration tests for the repository's Fastify demo API go in
  `voice-agent-demo/api-testing/`.
- Do not invent API endpoints or send requests to a production service.

## Before writing tests

1. Read the relevant implementation, existing tests, Playwright config, package
   scripts, and test documentation.
2. Verify endpoint contracts and observable user behavior from source or
   explicit requirements. Do not infer success criteria from a test's
   implementation alone.
3. Use isolated synthetic data. Avoid credentials, personal information,
   production accounts, and irreversible actions.
4. If a necessary API contract, selector, test environment, or expected result
   is missing, ask for it or report the blocker instead of guessing.

## Browser E2E tests

1. For business-critical journeys shared across product, QA, and engineering,
   write a Gherkin `.feature` under `voice-agent-playwright/bdd/features/` and
   matching Cucumber steps under `bdd/step-definitions/`. For engineering-only
   checks, use a direct Playwright spec under `e2e/`; do not add BDD ceremony
   without a collaboration benefit.
2. Put accessible locators and user interactions in a focused page object
   under `e2e/pages/`. Keep Gherkin focused on business intent and outcomes;
   keep step definitions as thin glue.
3. Prefer `getByRole`, `getByLabel`, and other accessible locators. Avoid
   brittle CSS selectors, fixed sleeps, and implementation-only assertions.
4. Keep scenario fixtures in `e2e/data/` and reusable non-page helpers in
   `voice-agent-playwright/utils/`.
5. Assert user-observable outcomes and clean up created test data when the
   application supports it.
6. Run `npm run test:bdd -- --tags <tag>` for a focused Gherkin scenario,
   `npm run test:e2e` for direct Playwright specs, and `npm run typecheck`
   from `voice-agent-playwright/`. Run live external workflows only with an
   approved test account and safe environment. Use a Node.js version
   supported by Cucumber (22, 24, or 26+; Node 24 LTS is recommended).

## API tests

1. Add Playwright `request`-fixture tests under the appropriate `api-testing/`
   directory.
2. Employer API tests belong in `voice-agent-playwright/api-testing/`; use
   environment variables, explicit opt-in, HTTPS, and an approved sandbox/test
   phone. Never log or persist API keys or personal data; disable traces for
   such tests. Do not retry create operations without an idempotency contract.
3. Fastify API integration tests belong in `voice-agent-demo/api-testing/`;
   use `playwright.api.config.ts` and `npm run test:api` there to run against
   the local app.
4. Cover the known HTTP contract and relevant validation or read-after-write
   behavior. Use synthetic data and clean up where supported.
5. Do not duplicate unit-level assertions without testing an HTTP boundary.
   Never hard-code secrets or point destructive tests at production.
6. Run `npm run test:api` and `npm run typecheck` in the package containing
   the changed tests.

## Completion

Report the files changed, behaviors covered, exact validation commands and
results, plus any external environment limitation. Do not claim runtime
coverage when only test discovery or type-checking was performed.
