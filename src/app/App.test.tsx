// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'

vi.mock('../features/map/CollectibleMap', () => ({
  CollectibleMap: () => null,
}))

afterEach(cleanup)

it('identifies the project and labels the demonstration dataset', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Leonida Tracker' })).toBeTruthy()
  expect(screen.getByText('Dados sintéticos de demonstração')).toBeTruthy()
})
