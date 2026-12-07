import { expect, it } from 'vitest'
import { getBackupSummary, mergeCollected, parseProgress } from './backup'

const old = '2026-12-01T12:00:00Z'
const recent = '2026-12-06T12:00:00Z'
const backup = {
  schemaVersion: 1,
  datasetVersion: 'other',
  collected: { alpha: { collectibleId: 'alpha', collectedAt: old } },
  updatedAt: recent,
}

it('retains IDs and timestamps when migrating a v0 backup', () => {
  expect(parseProgress({ ...backup, schemaVersion: 0 })).toEqual(backup)
})

it('rejects unsupported versions, mismatched IDs and reserved keys', () => {
  expect(() => parseProgress({ ...backup, schemaVersion: 2 })).toThrow()
  expect(() =>
    parseProgress({ ...backup, collected: { beta: backup.collected.alpha } }),
  ).toThrow()
  expect(() =>
    parseProgress({
      ...backup,
      collected: {
        ['__proto__']: { collectibleId: '__proto__', collectedAt: old },
      },
    }),
  ).toThrow()
})

it('reports unknown IDs and the source dataset in the import preview', () => {
  expect(getBackupSummary(backup, new Set(['beta']))).toEqual({
    datasetVersion: 'other',
    knownCount: 0,
    unknownIds: ['alpha'],
  })
})

it('keeps the earliest collection time and unions both sets without mutating either', () => {
  const existing = {
    alpha: { collectibleId: 'alpha', collectedAt: recent },
    beta: { collectibleId: 'beta', collectedAt: old },
  }
  expect(mergeCollected(existing, backup.collected)).toEqual({
    alpha: backup.collected.alpha,
    beta: existing.beta,
  })
  expect(existing.alpha.collectedAt).toBe(recent)
})
