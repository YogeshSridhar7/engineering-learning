import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import agentData from '../../e2e/data/agents.json';
import type { AgentScenario } from '../../e2e/pages/create-agent-page';
import { getAgentUrl } from '../../utils/agent-url';
import type { BrowserWorld } from '../support/world';

const scenarios: AgentScenario[] = agentData.agents;

Given('I am signed in to the agent builder', async function (this: BrowserWorld) {
  const createAgentPage = this.requireCreateAgentPage();
  await createAgentPage.open(getAgentUrl());
  await expect(createAgentPage.createAgentButton).toBeVisible({ timeout: 60_000 });
});

When(
  'I create an agent using the {string} configuration',
  async function (this: BrowserWorld, scenarioId: string) {
    const scenario = scenarios.find(({ id }) => id === scenarioId);
    if (!scenario) {
      throw new Error(`No agent configuration found for scenario "${scenarioId}".`);
    }

    await this.requireCreateAgentPage().createAgent(scenario);
  },
);

Then('the builder confirms the agent is ready', async function (this: BrowserWorld) {
  const createAgentPage = this.requireCreateAgentPage();
  await expect(createAgentPage.readyDialog).toBeVisible();
  await expect(createAgentPage.readyDialog).toContainText(/is ready/i, {
    timeout: 180_000,
  });
  await expect(createAgentPage.openAgentButton).toBeVisible({ timeout: 180_000 });
});

Then('I can close the readiness confirmation', async function (this: BrowserWorld) {
  const createAgentPage = this.requireCreateAgentPage();
  await createAgentPage.closeReadyDialog();
  await expect(createAgentPage.readyDialog).toBeHidden();
});
