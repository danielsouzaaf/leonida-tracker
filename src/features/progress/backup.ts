import { userProgressSchema } from '../../schemas/progress'
import type { Collected, UserProgress } from '../../schemas/progress'

export function parseProgress(data: unknown): UserProgress {
  if (typeof data === 'object' && data !== null && 'schemaVersion' in data) {
    if (data.schemaVersion === 0) {
      return userProgressSchema.parse({ ...data, schemaVersion: 1 })
    }
    if (data.schemaVersion !== 1) {
      throw new Error('A versão deste backup não é compatível.')
    }
  }
  return userProgressSchema.parse(data)
}

export function getBackupSummary(
  progress: Pick<UserProgress, 'datasetVersion' | 'collected'>,
  knownIds: ReadonlySet<string>,
) {
  const ids = Object.keys(progress.collected)
  const unknownIds = ids.filter((id) => !knownIds.has(id))
  return {
    datasetVersion: progress.datasetVersion,
    knownCount: ids.length - unknownIds.length,
    unknownIds,
  }
}

export function mergeCollected(
  existing: Collected,
  incoming: Collected,
): Collected {
  const additions = Object.entries(incoming).filter(
    ([id, entry]) =>
      !Object.hasOwn(existing, id) ||
      Date.parse(entry.collectedAt) < Date.parse(existing[id].collectedAt),
  )
  return { ...existing, ...Object.fromEntries(additions) }
}
