// D15 CAD import and export from the top bar.
import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('export downloads equations, CSV and DXF named after the dimensions', async ({ page }) => {
  await page.getByTestId('try-6001').click()
  for (const [id, name, has] of [
    ['export-txt', 'bearing-fit-12x28x10.txt', '"Housing_bore"= 28mm'],
    ['export-csv', 'bearing-fit-12x28x10.csv', 'Bearing_id,6001'],
    ['export-dxf', 'bearing-fit-12x28x10.dxf', 'EOF'],
  ] as const) {
    await page.getByTestId('nav-export').click()
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId(id).click()])
    expect(dl.suggestedFilename()).toBe(name)
    const text = await (await dl.createReadStream()).toArray()
    expect(Buffer.concat(text).toString()).toContain(has)
  }
})

test('import shows what it will set, then applies it', async ({ page }) => {
  await page.getByTestId('nav-import').click()
  await page.getByTestId('import-file').setInputFiles({ name: 'arm.txt', mimeType: 'text/plain', buffer: Buffer.from('"Shaft_d"= 12mm\n"Housing_bore"= 34mm\n"Housing_width"= 30mm\n') })
  await expect(page.getByTestId('import-summary')).toContainText('34 mm')
  await expect(page.getByTestId('import-panel')).toContainText('Width 30 mm is set to 25 mm')
  await page.getByTestId('import-apply').click()
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '34')
  await expect(page.getByTestId('field-width')).toHaveValue('25')
  await expect(page.getByTestId('tray-count')).toHaveText('4 fit, 2 near misses')
})

test('import of an unrelated file explains and changes nothing', async ({ page }) => {
  await page.getByTestId('nav-import').click()
  await page.getByTestId('import-file').setInputFiles({ name: 'x.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2\n') })
  await expect(page.getByTestId('import-error')).toHaveText('No shaft, bore or width found in that file.')
  await expect(page.getByTestId('import-apply')).toHaveCount(0)
})

test("a button's tooltip hides while its popover is open", async ({ page }) => {
  await page.getByTestId('nav-import').hover()
  await expect(page.getByRole('tooltip', { name: 'Set the shaft, bore and width from a CAD file' })).toBeVisible()
  await page.getByTestId('nav-import').click()
  await expect(page.getByTestId('import-panel')).toBeVisible()
  await expect(page.getByRole('tooltip', { name: 'Set the shaft, bore and width from a CAD file' })).toBeHidden()
})
