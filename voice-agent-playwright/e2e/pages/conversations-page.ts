import { type Locator, type Page } from '@playwright/test';

export class ConversationsPage {
  constructor(private readonly page: Page) {}

  get conversationsLink(): Locator {
    return this.page.getByRole('link', { name: 'Conversations' });
  }

  async openFromProfile(): Promise<void> {
    await this.page.getByRole('tabpanel', { name: 'Profile' }).dblclick();
  }

  async openConversations(): Promise<void> {
    await this.conversationsLink.click();
  }
}
