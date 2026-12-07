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

test('marks, restores, filters, unmarks and undoes a checklist item', async ({
  page,
}) => {
  await page.goto('/')
  const item = page.getByRole('checkbox', {
    name: 'Item de demonstração 1',
    exact: true,
  })
  const progress = page.getByRole('progressbar', { name: 'Progresso geral' })
  await item.check()
  await expect(progress).toHaveAttribute('value', '1')
  await page.reload()
  await expect(item).toBeChecked()
  await expect(progress).toHaveAttribute('value', '1')

  const hide = page.getByRole('checkbox', { name: 'Ocultar coletados' })
  await hide.check()
  await expect(item).toHaveCount(0)
  await expect(progress).toHaveAttribute('max', '2')
  await hide.uncheck()

  const search = page.getByRole('searchbox', { name: 'Buscar colecionáveis' })
  await search.fill('area de teste a')
  await expect(
    page.getByRole('checkbox', { name: 'Item de demonstração 2', exact: true }),
  ).toHaveCount(0)
  await item.uncheck()
  await expect(progress).toHaveAttribute('value', '0')
  await page.getByRole('button', { name: 'Desfazer última marcação' }).click()
  await expect(item).toBeChecked()
  await expect(progress).toHaveAttribute('value', '1')

  await page.getByRole('button', { name: 'Desmarcar categorias' }).click()
  await expect(
    page.getByText('Nenhum item corresponde aos filtros.'),
  ).toBeVisible()
  await expect(progress).toHaveAttribute('max', '2')
})
