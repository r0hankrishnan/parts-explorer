// Phase 4: 3D presets and the Drawing settings panel (R5, D8, D9).
import { expect, test } from '@playwright/test'

test('R5 3D loads lazily, presets switch, no console errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByTestId('view-3d').click()
  await expect(page.getByTestId('drawing-3d-canvas')).toBeVisible()
  // v1.6: all seven views are visible buttons (no overflow menu)
  for (const c of ['iso', 'front', 'right', 'top', 'bottom', 'back', 'left']) {
    await page.getByTestId(`cam-${c}`).click()
    await expect(page.getByTestId(`cam-${c}`)).toHaveAttribute('aria-checked', 'true')
  }
  // Fields stay live in 3D: shaft 10 at bore 28 / width 10 fits 6800, 6900, 6000, 7000AW
  await page.getByTestId('field-shaft').fill('10')
  await page.getByTestId('field-shaft').press('Enter')
  await expect(page.getByTestId('tray-count')).toHaveText('4 fit, 2 near misses')
  expect(errors).toEqual([])
})

test('D9 settings replace the tray, persist, reset, and close with Esc', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByTestId('nav-settings').click()
  await expect(page.getByTestId('drawing-settings')).toBeVisible()
  await expect(page.getByTestId('tray-count')).toHaveCount(0)
  await expect(page.getByTestId('drawing-2d')).toBeVisible()
  // Only the visible view's settings show; the panel's toggle switches the view
  await expect(page.getByTestId('ds-cutaway')).toHaveCount(0)
  await page.getByTestId('ds-view-3d').click()
  await expect(page.getByTestId('drawing-3d-canvas')).toBeVisible()
  await expect(page.getByTestId('ds-cutaway')).toBeVisible()
  await expect(page.getByTestId('ds-outlinePx')).toHaveCount(0)
  await page.getByTestId('ds-view-2d').click()
  await page.getByTestId('ds-lowerHalf').selectOption('section')
  await page.getByTestId('ds-outlinePx').fill('2.5')
  await page.reload()
  await page.getByTestId('nav-settings').click()
  await expect(page.getByTestId('ds-lowerHalf')).toHaveValue('section')
  await expect(page.getByTestId('ds-outlinePx')).toHaveValue('2.5')
  await page.getByTestId('settings-reset').click()
  await expect(page.getByTestId('ds-lowerHalf')).toHaveValue('exterior')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('tray-count')).toBeVisible()
})

test('D16 with nothing chosen, Drawing settings draws a sample bearing that fits or not', async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByTestId('tried-bearing')).toHaveCount(0)
  await page.getByTestId('nav-settings').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'yes')
  await expect(page.getByTestId('drawing-2d')).toHaveAccessibleName(/Sample \S+, fits/)
  await page.getByTestId('ds-sample-near').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  await expect(page.getByTestId('w-bearing')).toContainText('none')
  await page.getByTestId('settings-close').click()
  await expect(page.getByTestId('tried-bearing')).toHaveCount(0)
})

test('orbiting or zooming deselects the preset; clicking it again goes back to it', async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByTestId('view-3d').click()
  const canvas = page.getByTestId('drawing-3d-canvas')
  await canvas.waitFor()
  await page.waitForTimeout(800)
  const iso = page.getByTestId('cam-iso')
  await expect(iso).toHaveAttribute('aria-checked', 'true')
  const before = await canvas.screenshot()
  const c = (await canvas.boundingBox())!
  // orbit
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
  await page.mouse.down()
  await page.mouse.move(c.x + c.width / 2 + 120, c.y + c.height / 2 + 40, { steps: 10 })
  await page.mouse.up()
  await expect(page.locator('[data-testid^="cam-"][aria-checked="true"]')).toHaveCount(0)
  expect((await canvas.screenshot()).equals(before)).toBe(false)
  // clicking the same preset brings the camera back
  await iso.click()
  await expect(iso).toHaveAttribute('aria-checked', 'true')
  await page.waitForTimeout(1200)
  expect((await canvas.screenshot()).equals(before)).toBe(true)
  // zoom also deselects
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
  await page.mouse.wheel(0, -200)
  await expect(page.locator('[data-testid^="cam-"][aria-checked="true"]')).toHaveCount(0)
  // a plain click on the canvas (no movement) keeps the preset
  await iso.click()
  await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2)
  await expect(iso).toHaveAttribute('aria-checked', 'true')
})
