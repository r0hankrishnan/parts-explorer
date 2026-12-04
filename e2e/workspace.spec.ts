// Phase 3 click checks, automated (R4 drag-and-drop, R6, R7, R8).
import { expect, test, type Page } from '@playwright/test'

async function fresh(page: Page) {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
}

async function dragBoreTo(page: Page, target: number) {
  const h = page.getByTestId('handle-bore')
  await h.focus()
  const now = Number(await h.getAttribute('aria-valuenow'))
  for (let i = 0; i < Math.abs(target - now); i++) await page.keyboard.press(target > now ? 'ArrowUp' : 'ArrowDown')
  await expect(h).toHaveAttribute('aria-valuenow', String(target))
}

test('R7 default list and live count while dragging', async ({ page }) => {
  await fresh(page)
  await expect(page.getByTestId('tray-count')).toHaveText('2 fit, 4 near misses')
  await expect(page.getByTestId('reason-6201')).toHaveText('Outer diameter 4 mm too big')
  // pointer drag of the bore handle: count changes while dragging
  const box = (await page.locator('[data-testid="handle-bore"] .handle-vis').boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  let saw4 = false
  for (let i = 1; i <= 40 && !saw4; i++) {
    await page.mouse.move(x, y - i)
    saw4 = (await page.getByTestId('tray-count').textContent())!.startsWith('4 fit')
  }
  expect(saw4).toBe(true)
  await expect(page.getByTestId('new-6201')).toBeVisible()
  await expect(page.getByTestId('new-7201AW')).toBeVisible()
  await page.mouse.up()
})

test('R6 try 6001 then 6201, apply fix', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('try-6001').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'yes')
  await expect(page.getByTestId('w-assembly')).toContainText('110.2 g')
  await expect(page.getByTestId('w-assembly')).toContainText('+20.5 g')
  await page.getByTestId('try-6201').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  const fix = page.getByTestId('fix-panel')
  await expect(fix).toContainText('Fix: bore at least 32 mm')
  await expect(page.getByTestId('fix-housing')).toHaveText('36.4 g → 31.3 g')
  await expect(page.getByTestId('fix-assembly')).toHaveText('→ 121.6 g')
  await expect(page.getByTestId('fix-fits')).toHaveText('2 → 4')
  await expect(page.getByTestId('fix-od')).toHaveText('stays 50 mm')
  await page.getByTestId('apply-fix').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'yes')
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '32')
  await expect(page.getByTestId('w-assembly')).toContainText('121.6 g')
})

test('R4 drag a card onto the drawing; Esc cancels', async ({ page }) => {
  await fresh(page)
  // D13: no grip; a press on the card body that moves becomes a drag
  const grip = page.getByTestId('card-6301').locator('.card-id')
  await grip.scrollIntoViewIfNeeded()
  const g = (await grip.boundingBox())!
  const d = (await page.getByTestId('drawing-2d').boundingBox())!
  // Esc cancels
  await page.mouse.move(g.x + 5, g.y + 5)
  await page.mouse.down()
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2, { steps: 8 })
  await expect(page.getByTestId('drop-target')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect(page.getByTestId('tried-bearing')).toHaveCount(0)
  // Drop tries it
  const g2 = (await grip.boundingBox())!
  await page.mouse.move(g2.x + 5, g2.y + 5)
  await page.mouse.down()
  await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  await expect(page.getByTestId('fix-panel')).toContainText('Outer diameter 9 mm too big')
  await expect(page.getByTestId('fix-panel')).toContainText('Width 2 mm too wide')
})

test('D13 clicking a card chooses it; its own buttons do not', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('info-6201').click()
  await page.getByTestId('cmp-6201').click()
  await expect(page.getByTestId('tried-bearing')).toHaveCount(0)
  await page.getByTestId('card-6201').locator('.card-meta').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  await expect(page.getByTestId('card-6201')).toHaveClass(/is-tried/)
  await expect(page.getByRole('complementary', { name: 'Bearings' })).not.toContainText('·')
})

test('R7 links and R8 shaft message', async ({ page }) => {
  await fresh(page)
  await expect(page.getByTestId('link-6001')).toHaveText('View catalog page')
  await expect(page.getByTestId('link-6001')).toHaveAttribute('target', '_blank')
  await expect(page.getByTestId('link-7001AW')).toHaveText('View series page')
  const shaft = page.getByTestId('field-shaft')
  await shaft.fill('11')
  await shaft.press('Enter')
  await expect(page.getByText('No bearing has an 11 mm bore.')).toBeVisible()
  await page.getByTestId('use-shaft-12').click()
  await expect(page.getByTestId('tray-count')).toHaveText('2 fit, 4 near misses')
})

test('nothing fits shows the smallest change', async ({ page }) => {
  await fresh(page)
  await dragBoreTo(page, 20)
  await expect(page.getByText('Nothing fits yet.')).toBeVisible()
  await page.getByTestId('smallest-change').click()
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '28')
})

test('D14 a bearing rated below the load explains it and offers stronger ones', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('field-load').fill('8')
  await page.getByTestId('field-load').press('Enter')
  await expect(page.getByTestId('load-6001')).toHaveText('Rated 5.6 kN, below your 8 kN load')
  await page.getByTestId('try-6001').click()
  await expect(page.getByTestId('load-panel')).toContainText('6001: rated 5.6 kN, below your 8 kN load')
  await expect(page.getByTestId('load-option-7201AW')).toContainText('Needs bore 32 mm')
  await expect(page.getByTestId('load-option-6301')).toContainText('Needs bore 37 mm, width 12 mm')
  await page.getByTestId('load-use-7201AW').click()
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '32')
  await expect(page.getByTestId('card-7201AW')).toHaveClass(/is-tried/)
  await expect(page.getByTestId('load-panel')).toHaveCount(0)
})

test('D17 the housing bore field and the drag handle stay in step', async ({ page }) => {
  await fresh(page)
  const field = page.getByTestId('field-bore')
  await expect(field).toHaveValue('28')
  await field.fill('34')
  await field.press('Enter')
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '34')
  await expect(page.getByTestId('tray-count')).toHaveText('4 fit, 2 near misses')
  await expect(page.getByTestId('drawing-2d')).toContainText('Housing bore Ø 34 mm')
  await dragBoreTo(page, 30)
  await expect(field).toHaveValue('30')
  // Below shaft + 2 is refused like the drag; Shift+Arrow steps 5 mm.
  await field.fill('8')
  await field.press('Enter')
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '30')
  await field.fill('30')
  await field.press('Shift+ArrowUp')
  await expect(page.getByTestId('handle-bore')).toHaveAttribute('aria-valuenow', '35')
})
