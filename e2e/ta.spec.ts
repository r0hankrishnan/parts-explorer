// Screen list "Things the TA might try" (Phase 5 done check).
import { expect, test, type Page } from '@playwright/test'

async function fresh(page: Page, hash = '#/') {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/' + hash)
  await page.evaluate(() => localStorage.clear())
  await page.reload()
}

test('invalid field input keeps the last valid value (S1.12)', async ({ page }) => {
  await fresh(page)
  const w = page.getByTestId('field-width')
  for (const bad of ['abc', '-5', '', '999', '0', '8.5']) {
    await w.fill(bad)
    await w.press('Enter')
    await expect(page.getByText('Enter a number from 4 to 25')).toBeVisible()
    await expect(page.getByTestId('handle-width')).toHaveAttribute('aria-valuenow', '10')
  }
  await w.fill('12')
  await w.press('Enter')
  await expect(page.getByText('Enter a number from 4 to 25')).toHaveCount(0)
  const sh = page.getByTestId('field-shaft')
  for (const bad of ['abc', '-5', '', '999']) {
    await sh.fill(bad)
    await sh.press('Enter')
    await expect(page.getByText('Enter a number from 1 to 78')).toBeVisible()
  }
  await sh.fill('12.5')
  await sh.press('Enter')
  await expect(page.getByText('No bearing has a 12.5 mm bore.')).toBeVisible()
  await sh.fill('8')
  await sh.press('Enter')
  await expect(page.getByText('We cover 10 to 30 mm shafts.')).toBeVisible()
  await expect(page.getByTestId('use-shaft-10')).toBeVisible()
})

test('compare: max 3, refresh on #compare, empty state, try from compare', async ({ page }) => {
  await fresh(page)
  for (const id of ['6001', '7001AW', '6201']) await page.getByTestId(`cmp-${id}`).click()
  await expect(page.getByTestId('cmp-6301')).toHaveAttribute('aria-disabled', 'true')
  await expect(page.getByTestId('nav-compare')).toContainText('3')
  await page.getByTestId('nav-compare').click()
  await page.reload()
  await expect(page.getByTestId('cmp-col-6001')).toBeVisible()
  await expect(page.getByTestId('cmp-link-7001AW')).toHaveText('View series page')
  await page.getByTestId('cmp-try-6201').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  await page.goto('/#compare')
  for (const id of ['6001', '7001AW', '6201']) await page.getByTestId(`cmp-remove-${id}`).click()
  await expect(page.getByText('Nothing to compare yet.')).toBeVisible()
})

test('corrupt storage shows the banner, not a crash (S1.18)', async ({ page }) => {
  await fresh(page)
  await page.evaluate(() => localStorage.setItem('bfe:v2', '{{{'))
  await page.reload()
  await expect(page.getByTestId('banner-corrupt')).toHaveText(/Couldn't restore your last session. Started fresh./)
  await expect(page.getByTestId('tray-count')).toHaveText('2 fit · 4 near misses')
})

test('100 kN load flags every card and keeps them in Fits (S1.13)', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('field-load').fill('100')
  await page.getByTestId('field-load').press('Enter')
  await expect(page.locator('[data-testid^="load-"]')).toHaveCount(6)
  await expect(page.getByTestId('tray-count')).toHaveText('2 fit · 4 near misses')
})

test('unknown hash goes to #/; styles page renders; reset asks first and restores first run', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await fresh(page, '#foo')
  await expect(page).toHaveURL(/#\/$/)
  await page.goto('/#styles')
  await page.reload()
  await expect(page.getByTestId('styles-page')).toBeVisible()
  await page.goto('/#/')
  await page.getByTestId('handle-bore').focus()
  await page.keyboard.press('Shift+ArrowUp')
  await page.getByTestId('reset').click()
  await page.getByTestId('reset-confirm').click()
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '28')
  await expect(page.getByTestId('hint')).toBeVisible()
  expect(errors).toEqual([])
})

test('chart: click sets the bore; text alternative', async ({ page }) => {
  await fresh(page)
  await expect(page.getByTestId('chart-text')).toHaveText('At 28 mm, 2 fit. Next step: 32 mm, 4 fit.')
  const svg = page.getByTestId('chart-svg')
  const box = (await svg.boundingBox())!
  await svg.click({ position: { x: box.width * 0.6, y: box.height / 2 } })
  await expect(page.getByTestId('handle-bore')).not.toHaveAttribute('aria-valuenow', '28')
})

test('keyboard: Try works without a mouse (drop equivalent)', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('try-6001').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'yes')
})
