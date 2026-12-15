import { expect, test } from './fixtures';
import { getAgentUrl } from '../utils/agent-url';

test('make a test call', async ({ page, testCallPage }) => {
  await page.goto(getAgentUrl());

  await expect(testCallPage.testCallButton).toBeVisible({ timeout: 60_000 });
  await testCallPage.startTestCall();
});
