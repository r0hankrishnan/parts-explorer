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

// The mock files in e2e/fixtures/cad/ are also for trying import by hand (docs/click-checks.md).
const fixture = (name: string) => `e2e/fixtures/cad/${name}`
const importFile = async (page: import('@playwright/test').Page, name: string) => {
  await page.getByTestId('nav-import').click()
  await page.getByTestId('import-file').setInputFiles(fixture(name))
}

for (const [file, rows, bearing] of [
  ['arm-joint-solidworks.txt', ['12 mm', '32 mm', '10 mm'], '6201'],
  ['arm-joint-inches.txt', ['12.7 mm', '38 mm', '10 mm'], null],
  ['arm-joint-parameters.csv', ['15 mm', '35 mm', '11 mm'], '6202'],
  ['fusion-parameters.csv', ['12 mm', '34 mm', '9 mm'], null],
  ['out-of-range.txt', ['12 mm', '80 mm', '25 mm'], null],
] as const) {
  test(`fixture ${file} reads as ${rows.join(', ')}`, async ({ page }) => {
    await importFile(page, file)
    const dd = page.getByTestId('import-summary').locator('dd')
    await expect(dd).toHaveText(bearing ? [...rows, bearing] : [...rows])
    await expect(page.getByTestId('import-skipped')).toHaveCount(0)
    await page.getByTestId('import-apply').click()
    await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', rows[1].replace(' mm', ''))
    await expect(page.getByTestId('banner-import')).toHaveCount(0)
  })
}

test('a partly broken file warns before and after Apply, and keeps the values it could not read', async ({ page }) => {
  await importFile(page, 'partly-broken.txt')
  await expect(page.getByTestId('import-skipped')).toHaveText([
    'Housing_bore ("twelve mm") couldn\'t be read, so the bore stays 28 mm',
    'Housing_width ("10 furlongs") couldn\'t be read, so the width stays 10 mm',
  ])
  await page.getByTestId('import-apply').click()
  await expect(page.getByTestId('banner-import')).toHaveText("Couldn't read 2 values in partly-broken.txt, so these stayed as they were: bore 28 mm, width 10 mm.")
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '28')
  // A clean import replaces the warning; closing it removes it.
  await importFile(page, 'fusion-parameters.csv')
  await page.getByTestId('import-apply').click()
  await expect(page.getByTestId('banner-import')).toHaveCount(0)
  await importFile(page, 'partly-broken.txt')
  await page.getByTestId('import-apply').click()
  await page.getByTestId('banner-import').getByRole('button', { name: 'Close' }).click()
  await expect(page.getByTestId('banner-import')).toHaveCount(0)
})

for (const [file, error] of [
  ['broken.txt', 'Couldn\'t read Shaft_d ("twelve"), Housing_bore ("??"), Housing_width ("empty"). Use a length like 12 mm or 0.5 in.'],
  ['meeting-notes.txt', 'No shaft, bore or width found in that file.'],
  ['empty.txt', 'That file is empty.'],
  ['parameters.xlsx', "Excel files can't be read. Save the sheet as .csv and import that."],
  ['old-format.xls', "Excel files can't be read. Save the sheet as .csv and import that."],
  ['photo-renamed.txt', "That file isn't text. Import a .txt or .csv file."],
] as const) {
  test(`fixture ${file} shows a clear error and changes nothing`, async ({ page }) => {
    await importFile(page, file)
    await expect(page.getByTestId('import-error')).toHaveText(error)
    await expect(page.getByTestId('import-apply')).toHaveCount(0)
    await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '28')
  })
}
