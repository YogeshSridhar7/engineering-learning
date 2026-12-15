import { expect, test as base } from '@playwright/test';
import { ConversationsPage } from './pages/conversations-page';
import { RoutinePage } from './pages/routine-page';
import { TestCallPage } from './pages/test-call-page';

type PageObjectFixtures = {
  conversationsPage: ConversationsPage;
  routinePage: RoutinePage;
  testCallPage: TestCallPage;
};

export const test = base.extend<PageObjectFixtures>({
  conversationsPage: async ({ page }, use) => {
    await use(new ConversationsPage(page));
  },
  routinePage: async ({ page }, use) => {
    await use(new RoutinePage(page));
  },
  testCallPage: async ({ page }, use) => {
    await use(new TestCallPage(page));
  },
});

export { expect };
