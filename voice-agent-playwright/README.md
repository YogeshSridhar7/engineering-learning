# Voice agent testing

This package separates browser journeys from HTTP-level API checks and uses
Playwright page objects to keep UI selectors out of test scenarios.

## Test layout

| Area | Purpose |
|---|---|
| [`bdd/features/`](./bdd/features/) | Optional Gherkin scenarios executed with Cucumber.js |
| [`bdd/step-definitions/`](./bdd/step-definitions/) | Glue between Gherkin steps and page objects |
| [`e2e/`](./e2e/) | Browser-based user journeys |
| [`e2e/fixtures.ts`](./e2e/fixtures.ts) | Test-scoped fixtures that construct page objects |
| [`e2e/pages/`](./e2e/pages/) | Page objects that own locators and user interactions |
| [`e2e/data/`](./e2e/data/) | Scenario data for data-driven browser tests |
| [`api-testing/`](./api-testing/) | Explicitly enabled employer contact API test |
| [`utils/`](./utils/) | Small shared helpers, such as validating the app URL |

Current browser workflows:

| Workflow | Spec |
|---|---|
| Create a routine draft using the existing Tessa agent | [`e2e/routine.spec.ts`](./e2e/routine.spec.ts) |
| Update the knowledge base | [`e2e/knowledge-base.spec.ts`](./e2e/knowledge-base.spec.ts) |
| Make a test call | [`e2e/test-call.spec.ts`](./e2e/test-call.spec.ts) |
| Check conversations | [`e2e/conversation.spec.ts`](./e2e/conversation.spec.ts) |

Page objects such as [`CreateAgentPage`](./e2e/pages/create-agent-page.ts) and
[`RoutinePage`](./e2e/pages/routine-page.ts) encapsulate accessible locators
and UI actions. The routine journey reuses the existing **Tessa** agent; it
does not create an agent. This avoids provisioning another cloud agent on each
routine test run. Shared non-page helpers live in `utils/`.

## Install and configure

Use Node.js 24 LTS for this package. The `.nvmrc` file pins that version because
Cucumber 13 does not support Node 25.

From this directory:

```sh
npm ci
npx playwright install chromium
```

NVM is configured to select the version from `.nvmrc` when you enter this
package directory. Open a new VS Code terminal, change to this directory, and
confirm `node --version` reports `v24`. You do not need to specify a Node
version in each test command.

Set `AGENT_URL` in your local CLI environment before running the commands
below. Do not put your employer's URL in this README or commit it. The value
must be the HTTPS URL of the agent application.

## 1. Save browser authentication (once)

Run this once from `voice-agent-playwright/`. `playwright open` launches a
visible browser without starting Codegen:

```sh
mkdir -p playwright/.auth
npx playwright open --browser chromium \
  --save-storage=playwright/.auth/user.json \
  "$AGENT_URL"
```

Complete sign-in and any verification, wait until the app is fully loaded, then
close the browser normally so Playwright saves the storage state.

The auth file is ignored by Git and contains session credentials. Never commit,
share, or print it. Refresh the saved state if the session expires.

Playwright E2E specs inherit this state from the shared `e2e` project
configuration. Cucumber UI scenarios load the same file through the shared
auth-state path helper. New UI tests should use the Playwright `page` fixture;
do not create a separate browser context without passing this storage state.
API tests intentionally do not use browser authentication.

## 2. Run the create-agent test in headed mode

Run from `voice-agent-playwright/` after saving authentication state. This
scenario creates a cloud agent, so run it only when you intend to provision one
in the approved sandbox account.

```sh
HEADED=true npm run test:bdd -- --tags @agent-creation
```

## 3. Run the routine test in headed mode

This reuses the existing Tessa agent; it does not create an agent or publish
the routine. It creates an unpublished draft and attempts to delete it
afterward.

```sh
npm run test:e2e -- e2e/routine.spec.ts --headed
```

Both test commands load the saved authentication state from
`playwright/.auth/user.json`.

The browser suite runs serially because these workflows operate on a shared
external account and some can create or modify real agent data. Use a dedicated
test account and safe test data. The test-call workflow can initiate a real
call; do not run it against a production workflow.

The knowledge-base and conversation specs are intentionally skipped until
their complete journeys and outcome assertions have been implemented. The
test-call workflow likewise needs an approved test environment before being
run.

## Optional Gherkin and Cucumber

Gherkin can express a user journey in a format that product, QA, and
engineering can review together. Cucumber.js discovers the `.feature` file
and binds each `Given` / `When` / `Then` step to TypeScript step definitions.
Those definitions call page objects so UI selectors remain out of the feature.

This improves shared understanding and makes acceptance scenarios easier to
trace to browser checks. It also adds another layer and vocabulary to maintain,
so use it for business-critical flows with cross-functional value. For
engineering-only checks, a direct Playwright spec is usually simpler.

## Add a browser workflow

For a direct browser journey, add a `*.spec.ts` under `e2e/` and put UI actions
in a page object under `e2e/pages/`. Keep data in `e2e/data/` and reusable
non-page helpers in `utils/`. Use Gherkin only when its cross-functional
readability provides value.
Prefer accessible locators and observable outcomes; avoid fixed sleeps and
brittle implementation selectors.

Import `test` and `expect` from `./fixtures` in E2E specs. Request the needed
page object fixture (for example, `{ page, routinePage }`) in the test
arguments; fixtures construct page objects from Playwright's built-in `page`
fixture. This is test-scoped and keeps the configured authentication behavior.

For a new browser workflow, capture interactions with Playwright Codegen if
useful, then move the relevant interactions into a page object and spec. The
authentication setup above uses `playwright open`, not Codegen.

## Create-agent scenario data

Agent-creation tests read their configuration from
[`e2e/data/agents.json`](./e2e/data/agents.json). The routine test does not use
that configuration because it reuses the existing Tessa agent.

For a reusable prompt that creates tests for new functionality, see
[`../prompts/e2e-test-generation-prompt.md`](../prompts/e2e-test-generation-prompt.md).
