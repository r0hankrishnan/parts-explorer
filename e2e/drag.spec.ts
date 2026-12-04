// R4 tracking: dragging either handle keeps it within 2 px of the cursor at 1280 and 1920 px wide.
import { expect, test, type Page } from '@playwright/test'

async function center(page: Page, kind: 'bore' | 'width') {
  const box = await page.locator(`[data-testid="handle-${kind}"] .handle-vis`).boundingBox()
  if (!box) throw new Error('handle not found')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const nextFrame = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))

for (const width of [1280, 1920]) {
  test(`R4 handles track the cursor within 2 px at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 1280 ? 800 : 1080 })
    await page.goto('/?debug#/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    for (const kind of ['bore', 'width'] as const) {
      const start = await center(page, kind)
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
      for (let i = 1; i <= 20; i++) {
        const x = kind === 'width' ? start.x + i * 1.7 : start.x
        const y = kind === 'bore' ? start.y - i * 2.3 : start.y
        await page.mouse.move(x, y)
        await nextFrame(page)
        const c = await center(page, kind)
        const gap = kind === 'bore' ? Math.abs(c.y - y) : Math.abs(c.x - x)
        expect(gap, `${kind} step ${i}`).toBeLessThanOrEqual(2)
      }
      await page.mouse.up()
    }
  })
}

test('R4 bore stops at shaft + 2 and the outside Ø grows past 44', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  const h = page.getByTestId('handle-bore')
  await h.focus()
  await page.keyboard.press('Shift+ArrowUp') // 33
  await page.keyboard.press('Shift+ArrowUp') // 38
  await page.keyboard.press('Shift+ArrowUp') // 43
  await page.keyboard.press('ArrowUp') // 44
  await page.keyboard.press('ArrowUp') // 45
  await page.keyboard.press('ArrowUp') // 46
  await expect(h).toHaveAttribute('aria-valuenow', '46')
  await expect(page.getByTestId('od-label')).toContainText('Outside Ø 52 mm (grew)')
  for (let i = 0; i < 10; i++) await page.keyboard.press('Shift+ArrowDown')
  await expect(h).toHaveAttribute('aria-valuenow', '14')
})
