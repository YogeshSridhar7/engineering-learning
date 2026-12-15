import { expect, type Locator, type Page } from '@playwright/test';

export type AgentScenario = {
  id: string;
  goal: string;
  channel: string;
  voice: string;
  voiceSpeedClicks: number;
  knowledgeSources: string[];
  tools: string[];
};

export class CreateAgentPage {
  constructor(private readonly page: Page) {}

  get createAgentButton(): Locator {
    return this.page.getByRole('button', { name: 'Create agent' });
  }

  get readyDialog(): Locator {
    return this.page.getByRole('dialog');
  }

  get openAgentButton(): Locator {
    return this.readyDialog.getByRole('button', { name: 'Open Agent', exact: true });
  }

  async open(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async createAgent(scenario: AgentScenario): Promise<void> {
    await this.createAgentButton.click();
    await this.page.getByRole('button', { name: 'Build from scratch Tell us' }).click();
    await this.page.getByRole('textbox', { name: 'The goal, and how the' }).fill(scenario.goal);
    await this.page.getByRole('radio', { name: scenario.channel }).click();

    for (let click = 0; click < scenario.voiceSpeedClicks; click += 1) {
      await this.page.getByRole('button', { name: 'Speak faster' }).click();
    }

    await this.page.getByRole('radio', { name: scenario.voice }).click();
    await this.page.getByRole('button', { name: 'Next' }).click();

    await this.page.getByRole('tab', { name: 'Knowledge' }).click();
    for (const source of scenario.knowledgeSources) {
      await this.page.getByRole('button', { name: source }).click();
    }

    await this.page.getByRole('tab', { name: 'Tools' }).click();
    for (const tool of scenario.tools) {
      await this.page.getByRole('button', { name: tool }).click();
    }

    await this.page.getByRole('button', { name: 'Create Agent' }).click();
  }

  async openCreatedAgent(): Promise<string> {
    await expect(this.readyDialog).toBeVisible();
    await expect(this.readyDialog).toContainText(/is ready/i, { timeout: 180_000 });
    await this.openAgentButton.click();
    await expect(this.readyDialog).toBeHidden();

    const agentHeading = this.page.getByRole('heading', { name: /^Agent\s+.+$/i });
    await expect(agentHeading).toBeVisible({ timeout: 30_000 });
    const headingText = (await agentHeading.innerText()).trim();
    const agentName = headingText.match(/^Agent\s+(.+)$/i)?.[1]?.trim();
    if (!agentName) {
      throw new Error(`Could not extract the created agent name from heading "${headingText}".`);
    }

    return agentName;
  }

  async closeReadyDialog(): Promise<void> {
    await this.readyDialog.getByRole('button', { name: 'Close', exact: true }).click();
  }
}
