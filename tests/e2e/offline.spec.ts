import { expect, test } from '@playwright/test'

test('loads the installed resources offline and retains new markings', async ({
  page,
  context,
}) => {
  await page.goto('./')
  await expect(
    page.getByRole('img', { name: 'Mapa comunitário de Leonida' }),
  ).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    )
    .toBe(true)
  const scope = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  )
  expect(scope).toBe(new URL('./', page.url()).href)

  const manifest = await page.evaluate(async () => {
    const path = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]',
    )!.href
    return await (await fetch(path)).json()
  })
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map(({ sizes }: { sizes: string }) => sizes)).toEqual([
    '192x192',
    '512x512',
  ])
  await context.setOffline(true)
  await page.reload()
  const map = page.getByRole('img', { name: 'Mapa comunitário de Leonida' })
  await expect(map).toBeVisible()
  await expect
    .poll(() =>
      map.evaluate((element: HTMLImageElement) => element.naturalWidth),
    )
    .toBe(1880)

  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  const checkbox = page.getByRole('checkbox', {
    name: 'Message in a Bottle 1',
    exact: true,
  })
  await checkbox.check()
  await page.reload()
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await expect(checkbox).toBeChecked()
})
