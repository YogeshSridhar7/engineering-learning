import { expect, test } from '@playwright/test';

type ContactRequest = {
  phone: string;
  name?: string;
  email?: string;
  message?: string;
};

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Set ${name} before enabling the employer API test.`);
  }
  return value;
}

test('creates a contact through the employer API', async ({ request }) => {
  test.skip(
    process.env.RUN_EMPLOYER_API_TEST !== 'true',
    'Set RUN_EMPLOYER_API_TEST=true to send one request to the configured API.',
  );

  const endpoint = new URL(requiredEnvironmentVariable('EMPLOYER_API_URL'));
  if (endpoint.protocol !== 'https:') {
    throw new Error('EMPLOYER_API_URL must use HTTPS.');
  }
  if (endpoint.username || endpoint.password) {
    throw new Error('Do not put credentials in EMPLOYER_API_URL.');
  }

  const contact: ContactRequest = {
    phone: requiredEnvironmentVariable('EMPLOYER_API_TEST_PHONE'),
  };
  const name = process.env.EMPLOYER_API_TEST_NAME?.trim();
  const email = process.env.EMPLOYER_API_TEST_EMAIL?.trim();
  const message = process.env.EMPLOYER_API_TEST_MESSAGE?.trim();

  if (name) contact.name = name;
  if (email) contact.email = email;
  if (message) contact.message = message;

  const response = await request.post(endpoint.toString(), {
    headers: {
      'X-Api-Key': requiredEnvironmentVariable('EMPLOYER_API_KEY'),
      'Content-Type': 'application/json',
    },
    data: contact,
    timeout: 15_000,
  });

  expect(response.ok(), 'employer API should accept the contact request').toBe(true);
});
