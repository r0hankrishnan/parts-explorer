// Every tooltip is readable on hover (style guide §8.11): it shows, sits in the top layer (on body, above
// panels and cards, never clipped by a scrolling tray) and stays fully inside the window.
import { expect, test, type Page } from '@playwright/test'

async function checkAll(page: Page, where: string) {
  const wraps = page.locator('.tip-wrap:visible')
  const n = await wraps.count()
  expect(n, `${where}: tooltips found`).toBeGreaterThan(0)
  for (let i = 0; i < n; i++) {
    const w = wraps.nth(i)
    await w.scrollIntoViewIfNeeded()
    // a focused control legitimately keeps its tooltip open; test hover alone
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await w.hover()
    const id = await w.evaluate((el) => (el.querySelector('[aria-describedby]') ?? el.firstElementChild)?.getAttribute('aria-describedby'))
    expect(id, `${where} #${i}: aria-describedby`).toBeTruthy()
    const tip = page.locator(`[id="${id}"]`)
    await expect(tip, `${where} #${i}`).toBeVisible()
    const r = await tip.evaluate((el) => {
      const b = el.getBoundingClientRect()
      return { parentIsBody: el.parentElement === document.body, z: getComputedStyle(el).zIndex, top: b.top, left: b.left, bottom: b.bottom, right: b.right, vw: innerWidth, vh: innerHeight, text: el.textContent }
    })
    expect(r.parentIsBody, `${where} #${i} "${r.text}" is in the top layer`).toBe(true)
    expect(r.top >= 0 && r.left >= 0 && r.bottom <= r.vh && r.right <= r.vw, `${where} #${i} "${r.text}" inside the window`).toBe(true)
    await page.mouse.move(1, 1)
    await expect(tip).toBeHidden()
  }
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('workspace tooltips (tray, toolbar, drawing, top bar) are readable', async ({ page }) => {
  await page.getByTestId('try-6201').click()
  await checkAll(page, 'workspace')
})

test('drawing settings and 3D tooltips are readable', async ({ page }) => {
  // Hovers every tooltip while software-rendered 3D runs: about 25-30 s on its own, so it needs more than the 30 s default.
  test.setTimeout(90000)
  await page.getByTestId('view-3d').click()
  await page.getByTestId('nav-settings').click()
  await checkAll(page, 'settings')
})

test('compare tooltips are readable', async ({ page }) => {
  await page.getByTestId('cmp-6001').click()
  await page.getByTestId('cmp-6201').click()
  await page.goto('/#compare')
  await checkAll(page, 'compare')
})
