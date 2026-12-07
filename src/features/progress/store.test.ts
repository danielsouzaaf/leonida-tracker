import { expect, it } from 'vitest'
import { createProgressStore, progressKey } from './store'

const now = () => '2026-12-06T12:00:00.000Z'

function setup() {
  const records = new Map<string, string>()
  const storage = {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => {
      records.set(key, value)
    },
  }
  const open = () => createProgressStore('demo-1', () => storage, now)
  return { records, open }
}

it('persists markings and removals across store creation', () => {
  const { open } = setup()
  open().getState().toggleCollected('demo-item-1')
  const restored = open()
  expect(restored.getState().isCollected('demo-item-1')).toBe(true)
  restored.getState().toggleCollected('demo-item-1')
  expect(open().getState().isCollected('demo-item-1')).toBe(false)
})

it('undoes a removal with the original timestamp, once', () => {
  const { open } = setup()
  const actions = open().getState()
  actions.markCollected('demo-item-1')
  actions.markUncollected('demo-item-1')
  actions.undoLastAction()
  actions.undoLastAction()
  expect(open().getState().progress.collected['demo-item-1'].collectedAt).toBe(
    now(),
  )
})

it('undoes a marking without dropping progress for another dataset', () => {
  const { open, records } = setup()
  records.set(
    progressKey,
    JSON.stringify({
      schemaVersion: 1,
      datasetVersion: 'older',
      updatedAt: now(),
      collected: { old: { collectibleId: 'old', collectedAt: now() } },
    }),
  )
  const actions = open().getState()
  actions.markCollected('demo-item-1')
  actions.undoLastAction()
  expect(Object.keys(open().getState().progress.collected)).toEqual(['old'])
})

it('preserves unreadable stored data and exposes a session-only warning', () => {
  const { records, open } = setup()
  records.set(progressKey, '{invalid')
  const store = open()
  store.getState().markCollected('demo-item-1')
  expect(store.getState().isCollected('demo-item-1')).toBe(true)
  expect(store.getState().storageProblem).toBe('invalid')
  expect(records.get(progressKey)).toBe('{invalid')
})

it('retains the marking in memory if writing fails', () => {
  const store = createProgressStore(
    'demo-1',
    () => ({
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }),
    now,
  )
  store.getState().markCollected('demo-item-1')
  expect(store.getState().storageProblem).toBe('unavailable')
  expect(store.getState().isCollected('demo-item-1')).toBe(true)
})

it('preserves changes from another store when marking or undoing an item', () => {
  const { open } = setup()
  const first = open().getState()
  const second = open().getState()
  first.markCollected('demo-item-1')
  second.markCollected('demo-item-2')
  expect(Object.keys(open().getState().progress.collected)).toEqual([
    'demo-item-1',
    'demo-item-2',
  ])
  first.undoLastAction()
  expect(Object.keys(open().getState().progress.collected)).toEqual([
    'demo-item-2',
  ])
})

it('exports progress for import in a fresh store and retains unknown items', () => {
  const source = setup().open()
  source.getState().markCollected('item-from-another-dataset')
  const target = setup()
  expect(
    target
      .open()
      .getState()
      .importProgress(JSON.parse(source.getState().exportProgress()), 'merge'),
  ).toBe('saved')
  expect(
    target.open().getState().isCollected('item-from-another-dataset'),
  ).toBe(true)
})

it('leaves progress and stored bytes untouched after invalid import', () => {
  const { open, records } = setup()
  const store = open()
  store.getState().markCollected('demo-item-1')
  const before = records.get(progressKey)
  expect(store.getState().importProgress({ schemaVersion: 2 }, 'replace')).toBe(
    'invalid',
  )
  expect(records.get(progressKey)).toBe(before)
  expect(store.getState().isCollected('demo-item-1')).toBe(true)
})

it('replaces and resets saved progress while clearing the previous undo', () => {
  const { open } = setup()
  const store = open()
  const backup = JSON.parse(store.getState().exportProgress())
  store.getState().markCollected('demo-item-1')
  expect(store.getState().importProgress(backup, 'replace')).toBe('saved')
  store.getState().undoLastAction()
  expect(open().getState().isCollected('demo-item-1')).toBe(false)
  store.getState().markCollected('demo-item-2')
  expect(store.getState().resetProgress()).toBe('saved')
  expect(open().getState().progress.collected).toEqual({})
})

it('requires replacement or reset to recover unreadable stored progress', () => {
  const { records, open } = setup()
  records.set(progressKey, '{invalid')
  const store = open()
  const backup = JSON.parse(store.getState().exportProgress())
  expect(store.getState().importProgress(backup, 'merge')).toBe('unreadable')
  expect(records.get(progressKey)).toBe('{invalid')
  expect(store.getState().importProgress(backup, 'replace')).toBe('saved')
  expect(open().getState().storageProblem).toBeNull()
})

it('keeps in-memory progress if a bulk write fails', () => {
  let raw: string | null = null
  let fail = false
  const store = createProgressStore(
    'demo-1',
    () => ({
      getItem: () => raw,
      setItem: (_key, value) => {
        if (fail) throw new Error('quota')
        raw = value
      },
    }),
    now,
  )
  store.getState().markCollected('alpha')
  fail = true
  expect(store.getState().resetProgress()).toBe('unavailable')
  expect(store.getState().isCollected('alpha')).toBe(true)
  expect(raw).toContain('alpha')
})
