import { expect, test } from '@playwright/test'

test('shows the demo screen without horizontal overflow on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Leonida Tracker' }),
  ).toBeVisible()
  await expect(page.getByText('Dados sintéticos de demonstração')).toBeVisible()
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)
})
