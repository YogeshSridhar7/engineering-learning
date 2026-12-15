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
import { CreateAgentPage } from '../../e2e/pages/create-agent-page';
import { RoutinePage } from '../../e2e/pages/routine-page';
import { authStatePath } from '../../utils/auth-state';

setDefaultTimeout(400_000);

let browser: Browser | undefined;

export class BrowserWorld extends World {
  context: BrowserContext | undefined;
  page: Page | undefined;
  createAgentPage: CreateAgentPage | undefined;
  routinePage: RoutinePage | undefined;
  routineName: string | undefined;

  requireCreateAgentPage(): CreateAgentPage {
    if (!this.createAgentPage) {
      throw new Error('The browser scenario has not been initialized.');
    }
    return this.createAgentPage;
  }

  requireRoutinePage(): RoutinePage {
    if (!this.routinePage) {
      throw new Error('The browser scenario has not been initialized.');
    }
    return this.routinePage;
  }
}

setWorldConstructor(BrowserWorld);

BeforeAll(async () => {
  const slowMo = Number(process.env.PLAYWRIGHT_SLOW_MO_MS ?? 0);
  if (!Number.isInteger(slowMo) || slowMo < 0) {
    throw new Error('PLAYWRIGHT_SLOW_MO_MS must be a non-negative integer.');
  }

  browser = await chromium.launch({
    headless: process.env.HEADED !== 'true',
    slowMo,
  });
});

Before(async function (this: BrowserWorld) {
  if (!browser) {
    throw new Error('Playwright browser did not start.');
  }

  if (!existsSync(authStatePath)) {
    throw new Error(
      'Saved browser authentication was not found. Follow the authentication setup in README.md.',
    );
  }

  this.context = await browser.newContext({ storageState: authStatePath });
  this.page = await this.context.newPage();
  this.createAgentPage = new CreateAgentPage(this.page);
  this.routinePage = new RoutinePage(this.page);
});

After(async function (this: BrowserWorld) {
  if (this.routineName && this.routinePage) {
    const deleted = await this.routinePage.deleteDraftIfSupported();
    if (!deleted) {
      console.warn(`Routine draft "${this.routineName}" remains in the sandbox; cleanup was unavailable.`);
    }
  }

  await this.context?.close();
  this.context = undefined;
  this.page = undefined;
  this.createAgentPage = undefined;
  this.routinePage = undefined;
  this.routineName = undefined;
});

AfterAll(async () => {
  await browser?.close();
  browser = undefined;
});
