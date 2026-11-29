import { expect, test } from '@playwright/test'

test('health endpoint reports service readiness', async ({ request }) => {
  const response = await request.get('/api/health')

  expect(response.status()).toBe(200)
  await expect(response).toBeOK()
  await expect(response.json()).resolves.toEqual({
    status: 'ready',
    service: 'voice-agent-demo',
  })
})
