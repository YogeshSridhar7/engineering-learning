# Voice agent testing

This package separates browser journeys from HTTP-level API checks and uses
Playwright page objects to keep UI selectors out of test scenarios.

## Test layout

| Area | Purpose |
|---|---|
| [`bdd/features/`](./bdd/features/) | Gherkin business scenarios executed with Cucumber.js and Playwright |
| [`bdd/step-definitions/`](./bdd/step-definitions/) | Glue between Gherkin steps and page objects |
| [`e2e/`](./e2e/) | Browser-based user journeys |
| [`e2e/pages/`](./e2e/pages/) | Page objects that own locators and user interactions |
| [`e2e/data/`](./e2e/data/) | Scenario data for data-driven browser tests |
| [`api-testing/`](./api-testing/) | Explicitly enabled employer contact API test |
| [`utils/`](./utils/) | Small shared helpers, such as validating the app URL |

Current browser workflows:

| Workflow | Spec |
|---|---|
| Create an agent | [`bdd/features/create-agent.feature`](./bdd/features/create-agent.feature) |
| Update the knowledge base | [`e2e/knowledge-base.spec.ts`](./e2e/knowledge-base.spec.ts) |
| Make a test call | [`e2e/test-call.spec.ts`](./e2e/test-call.spec.ts) |
| Check conversations | [`e2e/conversation.spec.ts`](./e2e/conversation.spec.ts) |
| Check the routine | [`e2e/routine.spec.ts`](./e2e/routine.spec.ts) |

Page objects such as [`CreateAgentPage`](./e2e/pages/create-agent-page.ts)
encapsulate accessible locators and UI actions. The Gherkin feature describes
the business scenario, and step definitions connect it to the page object.
Other Playwright specs describe their scenario and assertions directly. Shared
non-page helpers live in `utils/`.

## Install and configure

Use Node.js 24 LTS (Cucumber 13 supports Node 22, 24, and 26+; Node 25 is not
supported).

From this directory:

```sh
npm ci
npx playwright install chromium
export AGENT_URL="https://your-agent-page-url"
```

`AGENT_URL` must be the HTTPS URL of the agent application. The URL helper
validates this before navigation.

## Save browser authentication state

The E2E project reuses a saved browser session so tests do not repeat sign-in:

```sh
mkdir -p playwright/.auth
npx playwright codegen --browser chromium \
  --save-storage=playwright/.auth/user.json \
  "$AGENT_URL"
```

Sign in and complete any verification in the opened browser, then close it.
Check that the file exists without displaying its contents:

```sh
test -s playwright/.auth/user.json && echo "Auth state saved"
```

The auth file is ignored by Git and contains session credentials. Never commit,
share, or print it. Refresh the saved state if the session expires.

## Run tests

```sh
npm test
npm run test:e2e
npm run test:bdd
npm run test:api
npm run test:bdd -- --tags @agent-creation
npm run typecheck
```

The create-agent journey is run by Cucumber.js from its feature file and is not
duplicated in the regular Playwright project. The tag command runs that feature
alone. `npm run test:bdd` runs all Gherkin scenarios. **BDD execution can
create an agent in the configured account**; use an approved test account.
For a parse and step-binding check without browser actions, run
`npm run test:bdd -- --dry-run`.

The regular `npm test` and `npm run test:e2e` commands run Playwright specs;
they do not execute the Cucumber feature files.

The employer API test is skipped by default. To run it, configure the endpoint,
API key, and an employer-approved test phone as described in
[`api-testing/README.md`](./api-testing/README.md), then run:

```sh
RUN_EMPLOYER_API_TEST=true npm run test:api
```

The browser suite runs serially because these workflows operate on a shared
external account and some can create or modify real agent data. Use a dedicated
test account and safe test data. The test-call workflow can initiate a real
call; do not run it against a production workflow.

The knowledge-base, conversation, and routine specs are intentionally skipped
until their complete journeys and outcome assertions have been implemented.
The test-call workflow likewise needs an approved test environment before
being run.

## Why use Gherkin and Cucumber?

Gherkin expresses a user journey in a format that product, QA, and engineering
can review together. Cucumber.js discovers the `.feature` file and binds each
`Given` / `When` / `Then` step to TypeScript step definitions. Those definitions
call the same page objects used by Playwright, so UI selectors remain out of
the feature.

This improves shared understanding and makes acceptance scenarios easier to
trace to browser checks. It also adds another layer and vocabulary to maintain,
so use it for business-critical flows with cross-functional value. For
engineering-only checks, a direct Playwright spec is usually simpler.

## Add a browser workflow

For a shared business journey, add a `.feature` under `bdd/features/`, its
step definitions under `bdd/step-definitions/`, and UI actions in a page object
under `e2e/pages/`. For a lower-level browser check, add a `*.spec.ts` under
`e2e/`. Keep data in `e2e/data/` and reusable non-page helpers in `utils/`.
Prefer accessible locators and observable outcomes; avoid fixed sleeps and
brittle implementation selectors.

To record browser interactions, use codegen with the saved session and write
to a temporary file so an existing spec is not overwritten:

```sh
npx playwright codegen --browser chromium \
  --load-storage=playwright/.auth/user.json \
  --target=playwright-test \
  --output=/tmp/recorded-flow.spec.ts \
  "$AGENT_URL"
```

Inspect generated code for passwords, verification codes, private customer
data, and other sensitive values before using it. Transfer the intent into the
page object and spec rather than keeping raw generated code.

## Create-agent scenario data

The create-agent step definitions read configurations from
[`e2e/data/agents.json`](./e2e/data/agents.json). The feature's configuration
ID (`care-connect-uk`) must match an `id` in that file. Keep the business
scenario in Gherkin and its detailed configuration in JSON to avoid long
technical values in the feature.

For a reusable prompt that creates tests for new functionality, see
[`../prompts/e2e-test-generation-prompt.md`](../prompts/e2e-test-generation-prompt.md).
