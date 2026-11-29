import { expect, test } from '@playwright/test';
import { TestCallPage } from './pages/test-call-page';
import { getAgentUrl } from '../utils/agent-url';

test('make a test call', async ({ page }) => {
  await page.goto(getAgentUrl());

  const testCallPage = new TestCallPage(page);
  await expect(testCallPage.testCallButton).toBeVisible({ timeout: 60_000 });
  await testCallPage.startTestCall();
});
