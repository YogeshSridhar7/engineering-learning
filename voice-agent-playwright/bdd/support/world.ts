import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  setDefaultTimeout,
  setWorldConstructor,
  World,
} from '@cucumber/cucumber';
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { CreateAgentPage } from '../../e2e/pages/create-agent-page';

setDefaultTimeout(400_000);

let browser: Browser | undefined;

export class AgentWorld extends World {
  context: BrowserContext | undefined;
  page: Page | undefined;
  createAgentPage: CreateAgentPage | undefined;

  requireCreateAgentPage(): CreateAgentPage {
    if (!this.createAgentPage) {
      throw new Error('The browser scenario has not been initialized.');
    }
    return this.createAgentPage;
  }
}

setWorldConstructor(AgentWorld);

BeforeAll(async () => {
  browser = await chromium.launch({ headless: true });
});

Before(async function (this: AgentWorld) {
  if (!browser) {
    throw new Error('Playwright browser did not start.');
  }

  const storageState = resolve('playwright/.auth/user.json');
  if (!existsSync(storageState)) {
    throw new Error(
      'Saved browser authentication was not found. Follow the authentication setup in README.md.',
    );
  }

  this.context = await browser.newContext({ storageState });
  this.page = await this.context.newPage();
  this.createAgentPage = new CreateAgentPage(this.page);
});

After(async function (this: AgentWorld) {
  await this.context?.close();
  this.context = undefined;
  this.page = undefined;
  this.createAgentPage = undefined;
});

AfterAll(async () => {
  await browser?.close();
  browser = undefined;
});
