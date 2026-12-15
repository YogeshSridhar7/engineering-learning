import { expect, test } from './fixtures';
import { getAgentUrl } from '../utils/agent-url';

test('check conversations', async ({ page, conversationsPage }) => {
  test.skip(true, 'Record this workflow with codegen, add assertions, then remove this skip.');
  await page.goto(getAgentUrl());

  await conversationsPage.openFromProfile();
  await expect(conversationsPage.conversationsLink).toBeVisible();
  await conversationsPage.openConversations();
});
