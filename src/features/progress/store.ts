import { createStore } from 'zustand/vanilla'
import type { z } from 'zod'
import { userProgressSchema } from '../../schemas/progress'

export const progressKey = 'leonida-tracker:progress:v1'

type UserProgress = z.infer<typeof userProgressSchema>
export type Collected = UserProgress['collected']
type Entry = Collected[string]
type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>
type StorageProblem = 'invalid' | 'unavailable'

type Change = { id: string; before?: Entry; after?: Entry }
type ProgressStore = {
  progress: UserProgress
  storageProblem: StorageProblem | null
  lastChange: Change | null
  isCollected: (id: string) => boolean
  markCollected: (id: string) => void
  markUncollected: (id: string) => void
  toggleCollected: (id: string) => void
  undoLastAction: () => void
}

function readProgress(storage: StorageAccess, fallback: UserProgress) {
  let raw
  try {
    raw = storage().getItem(progressKey)
  } catch {
    return { progress: fallback, storageProblem: 'unavailable' as const }
  }
  if (raw === null) return { progress: fallback, storageProblem: null }

  try {
    return {
      progress: userProgressSchema.parse(JSON.parse(raw)),
      storageProblem: null,
    }
  } catch {
    return { progress: fallback, storageProblem: 'invalid' as const }
  }
}

export function createProgressStore(
  datasetVersion: string,
  storage: StorageAccess,
  now = () => new Date().toISOString(),
) {
  const empty: UserProgress = {
    schemaVersion: 1,
    datasetVersion,
    collected: {},
    updatedAt: now(),
  }

  return createStore<ProgressStore>()((set, get) => {
    function current() {
      const state = get()
      return state.storageProblem
        ? state
        : readProgress(storage, state.progress)
    }

    function apply(
      base: ReturnType<typeof current>,
      id: string,
      entry: Entry | undefined,
      lastChange: Change | null,
    ) {
      const collected = entry
        ? { ...base.progress.collected, [id]: entry }
        : { ...base.progress.collected }
      if (!entry) delete collected[id]

      const progress = {
        ...base.progress,
        datasetVersion,
        collected,
        updatedAt: now(),
      }
      let { storageProblem } = base
      if (!storageProblem) {
        try {
          storage().setItem(progressKey, JSON.stringify(progress))
        } catch {
          storageProblem = 'unavailable'
        }
      }
      set({ progress, storageProblem, lastChange })
    }

    function mark(id: string, collected?: boolean) {
      const base = current()
      const before = Object.hasOwn(base.progress.collected, id)
        ? base.progress.collected[id]
        : undefined
      const shouldCollect = collected ?? !before
      if (shouldCollect === Boolean(before)) return
      const after = shouldCollect
        ? { collectibleId: id, collectedAt: now() }
        : undefined
      apply(base, id, after, { id, before, after })
    }

    return {
      ...readProgress(storage, empty),
      lastChange: null,
      isCollected: (id) => Object.hasOwn(get().progress.collected, id),
      markCollected: (id) => mark(id, true),
      markUncollected: (id) => mark(id, false),
      toggleCollected: (id) => mark(id),
      undoLastAction: () => {
        const change = get().lastChange
        if (!change) return

        const base = current()
        const after = Object.hasOwn(base.progress.collected, change.id)
          ? base.progress.collected[change.id]
          : undefined
        if (after?.collectedAt !== change.after?.collectedAt) {
          set({
            progress: base.progress,
            storageProblem: base.storageProblem,
            lastChange: null,
          })
          return
        }
        apply(base, change.id, change.before, null)
      },
    }
  })
}
