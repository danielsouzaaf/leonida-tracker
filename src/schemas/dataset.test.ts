import { describe, expect, it } from 'vitest'
import demo from '../../tests/fixtures/demo-dataset.json'
import { datasetSchema } from './dataset.ts'

describe('datasetSchema', () => {
  it('accepts the labeled demonstration dataset', () => {
    expect(datasetSchema.parse(demo).metadata.isDemo).toBe(true)
  })

  it.each([
    { description: 'a missing category', patch: { categoryId: 'missing' } },
    { description: 'duplicate IDs', patch: { id: demo.collectibles[1].id } },
    {
      description: 'an out-of-bounds point',
      patch: { coordinates: { x: 101, y: 20 } },
    },
    {
      description: 'a non-finite point',
      patch: { coordinates: { x: 20, y: Infinity } },
    },
  ])('rejects $description', ({ patch }) => {
    const dataset = structuredClone(demo)
    Object.assign(dataset.collectibles[0], patch)
    expect(datasetSchema.safeParse(dataset).success).toBe(false)
  })

  it('rejects duplicate category IDs', () => {
    const dataset = structuredClone(demo)
    dataset.categories.push(dataset.categories[0])
    expect(datasetSchema.safeParse(dataset).success).toBe(false)
  })

  it('rejects inverted zoom limits', () => {
    const dataset = structuredClone(demo)
    dataset.map.minZoom = dataset.map.maxZoom + 1
    expect(datasetSchema.safeParse(dataset).success).toBe(false)
  })
})
