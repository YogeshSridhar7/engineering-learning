import { test } from '@playwright/test';
import { getAgentUrl } from '../utils/agent-url';

test('update the knowledge base', async ({ page }) => {
  test.skip(true, 'Record this workflow with codegen, add assertions, then remove this skip.');
  await page.goto(getAgentUrl());
});
