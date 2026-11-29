import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test.describe('source API', () => {
  let cleanupSourceId: string | undefined

  test.afterEach(async ({ request }) => {
    if (!cleanupSourceId) return

    const sourceId = cleanupSourceId
    cleanupSourceId = undefined
    const cleanupResponse = await request.delete(`/api/sources/${sourceId}`)
    if (!cleanupResponse.ok() && cleanupResponse.status() !== 404) {
      throw new Error(
        `Could not clean up API test source ${sourceId}: HTTP ${cleanupResponse.status()}`,
      )
    }
  })

  test('creates, lists, and deletes a source over HTTP', async ({ request }) => {
    const sourceId = `api-test-${randomUUID()}`
    cleanupSourceId = sourceId
    const createResponse = await request.post('/api/sources', {
      data: {
        id: sourceId,
        title: 'API test source',
        author: 'Synthetic test data',
        url: `https://example.com/${sourceId}`,
        license: 'Owned synthetic test content',
        retrievedAt: '2026-11-29',
        notes: 'Created by the Playwright API test.',
        text: 'A clear question and active listening help people understand one another.',
      },
    })

    expect(createResponse.status()).toBe(201)
    const created = await createResponse.json()
    expect(created.source).toMatchObject({
      id: sourceId,
      title: 'API test source',
      author: 'Synthetic test data',
    })
    expect(created.chunks).toBeGreaterThan(0)

    const listResponse = await request.get('/api/sources')
    expect(listResponse.status()).toBe(200)
    const listed = await listResponse.json()
    expect(listed.sources).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: sourceId,
          title: 'API test source',
        }),
      ]),
    )

    const deleteResponse = await request.delete(`/api/sources/${sourceId}`)
    expect(deleteResponse.status()).toBe(200)
    expect(await deleteResponse.json()).toMatchObject({
      sourceId,
      removedChunks: expect.any(Number),
    })
    cleanupSourceId = undefined

    const listAfterDeleteResponse = await request.get('/api/sources')
    expect(listAfterDeleteResponse.status()).toBe(200)
    const sourcesAfterDelete = await listAfterDeleteResponse.json()
    expect(sourcesAfterDelete.sources).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: sourceId })]),
    )
  })

  test('rejects incomplete create requests', async ({ request }) => {
    const response = await request.post('/api/sources', {
      data: { id: `api-test-${randomUUID()}` },
    })

    expect(response.status()).toBe(400)
    await expect(response.json()).resolves.toEqual({
      error: 'id, title, author, url, license, retrievedAt, and text are required',
    })
  })
})
