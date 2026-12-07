import { expect, it } from 'vitest'
import { importOpenGta6Map } from './open-gta6-map'

const revision = 'a'.repeat(40)
const categories = {
  kinds: [
    {
      key: 'fixture',
      name: 'Categoria sintética',
      colour: '#a78bfa',
      group: 'Collectibles',
      pinnable: true,
    },
    {
      key: 'services',
      name: 'Serviços sintéticos',
      colour: '#333333',
      group: 'Places',
      pinnable: false,
    },
  ],
}
const point = {
  id: 'synthetic-01',
  kind: 'fixture',
  name: 'Ponto sintético',
  x: 20.25,
  y: 34.5,
  area: 'Área sintética',
  screenshot: 'assets/unlicensed.webp',
}
const service = { ...point, id: 'synthetic-service', kind: 'services' }
const input = {
  revision,
  categories,
  locations: [point, service],
  removed: [],
  categoryKeys: ['fixture'],
}

it('preserves source IDs, orientation and precision and labels the output as a candidate', () => {
  const { dataset } = importOpenGta6Map(input)
  expect(dataset.metadata).toMatchObject({
    reviewStatus: 'candidate',
    source: { revision, license: 'CC BY 4.0' },
  })
  expect(dataset.collectibles).toEqual([
    {
      id: 'open-gta6-map:synthetic-01',
      categoryId: 'open-gta6-map:fixture',
      sourceId: 'synthetic-01',
      sourceUrl: expect.stringContaining('synthetic-01'),
      name: point.name,
      region: point.area,
      coordinates: { x: 20.25, y: 34.5 },
    },
  ])
  expect(dataset.map).toMatchObject({ width: 1024, height: 1024 })
})

it('preserves IDs across revisions, location corrections and different input ordering', () => {
  const before = importOpenGta6Map(input).dataset
  const after = importOpenGta6Map({
    ...input,
    revision: 'b'.repeat(40),
    locations: [service, { ...point, name: 'Nome corrigido', x: 21 }],
  }).dataset
  expect(after.collectibles[0].id).toBe(before.collectibles[0].id)
  expect(after.metadata.datasetVersion).not.toBe(before.metadata.datasetVersion)
})

it('rejects invalid coordinates, unknown categories and removed source IDs', () => {
  expect(() =>
    importOpenGta6Map({ ...input, locations: [{ ...point, y: 1025 }] }),
  ).toThrow()
  expect(() =>
    importOpenGta6Map({ ...input, locations: [{ ...point, kind: 'missing' }] }),
  ).toThrow()
  expect(() =>
    importOpenGta6Map({ ...input, removed: [{ id: point.id }] }),
  ).toThrow()
})

it('requires a full revision and an explicit selection of collectible categories containing rows', () => {
  expect(() => importOpenGta6Map({ ...input, revision: 'main' })).toThrow()
  expect(() =>
    importOpenGta6Map({ ...input, categoryKeys: ['services'] }),
  ).toThrow()
  expect(() => importOpenGta6Map({ ...input, locations: [service] })).toThrow()
})

it('rejects duplicate IDs and reports potential duplicate locations without dropping either', () => {
  expect(() =>
    importOpenGta6Map({ ...input, locations: [point, { ...point, x: 45 }] }),
  ).toThrow()
  const { dataset, duplicates } = importOpenGta6Map({
    ...input,
    locations: [
      point,
      { ...point, id: 'synthetic-02', x: point.x + 0.5 },
      { ...point, id: 'synthetic-03', name: 'Outro item sintético' },
    ],
  })
  expect(duplicates).toEqual([
    ['open-gta6-map:synthetic-01', 'open-gta6-map:synthetic-02'],
    ['open-gta6-map:synthetic-01', 'open-gta6-map:synthetic-03'],
  ])
  expect(dataset.collectibles).toHaveLength(3)
})

it('keeps nearby and coincident meteorites with distinct IDs without a proximity alert', () => {
  const meteorite = { ...point, kind: 'meteorite' }
  const importInput = {
    ...input,
    categories: { kinds: [{ ...categories.kinds[0], key: 'meteorite' }] },
    categoryKeys: ['meteorite'],
    locations: [
      meteorite,
      { ...meteorite, id: 'synthetic-02', x: meteorite.x + 1 / 32 },
      { ...meteorite, id: 'synthetic-03' },
    ],
  }

  const { dataset, duplicates } = importOpenGta6Map(importInput)
  expect(duplicates).toEqual([])
  expect(dataset.collectibles.map(({ sourceId }) => sourceId)).toEqual([
    'synthetic-01',
    'synthetic-02',
    'synthetic-03',
  ])
  expect(() =>
    importOpenGta6Map({ ...importInput, locations: [meteorite, meteorite] }),
  ).toThrow('ID de local duplicado')
})

it('imports all populated collectible categories while excluding generic places', () => {
  const extra = { ...categories.kinds[0], key: 'extra' }
  const empty = { ...categories.kinds[0], key: 'empty' }
  const second = { ...point, id: 'synthetic-02', kind: 'extra' }
  const { dataset } = importOpenGta6Map({
    ...input,
    categories: { kinds: [...categories.kinds, extra, empty] },
    locations: [point, service, second],
    categoryKeys: 'all',
  })
  expect(dataset.categories.map(({ id }) => id)).toEqual([
    'open-gta6-map:fixture',
    'open-gta6-map:extra',
  ])
  expect(dataset.collectibles.map(({ sourceId }) => sourceId)).toEqual([
    'synthetic-01',
    'synthetic-02',
  ])
})

it('includes all catalog groups, empty categories and reference places, preserving explicit aliases', () => {
  const op = { ...point, kind: 'gang', id: 'gang-synthetic-01' }
  const { dataset } = importOpenGta6Map({
    ...input,
    categoryKeys: 'catalog',
    categories: {
      kinds: [
        ...categories.kinds,
        { ...categories.kinds[0], key: 'gang', group: 'Crime' },
        { ...categories.kinds[0], key: 'empty' },
      ],
    },
    locations: [point, op],
    places: [
      service,
      {
        ...service,
        id: 'synthetic-alias',
        same_as: op.id,
        name: 'Apelido sintético',
      },
    ],
  })
  expect(dataset.categories).toEqual([
    expect.objectContaining({
      id: 'open-gta6-map:fixture',
      group: 'Collectibles',
      trackable: true,
    }),
    expect.objectContaining({
      id: 'open-gta6-map:services',
      group: 'Places',
      trackable: false,
    }),
    expect.objectContaining({
      id: 'open-gta6-map:gang',
      group: 'Crime',
      name: 'Operações ilegais',
    }),
    expect.objectContaining({ id: 'open-gta6-map:empty' }),
  ])
  expect(dataset.collectibles).toHaveLength(3)
  expect(
    dataset.collectibles.find(({ sourceId }) => sourceId === op.id)?.aliases,
  ).toEqual([{ id: 'synthetic-alias', name: 'Apelido sintético' }])
})
