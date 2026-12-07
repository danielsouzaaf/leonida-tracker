import { expect, it } from 'vitest'
import fixture from '../../../tests/fixtures/demo-dataset.json'
import { datasetSchema } from '../../schemas/dataset'
import { getProgress } from '../progress/model'
import { getChecklist } from './model'

const demo = datasetSchema.parse(fixture)
const filters = { query: '', categoryIds: null, hideCollected: false }
const collected = {
  'demo-item-1': {
    collectibleId: 'demo-item-1',
    collectedAt: '2026-12-06T12:00:00Z',
  },
  old: { collectibleId: 'old', collectedAt: '2026-12-06T12:00:00Z' },
}

it.each(['item de demonstracao 2', 'area de teste b', 'DEMO-ITEM-2'])(
  'matches name, region or ID without case or accent sensitivity (%s)',
  (query) => {
    const groups = getChecklist(demo, { ...filters, query }, collected)
    expect(groups.flatMap(({ items }) => items.map(({ id }) => id))).toEqual([
      'demo-item-2',
    ])
  },
)

it('combines category and collection filters without changing totals', () => {
  const groups = getChecklist(
    demo,
    {
      ...filters,
      categoryIds: ['demo-category-1'],
      hideCollected: true,
    },
    collected,
  )
  expect(groups).toEqual([])
  expect(getProgress(demo, collected)).toMatchObject({
    total: 2,
    collected: 1,
    categories: [
      { total: 1, collected: 1 },
      { total: 1, collected: 0 },
    ],
  })
})

it('shows no groups if all categories are deselected', () => {
  expect(
    getChecklist(demo, { ...filters, categoryIds: [] }, collected),
  ).toEqual([])
})
