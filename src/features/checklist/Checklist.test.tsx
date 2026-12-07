// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { Checklist } from './Checklist'
import type { Dataset } from '../../schemas/dataset'
import { getChecklist } from './model'

afterEach(cleanup)

it('limits initial rows and searches the full synthetic catalog of 5,000 items', () => {
  const category = {
    id: 'test',
    name: 'Categoria de teste',
    color: '#ffffff',
    icon: 'circle',
    sortOrder: 0,
  }
  const dataset: Dataset = {
    metadata: {
      isDemo: true,
      label: 'Fixture sintética',
      datasetVersion: 'test',
    },
    map: {
      width: 1,
      height: 1,
      minZoom: 0,
      maxZoom: 1,
      coordinateSystem: 'demo-top-left',
    },
    categories: [category],
    collectibles: Array.from({ length: 5000 }, (_, index) => ({
      id: `synthetic-${index + 1}`,
      name: `Item sintético ${index + 1}`,
      categoryId: category.id,
      coordinates: { x: 0, y: 0 },
    })),
  }
  const filters = { categoryIds: null, hideCollected: false, query: '' }
  const onLocate = vi.fn()
  const { rerender } = render(
    <Checklist
      groups={getChecklist(dataset, filters, {})}
      collected={{}}
      onLocate={onLocate}
      onToggle={vi.fn()}
    />,
  )
  expect(screen.getAllByRole('checkbox')).toHaveLength(50)
  fireEvent.click(screen.getByRole('button', { name: /Mostrar mais/ }))
  expect(screen.getAllByRole('checkbox')).toHaveLength(100)

  rerender(
    <Checklist
      groups={getChecklist(
        dataset,
        { ...filters, query: 'synthetic-4999' },
        {},
      )}
      collected={{}}
      onLocate={onLocate}
      onToggle={vi.fn()}
    />,
  )
  expect(screen.getAllByRole('checkbox')).toHaveLength(1)
  fireEvent.click(
    screen.getByRole('button', { name: /Localizar Item sintético 4999/ }),
  )
  expect(onLocate).toHaveBeenCalledWith('synthetic-4999')
})
