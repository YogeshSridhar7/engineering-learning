# Employer API test

`create-contact.spec.ts` makes one HTTP `POST` to the employer-provided
endpoint. It sends `X-Api-Key`, JSON content type, and a body containing the
required `phone` plus any optional `name`, `email`, and `message` values
provided through environment variables.

The test is deliberately skipped unless `RUN_EMPLOYER_API_TEST=true`. It can
create a real contact or trigger downstream work. Run it only against an
employer-approved sandbox/test environment and use an approved test phone and
synthetic data. Do not use a real customer's details or production endpoint.

## Configure and run

From `voice-agent-playwright/`, set the full HTTPS endpoint URL and approved
test data. Do not include the API key in the URL or commit credentials:

```sh
export EMPLOYER_API_URL="https://your-approved-api-host/path"
export EMPLOYER_API_TEST_PHONE="+441234567890"
export EMPLOYER_API_TEST_NAME="Playwright API Test"
export EMPLOYER_API_TEST_EMAIL="playwright-test@example.com"
export EMPLOYER_API_TEST_MESSAGE="Automated sandbox test"
printf "Enter employer API key: "
read -s EMPLOYER_API_KEY
printf '\n'
export EMPLOYER_API_KEY
```

Only `EMPLOYER_API_URL`, `EMPLOYER_API_KEY`, and
`EMPLOYER_API_TEST_PHONE` are required. The optional fields are omitted from
the JSON body when their variables are unset or empty.

Run only the API test:

```sh
RUN_EMPLOYER_API_TEST=true npm run test:api
```

Run the API test without sending a request to check discovery/configuration:

```sh
npm run test:api -- --list
```

The test makes a single request, does not retry, and disables Playwright trace
recording for the API project so the API key and contact data are not written
to a trace. The endpoint's response schema was not provided, so the assertion
is limited to a successful HTTP status (2xx).

Clear credentials from the current shell when finished:

```sh
unset EMPLOYER_API_KEY EMPLOYER_API_URL EMPLOYER_API_TEST_PHONE
unset EMPLOYER_API_TEST_NAME EMPLOYER_API_TEST_EMAIL EMPLOYER_API_TEST_MESSAGE
```
