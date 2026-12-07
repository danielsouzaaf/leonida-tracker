// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'

vi.mock('./data', async () => {
  const { default: fixture } =
    await import('../../tests/fixtures/demo-dataset.json')
  const { datasetSchema } = await import('../schemas/dataset')
  const { createProgressStore } = await import('../features/progress/store')
  return {
    dataset: datasetSchema.parse(fixture),
    progressStore: createProgressStore(
      fixture.metadata.datasetVersion,
      () => localStorage,
    ),
  }
})

vi.mock('../features/map/CollectibleMap', () => ({
  CollectibleMap: () => <div aria-label="Prévia de teste do mapa" />,
}))

afterEach(cleanup)

it('identifies the project and labels the demonstration dataset', async () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Leonida Tracker' })).toBeTruthy()
  expect(screen.getByText(/Dados sintéticos de demonstração/)).toBeTruthy()
  await screen.findByLabelText('Prévia de teste do mapa')
})
