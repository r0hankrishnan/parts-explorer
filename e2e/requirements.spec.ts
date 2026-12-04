// Timing requirements, measured in the browser (docs/requirements-trace.md): R4/R7 drag → list and number
// update, R6 Try → drawing, R5 dimension change → 3D model, R5 frame rate. Each must be under 0.1 s (30 fps for R5).
// Tagged @perf: `npm run e2e` runs them in a separate pass with one worker, so other tests don't compete for the CPU.
import { expect, test, type Page } from '@playwright/test'

const nextPaint = 'new Promise((r) => requestAnimationFrame(() => r(performance.now())))'

async function fresh(page: Page, url = '/?debug#/') {
  await page.goto(url)
  await page.evaluate(() => localStorage.clear())
  await page.reload()
}

test('R4/R7 dragging the housing wall: pointermove to painted list and numbers stays under 0.1 s @perf', async ({ page }) => {
  await fresh(page)
  const h = (await page.locator('[data-testid="handle-bore"] .handle-vis').boundingBox())!
  const x = h.x + h.width / 2
  const y = h.y + h.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= 30; i++) await page.mouse.move(x, y - i * 2)
  await page.mouse.up()
  await expect(page.getByTestId('tray-count')).not.toHaveText('2 fit, 4 near misses')
  const text = await page.getByTestId('debug').textContent()
  const max = Number(text!.match(/move → paint [\d.—-]+ ms \(max ([\d.]+)\)/)![1])
  expect(max).toBeGreaterThan(0)
  expect(max).toBeLessThan(100)
})

test('R6 Try: click to the bearing painted in the drawing stays under 0.1 s @perf', async ({ page }) => {
  await fresh(page)
  const ms = await page.evaluate(
    (paint) =>
      new Promise<number>((resolve) => {
        const btn = document.querySelector<HTMLElement>('[data-testid="try-6201"]')!
        const t0 = performance.now()
        const obs = new MutationObserver(() => {
          if (!document.querySelector('[data-testid="tried-bearing"]')) return
          obs.disconnect()
          ;(eval(paint) as Promise<number>).then((t1) => resolve(t1 - t0))
        })
        obs.observe(document.body, { subtree: true, childList: true })
        btn.click()
      }),
    nextPaint,
  )
  expect(ms).toBeLessThan(100)
  await expect(page.getByTestId('fix-panel')).toContainText('Outer diameter 4 mm too big')
})

test('R5 live updates: a dimension change reaches the 3D model within 0.1 s, outside Ø included @perf', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('view-3d').click()
  await page.getByTestId('drawing-3d-canvas').waitFor()
  const field = page.getByTestId('field-width')
  await field.fill('12')
  const ms = await page.evaluate(
    (paint) =>
      new Promise<number>((resolve) => {
        const el = document.querySelector('[data-testid="drawing-3d"]')!
        const input = document.querySelector<HTMLInputElement>('[data-testid="field-width"]')!
        const t0 = performance.now()
        const obs = new MutationObserver(() => {
          if (!el.getAttribute('aria-label')!.includes('width 12 mm')) return
          obs.disconnect()
          ;(eval(paint) as Promise<number>).then((t1) => resolve(t1 - t0))
        })
        obs.observe(el, { attributes: true, attributeFilter: ['aria-label'] })
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      }),
    nextPaint,
  )
  expect(ms).toBeLessThan(100)
})

test('R5 smoothness: orbiting the 3D view runs at 30 fps or better @perf', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('view-3d').click()
  const c = (await page.getByTestId('drawing-3d-canvas').boundingBox())!
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2)
  await page.mouse.down()
  for (let i = 0; i < 60; i++) await page.mouse.move(c.x + c.width / 2 + i * 4, c.y + c.height / 2, { steps: 2 })
  await page.mouse.up()
  await page.waitForTimeout(800)
  const fps = Number((await page.getByTestId('debug').textContent())!.match(/(\d+) fps/)![1])
  expect(fps).toBeGreaterThanOrEqual(30)
})
