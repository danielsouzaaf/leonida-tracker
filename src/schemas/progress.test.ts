import { expect, it } from 'vitest'
import { userProgressSchema } from './progress.ts'

const timestamp = '2026-12-06T10:00:00.000Z'

function progressWith(collectibleId: string) {
  return {
    schemaVersion: 1,
    datasetVersion: 'demo-1',
    collected: { 'old-item': { collectibleId, collectedAt: timestamp } },
    updatedAt: timestamp,
  }
}

it('preserves progress for IDs absent from the current dataset', () => {
  const progress = progressWith('old-item')
  expect(userProgressSchema.parse(progress)).toEqual(progress)
})

it('rejects entries whose key and collectible ID disagree', () => {
  expect(
    userProgressSchema.safeParse(progressWith('different-item')).success,
  ).toBe(false)
})
