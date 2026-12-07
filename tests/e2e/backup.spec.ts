import { expect, test } from '@playwright/test'

const backup = {
  schemaVersion: 1,
  datasetVersion: 'demo-previous',
  updatedAt: '2026-12-06T12:00:00Z',
  collected: {
    'open-gta6-map:message-bottle-003': {
      collectibleId: 'open-gta6-map:message-bottle-003',
      collectedAt: '2026-12-06T12:00:00Z',
    },
    'unknown-item': {
      collectibleId: 'unknown-item',
      collectedAt: '2026-12-06T12:00:00Z',
    },
  },
}

const upload = (text: string) => ({
  name: 'progresso.json',
  mimeType: 'application/json',
  buffer: Buffer.from(text),
})

test('downloads and restores a backup in a fresh browser context', async ({
  page,
  browser,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  await page
    .getByRole('checkbox', { name: 'Message in a Bottle 1', exact: true })
    .check()
  await page.getByText('Backup do progresso', { exact: true }).click()
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar progresso em JSON' }).click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('leonida-tracker-progresso.json')

  const context = await browser.newContext()
  try {
    const restored = await context.newPage()
    await restored.goto(page.url())
    const progress = restored.getByRole('progressbar', {
      name: 'Progresso geral',
    })
    await expect(progress).toHaveAttribute('value', '0')
    await restored.getByText('Backup do progresso', { exact: true }).click()
    await restored
      .getByLabel('Importar backup em JSON')
      .setInputFiles(await download.path())
    await expect(
      restored.getByRole('heading', { name: 'Prévia da importação' }),
    ).toBeVisible()
    await expect(restored.getByText('Itens no catálogo atual: 1')).toBeVisible()
    await expect(progress).toHaveAttribute('value', '0')
    await restored.getByRole('button', { name: 'Mesclar progresso' }).click()
    await expect(progress).toHaveAttribute('value', '1')
    await restored.reload()
    await expect(progress).toHaveAttribute('value', '1')
  } finally {
    await context.close()
  }
})

test('previews unknown items, rejects invalid files and confirms destructive actions', async ({
  page,
}) => {
  await page.goto('./')
  await page.getByRole('button', { name: 'Checklist', exact: true }).click()
  const first = page.getByRole('checkbox', {
    name: 'Message in a Bottle 1',
    exact: true,
  })
  const second = page.getByRole('checkbox', {
    name: 'Message in a Bottle 2',
    exact: true,
  })
  await first.check()
  await page.getByText('Backup do progresso', { exact: true }).click()
  const file = page.getByLabel('Importar backup em JSON')
  await file.setInputFiles(upload('{inválido'))
  await expect(page.getByRole('alert')).toContainText(
    'backup de progresso válido',
  )
  await expect(first).toBeChecked()

  await file.setInputFiles(upload(JSON.stringify(backup)))
  await page.getByText('IDs fora do catálogo: 1').click()
  await expect(page.getByText('unknown-item', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Substituir progresso' }).click()
  await expect(first).toBeChecked()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(first).toBeChecked()
  await page.getByRole('button', { name: 'Substituir progresso' }).click()
  await page.getByRole('button', { name: 'Confirmar substituição' }).click()
  await expect(first).not.toBeChecked()
  await expect(second).toBeChecked()
  const saved = await page.evaluate(() =>
    localStorage.getItem('leonida-tracker:progress:v1'),
  )
  expect(JSON.parse(saved!).collected).toHaveProperty('unknown-item')

  await page.getByRole('button', { name: 'Apagar progresso' }).click()
  await expect(second).toBeChecked()
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(second).toBeChecked()
  await page.getByRole('button', { name: 'Apagar progresso' }).click()
  await page.getByRole('button', { name: 'Confirmar exclusão' }).click()
  await expect(second).not.toBeChecked()
  await page.reload()
  await expect(
    page.getByRole('progressbar', { name: 'Progresso geral' }),
  ).toHaveAttribute('value', '0')
})
