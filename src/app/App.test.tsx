// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { App } from './App'

afterEach(cleanup)

it('identifies the project and labels the demonstration dataset', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Leonida Tracker' })).toBeTruthy()
  expect(screen.getByText('Dados sintéticos de demonstração')).toBeTruthy()
})
