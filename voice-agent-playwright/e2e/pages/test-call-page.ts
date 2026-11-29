import { type Locator, type Page } from '@playwright/test';

export class TestCallPage {
  constructor(private readonly page: Page) {}

  get testCallButton(): Locator {
    return this.page.getByRole('button', { name: 'Test call' });
  }

  async startTestCall(): Promise<void> {
    await this.testCallButton.click();
    await this.page.getByRole('dialog', { name: 'Test call' }).click();
    await this.page.getByRole('checkbox', { name: 'Save this call to' }).click();
    await this.page.getByRole('button', { name: 'Start talking' }).click();
    await this.page.getByRole('button', { name: 'Close' }).click();
  }
}
