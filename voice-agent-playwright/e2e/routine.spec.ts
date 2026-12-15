import { expect, test } from './fixtures';
import { getAgentUrl } from '../utils/agent-url';

const existingAgentName = 'Tessa';
const appointmentGoal = 'Book appointment';
const appointmentSource = /Nhs-appointment-request--/i;
const appointmentSourceLabel = 'Nhs-appointment-request--';
const routineOutcome = 'Is a fit';

test(
  'creates an unpublished routine using the existing Tessa agent',
  async ({ page, routinePage }) => {
    test.setTimeout(400_000);

    const routineName = `E2E routine ${Date.now()}-${process.pid}`;

    try {
      // Agent provisioning is intentionally disabled; reuse the existing sandbox agent to avoid extra cloud cost.
      await test.step(`Create a routine using ${existingAgentName}`, async () => {
        await routinePage.openBuilder(getAgentUrl());
        await routinePage.nameRoutine(routineName);
        await routinePage.configureStart(appointmentGoal, appointmentSource);
        await routinePage.assertStartConfigured(appointmentGoal, appointmentSourceLabel);
        await routinePage.addVoiceAgent(existingAgentName);
        await routinePage.assertVoiceAgent(existingAgentName);
        await routinePage.addEndStep(routineOutcome);
        await routinePage.assertEndStep(routineOutcome);
        await routinePage.connectStartToAgent(existingAgentName);
        await routinePage.connectAgentToEnd();
        await routinePage.assertConnectedFlowIsSaved(
          appointmentGoal,
          existingAgentName,
          routineOutcome,
        );
        await routinePage.assertUnpublishedDraft(routineName);
      });
    } finally {
      if (!page.isClosed()) {
        const deleted = await routinePage.deleteDraftIfSupported();
        if (!deleted && (await routinePage.routineTitle.isVisible())) {
          console.warn(`Routine draft "${routineName}" remains in the sandbox; cleanup was unavailable.`);
        }
      }
    }
  },
);
