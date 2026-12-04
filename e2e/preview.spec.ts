// D11 hover preview and the Drawing settings toggle state.
import { expect, test, type Page } from '@playwright/test'

async function fresh(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
}

test('D11 hovering a card previews it; leaving restores the tried bearing; Try commits', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('try-6001').click()
  await page.mouse.move(5, 5)
  await page.getByTestId('card-6201').hover()
  await expect(page.getByTestId('preview-bearing')).toHaveAttribute('data-fits', 'no')
  await expect(page.getByTestId('tried-bearing')).toHaveCount(0)
  await expect(page.getByTestId('fix-panel')).toHaveCount(0)
  await expect(page.getByTestId('w-assembly')).toContainText('110.2 g') // weights still follow the tried 6001
  await page.mouse.move(5, 5)
  await expect(page.getByTestId('preview-bearing')).toHaveCount(0)
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'yes')
  await page.getByTestId('try-6201').click()
  await expect(page.getByTestId('tried-bearing')).toHaveAttribute('data-fits', 'no')
  await expect(page.getByTestId('fix-panel')).toBeVisible()
})

test('D11 focusing Try previews (keyboard)', async ({ page }) => {
  await fresh(page)
  await page.getByTestId('try-6301').focus()
  await expect(page.getByTestId('preview-bearing')).toBeVisible()
  await page.getByTestId('field-shaft').focus()
  await expect(page.getByTestId('preview-bearing')).toHaveCount(0)
})

test('D9 settings toggle shows a pressed "Editing drawing" state', async ({ page }) => {
  await fresh(page)
  const btn = page.getByTestId('nav-settings')
  await expect(btn).toHaveAttribute('aria-pressed', 'false')
  await btn.click()
  await expect(btn).toHaveAttribute('aria-pressed', 'true')
  await expect(btn).toContainText('Editing drawing')
  await btn.click()
  await expect(btn).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('tray-count')).toBeVisible()
})
