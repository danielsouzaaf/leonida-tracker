// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'

vi.mock('../features/map/CollectibleMap', () => ({
  CollectibleMap: () => <div aria-label="Prévia de teste do mapa" />,
}))

afterEach(cleanup)

it('identifies the project and labels the community dataset', async () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Leonida Tracker' })).toBeTruthy()
  expect(screen.getByText(/Mapa comunitário/)).toBeTruthy()
  await screen.findByLabelText('Prévia de teste do mapa')
})
