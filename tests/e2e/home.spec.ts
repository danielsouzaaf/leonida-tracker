import { expect, test } from '@playwright/test'

test('shows the community map without horizontal overflow on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./')
  await expect(
    page.getByRole('heading', { name: 'Leonida Tracker' }),
  ).toBeVisible()
  await expect(
    page.getByText(/Mapa comunitário · As localizações/),
  ).toBeVisible()
  const map = page.getByRole('img', { name: 'Mapa comunitário de Leonida' })
  await expect(map).toBeVisible()
  await expect
    .poll(() => map.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBe(1880)
  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(hasOverflow).toBe(false)
  const zoom = await page
    .getByRole('button', { name: 'Aproximar' })
    .boundingBox()
  expect(zoom?.width).toBeGreaterThanOrEqual(44)
  expect(zoom?.height).toBeGreaterThanOrEqual(44)
})

test('marks, restores, filters, unmarks and undoes a checklist item', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  const item = page.getByRole('checkbox', {
    name: 'Message in a Bottle 1',
    exact: true,
  })
  const progress = page.getByRole('progressbar', { name: 'Progresso geral' })
  await item.check()
  await expect(progress).toHaveAttribute('value', '1')
  await page.reload()
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await expect(item).toBeChecked()
  await expect(progress).toHaveAttribute('value', '1')

  const hide = page.getByRole('checkbox', { name: 'Ocultar coletados' })
  await hide.check()
  await expect(item).toHaveCount(0)
  await expect(progress).toHaveAttribute('max', '6637')
  await hide.uncheck()

  const search = page.getByRole('searchbox', { name: 'Buscar no catálogo' })
  await search.fill('message-bottle-002')
  await expect(
    page.getByRole('checkbox', { name: 'Message in a Bottle 2', exact: true }),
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
  await expect(progress).toHaveAttribute('max', '6637')
})

test('uses mobile sheets and restores filters and the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('./')
  const navigation = page.getByRole('navigation', { name: 'Visualização' })
  const filters = page.getByRole('button', { name: 'Filtros', exact: true })
  const search = page.getByRole('searchbox', { name: 'Buscar no catálogo' })
  const hide = page.getByRole('checkbox', { name: 'Ocultar coletados' })
  const first = page.locator(
    '.leaflet-marker-icon[title="Message in a Bottle 1"]',
  )
  const second = page.locator(
    '.leaflet-marker-icon[title="Message in a Bottle 2"]',
  )
  await expect(page.locator('.tracker-cluster').first()).toBeVisible()

  await filters.click()
  await expect(page.getByRole('dialog', { name: 'Filtros' })).toBeVisible()
  await search.fill('message-bottle-00')
  await page.keyboard.press('Escape')
  await expect(filters).toBeFocused()
  await expect(first).toBeVisible()
  await expect(second).toBeVisible()
  const nav = await navigation.boundingBox()
  expect(nav?.y).toBeGreaterThan(700)
  expect(nav?.height).toBeGreaterThanOrEqual(44)

  await navigation
    .getByRole('button', { name: 'Checklist', exact: true })
    .click()
  const checkbox = page.getByRole('checkbox', {
    name: 'Message in a Bottle 1',
    exact: true,
  })
  await checkbox.check()
  await page
    .getByRole('button', { name: 'Localizar Message in a Bottle 1 no mapa' })
    .click()
  const details = page.getByRole('dialog', { name: 'Message in a Bottle 1' })
  await expect(details).toBeVisible()
  const view = () =>
    page.evaluate(() => localStorage.getItem('leonida-tracker:map:v1'))
  await expect.poll(view).not.toBeNull()
  const beforeMark = await view()
  const markerPosition = () =>
    first.evaluate((marker) => {
      const { top, left } = marker.getBoundingClientRect()
      const map = marker.closest('.leaflet-container')!.getBoundingClientRect()
      return { x: left - map.left, y: top - map.top }
    })
  const beforePosition = await markerPosition()

  await details.getByRole('button', { name: 'Desmarcar como coletado' }).click()
  expect(await view()).toBe(beforeMark)
  expect(await markerPosition()).toEqual(beforePosition)
  await details.getByRole('button', { name: 'Marcar como coletado' }).click()
  await details.getByRole('button', { name: 'Fechar detalhes' }).click()

  await filters.click()
  await hide.check()
  await expect(first).toHaveCount(0)
  await search.fill('message-bottle-003')
  await page.reload()
  await filters.click()
  await expect(hide).toBeChecked()
  await expect(search).toHaveValue('message-bottle-003')
  await expect(first).toHaveCount(0)
  await expect(second).toBeAttached()
  await search.fill('message-bottle-00')
  await hide.uncheck()
  await page.getByRole('button', { name: 'Fechar filtros' }).click()
  await expect.poll(markerPosition).toEqual(beforePosition)

  await navigation
    .getByRole('button', { name: 'Checklist', exact: true })
    .click()
  await expect(checkbox).toBeChecked()
  await navigation
    .getByRole('button', { name: 'Progresso', exact: true })
    .click()
  await expect(
    page.getByRole('progressbar', { name: 'Progresso geral' }),
  ).toHaveAttribute('value', '1')
  await expect(
    page.getByText('Backup do progresso', { exact: true }),
  ).toBeVisible()
})

test('opens marker details with the keyboard and changes zoom on desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./')
  await page
    .getByRole('searchbox', { name: 'Buscar no catálogo' })
    .fill('message-bottle-003')

  const marker = page.getByRole('button', {
    name: 'Message in a Bottle 2',
    exact: true,
  })
  await marker.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('heading', { name: 'Message in a Bottle 2' }),
  ).toBeVisible()
  const firstPosition = await marker.boundingBox()
  await page.getByRole('button', { name: 'Aproximar' }).click()
  await expect.poll(() => marker.boundingBox()).not.toEqual(firstPosition)
  await expect(
    page.getByRole('heading', { name: 'Message in a Bottle 2' }),
  ).toBeVisible()
})

test('keeps demonstration progress when a real collectible is marked', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const key = 'leonida-tracker:progress:v1'
    if (localStorage.getItem(key)) return
    const collectedAt = '2026-12-06T12:00:00Z'
    localStorage.setItem(
      key,
      JSON.stringify({
        schemaVersion: 1,
        datasetVersion: 'demo-1',
        updatedAt: collectedAt,
        collected: {
          'demo-item-1': { collectibleId: 'demo-item-1', collectedAt },
        },
      }),
    )
  })
  await page.goto('./')
  const progress = page.getByRole('progressbar', { name: 'Progresso geral' })
  await expect(progress).toHaveAttribute('value', '0')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await page
    .getByRole('checkbox', { name: 'Message in a Bottle 1', exact: true })
    .check()
  await expect(progress).toHaveAttribute('value', '1')
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('leonida-tracker:progress:v1')!),
  )
  expect(Object.keys(saved.collected)).toEqual([
    'demo-item-1',
    'open-gta6-map:message-bottle-002',
  ])
})

test('finds and locates a card in the expanded community catalog', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await page.getByText('Colecionáveis', { exact: true }).click()
  await expect(
    page.getByRole('checkbox', { name: 'Collectible cards', exact: true }),
  ).toBeChecked()
  await page
    .getByRole('searchbox', { name: 'Buscar no catálogo' })
    .fill('card-americas-next-top-hooker-001')
  const item = "America's Next Top Hooker card: Bambi"
  await page.getByRole('checkbox', { name: item, exact: true }).check()
  await expect(
    page.getByRole('progressbar', { name: 'Progresso geral' }),
  ).toHaveAttribute('value', '1')
  await page
    .getByRole('button', { name: `Localizar ${item} no mapa`, exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: item, exact: true }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Desmarcar como coletado' }),
  ).toBeVisible()
})

test('finds illegal operations and keeps reference places visible without progress controls', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await page.getByText('Crimes', { exact: true }).click()
  await expect(
    page.getByRole('checkbox', { name: 'Operações ilegais', exact: true }),
  ).toBeChecked()

  const search = page.getByRole('searchbox', { name: 'Buscar no catálogo' })
  await search.fill('Operações ilegais')
  await expect(
    page.getByRole('checkbox', { name: 'Sunrise RV Park', exact: true }),
  ).toBeVisible()
  await search.fill('Watkins Auto Parts')
  await expect(
    page.getByRole('button', { name: 'Localizar Moses no mapa', exact: true }),
  ).toBeVisible()

  await search.fill('Vice Regal')
  await expect(
    page.getByRole('checkbox', { name: 'Vice Regal', exact: true }),
  ).toHaveCount(0)
  await page
    .getByRole('button', { name: 'Localizar Vice Regal no mapa', exact: true })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Vice Regal', exact: true }),
  ).toBeVisible()
  await expect(page.getByText(/L1 · Local de referência/)).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Marcar como coletado', exact: true }),
  ).toHaveCount(0)
})
