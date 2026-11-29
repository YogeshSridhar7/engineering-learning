import { expect, test } from '@playwright/test';
import { ConversationsPage } from './pages/conversations-page';
import { getAgentUrl } from '../utils/agent-url';

test('check conversations', async ({ page }) => {
  test.skip(true, 'Record this workflow with codegen, add assertions, then remove this skip.');
  await page.goto(getAgentUrl());

  const conversationsPage = new ConversationsPage(page);
  await conversationsPage.openFromProfile();
  await expect(conversationsPage.conversationsLink).toBeVisible();
  await conversationsPage.openConversations();
});
