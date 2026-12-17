import { expect, type Locator, type Page } from '@playwright/test';

export class RoutinePage {
  constructor(private readonly page: Page) {}

  get newRoutineButton(): Locator {
    return this.page.getByRole('button', { name: 'New Routine', exact: true });
  }

  get routineTitle(): Locator {
    return this.page.getByRole('heading').filter({ hasText: /^E2E routine / });
  }

  get startNode(): Locator {
    return this.page.getByRole('group', { name: /^Start step:/ });
  }

  get agentNode(): Locator {
    return this.page.getByRole('group', { name: /^Agent step:/ });
  }

  get endNode(): Locator {
    return this.page.getByRole('group', { name: /^End step:/ });
  }

  async openBuilder(agentUrl: string): Promise<void> {
    await this.page.goto(agentUrl);
    await this.page.getByRole('link', { name: 'Routines', exact: true }).click();
    await this.newRoutineButton.click();
  }

  async nameRoutine(name: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Edit the name' }).click();
    const nameInput = this.page.getByRole('textbox').last();
    await nameInput.fill(name);
    await nameInput.press('Enter');
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }

  async configureStart(goal: string, sourceName: RegExp): Promise<void> {
    await this.page.getByTestId('rf__node-start').click();
    await this.page.getByRole('button', { name: /Goal .*Optional/ }).click();
    await this.page.getByRole('textbox', { name: 'Goal' }).fill(goal);
    await this.page.getByRole('button', { name: /Starts from/ }).click();
    const source = this.page.getByRole('checkbox', { name: sourceName });
    await source.check();
    await expect(source).toBeChecked();
    await this.page.getByRole('button', { name: /Starts from/ }).click();
  }

  async assertStartConfigured(goal: string, sourceName: string): Promise<void> {
    await expect(this.startNode).toBeVisible();
    await expect(this.startNode).toContainText(goal);
    await expect(this.startNode).toContainText(sourceName);
  }

  async addVoiceAgent(agentName: string): Promise<void> {
    await this.page.getByRole('button', { name: /Agent You decide One touch/ }).click();
    await this.page.getByRole('button', { name: 'How Call', exact: true }).click();
    await this.page.getByRole('button', { name: /Agent Pick an agent/ }).click();
    await this.page.getByRole('combobox', { name: 'Agent' }).click();
    const agentOption = this.page.getByRole('option', { name: agentName, exact: true });
    await expect(agentOption).toBeVisible({ timeout: 30_000 });
    await expect(agentOption).toHaveCount(1);
    await agentOption.click();
    await expect(this.agentNode).toContainText(agentName);
  }

  async assertVoiceAgent(agentName: string): Promise<void> {
    await expect(this.agentNode).toBeVisible();
    await expect(this.agentNode).toContainText(agentName);
  }

  async addEndStep(outcome: string): Promise<void> {
    await this.page.getByRole('button', { name: 'End', exact: true }).click();
    await expect(this.endNode).toBeVisible();
    const outcomeInput = this.page.getByRole('textbox', { name: 'What this ending means' });
    await outcomeInput.fill(outcome);
    await outcomeInput.press('Enter');
  }

  async assertEndStep(outcome: string): Promise<void> {
    await expect(this.endNode).toBeVisible();
    await expect(this.endNode).toContainText(outcome);
  }

  async connectStartToAgent(agentName: string): Promise<void> {
    await this.page.getByRole('button', { name: 'Fit View' }).click();
    const startButton = this.startNode.getByRole('button', { name: /^Start$/ });
    await startButton.scrollIntoViewIfNeeded();
    await startButton.click();
    await this.selectNextStep(
      'Start step settings',
      `Agent · Voice · ${agentName}`,
    );
  }

  async connectAgentToEnd(): Promise<void> {
    await this.agentNode.getByRole('button', { name: /^Agent/ }).click();
    const settingsPanel = this.page.getByRole('complementary', {
      name: 'Agent step settings',
    });
    await this.expandRouting(settingsPanel);
    await this.selectAgentOutcome(settingsPanel, 'Picked up goes to');
    await this.selectAgentOutcome(settingsPanel, 'Not picked up goes to');
  }

  private async selectNextStep(settingsName: string, optionName: string): Promise<void> {
    const settingsPanel = this.page.getByRole('complementary', { name: settingsName });
    await this.expandRouting(settingsPanel);

    const nextStep = settingsPanel.getByRole('combobox', { name: 'Next goes to' });
    await expect(nextStep).toBeVisible();
    await nextStep.scrollIntoViewIfNeeded();
    await nextStep.click();
    const option = this.page.getByRole('option', { name: optionName, exact: true });
    await expect(option).toBeVisible();
    await expect(option).toHaveCount(1);
    await option.click();
    await expect(nextStep).toContainText(optionName);
  }

  private async expandRouting(settingsPanel: Locator): Promise<void> {
    const routingDisclosure = settingsPanel.getByRole('button', {
      name: /Where it goes next/,
    });
    await expect(routingDisclosure).toBeVisible();
    if (await routingDisclosure.getAttribute('aria-expanded') !== 'true') {
      await routingDisclosure.click();
    }
  }

  private async selectAgentOutcome(settingsPanel: Locator, controlName: string): Promise<void> {
    const nextStep = settingsPanel.getByRole('combobox', { name: controlName, exact: true });
    await expect(nextStep).toBeVisible();
    await nextStep.click();
    const endOption = this.page.getByRole('option', { name: /^End(?:\s|·|$)/ });
    await expect(endOption).toBeVisible();
    await expect(endOption).toHaveCount(1);
    await endOption.click();
    await expect(nextStep).toContainText('End');
  }

  async assertConnectedFlowIsSaved(goal: string, agentName: string, outcome: string): Promise<void> {
    await expect(this.startNode).toContainText(goal);
    await expect(this.agentNode).toContainText(agentName);
    await expect(this.endNode).toContainText(outcome);
    await expect(this.page.getByRole('group', { name: /^Edge from / })).toHaveCount(3);
    await expect(this.page.getByRole('status')).toContainText('Saved');
    await expect(this.page.getByRole('button', { name: 'Publish', exact: true })).toBeEnabled();
  }

  async assertUnpublishedDraft(name: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
    await expect(this.page.getByRole('status')).toContainText('Saved');
    await expect(this.page.getByRole('button', { name: 'Publish', exact: true })).toBeEnabled();
  }

  async deleteDraftIfSupported(): Promise<boolean> {
    if (!(await this.routineTitle.isVisible())) return false;

    const moreActions = this.page.getByRole('button', {
      name: 'More actions for this routine',
    });
    if (await moreActions.count() === 0) return false;

    await moreActions.click();
    const deleteAction = this.page.getByRole('menuitem', { name: /delete/i })
      .or(this.page.getByRole('button', { name: /delete/i }));
    if (await deleteAction.count() === 0) {
      await this.page.keyboard.press('Escape');
      return false;
    }

    await deleteAction.first().click();
    const confirmation = this.page.getByRole('dialog').or(this.page.getByRole('alertdialog'));
    if (await confirmation.isVisible()) {
      await confirmation.getByRole('button', { name: /delete/i }).click();
    }

    await expect(this.routineTitle).toBeHidden();
    return true;
  }
}
