export function getAgentUrl(): string {
  const agentUrl = process.env.AGENT_URL;
  if (!agentUrl) {
    throw new Error('Set AGENT_URL to the agent page URL before running this test.');
  }

  const target = new URL(agentUrl);
  if (target.protocol !== 'https:') {
    throw new Error('AGENT_URL must use HTTPS.');
  }

  return target.toString();
}
