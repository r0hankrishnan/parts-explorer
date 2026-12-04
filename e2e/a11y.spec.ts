// Screen-reader checks (style guide §13, WCAG 2.2 AA) without extra dependencies: every control has an
// accessible name, references resolve, headings are well formed, images have text alternatives, and state
// changes are announced.
import { expect, test, type Page } from '@playwright/test'

const CONTROLS = 'button, a[href], input:not([type="hidden"]):not([hidden]), select, [role="slider"], [role="radio"], [role="menuitem"], [tabindex="0"]'

async function audit(page: Page, where: string) {
  const els = page.locator(CONTROLS).filter({ visible: true })
  const n = await els.count()
  for (let i = 0; i < n; i++) await expect(els.nth(i), `${where}: control #${i} has a name`).toHaveAccessibleName(/\S/)
  for (const img of await page.locator('[role="img"]').filter({ visible: true }).all()) await expect(img, `${where}: image`).toHaveAccessibleName(/\S/)
  const report = await page.evaluate(() => {
    const broken: string[] = []
    for (const el of document.querySelectorAll('[aria-describedby], [aria-labelledby], [aria-controls]'))
      for (const attr of ['aria-describedby', 'aria-labelledby', 'aria-controls'])
        for (const id of (el.getAttribute(attr) ?? '').split(/\s+/).filter(Boolean)) if (!document.getElementById(id)) broken.push(`${attr}=${id}`)
    const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]))
    const skips = levels.filter((l, i) => i > 0 && l > levels[i - 1] + 1)
    return { broken, h1: levels.filter((l) => l === 1).length, skips, lang: document.documentElement.lang }
  })
  expect(report.broken, `${where}: aria references resolve`).toEqual([])
  expect(report.h1, `${where}: one h1`).toBe(1)
  expect(report.skips, `${where}: no skipped heading levels`).toEqual([])
  expect(report.lang).toBe('en')
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('workspace, settings, 3D, CAD popovers and compare are labeled and well structured', async ({ page }) => {
  await page.getByTestId('field-load').fill('8')
  await page.getByTestId('field-load').press('Enter')
  await page.getByTestId('try-6301').click()
  await page.getByTestId('cmp-6001').click()
  await audit(page, 'workspace 2D')
  await page.getByTestId('nav-export').click()
  await audit(page, 'export menu')
  await page.keyboard.press('Escape')
  await page.getByTestId('nav-import').click()
  await audit(page, 'import panel')
  await page.getByTestId('import-file').setInputFiles('e2e/fixtures/cad/partly-broken.txt')
  await audit(page, 'import panel with skipped values')
  await page.getByTestId('import-apply').click()
  await audit(page, 'import warning banner')
  await page.getByTestId('view-3d').click()
  await page.getByTestId('drawing-3d-canvas').waitFor()
  await page.getByTestId('nav-settings').click()
  await audit(page, 'settings + 3D')
  await page.goto('/#compare')
  await audit(page, 'compare')
})

test('choosing a bearing is announced with its reasons and the load problem', async ({ page }) => {
  await page.getByTestId('field-load').fill('8')
  await page.getByTestId('field-load').press('Enter')
  await page.getByTestId('card-6301').locator('.card-meta').click()
  await expect(page.getByTestId('announce')).toHaveText("6301 doesn't fit: Outer diameter 9 mm too big, Width 2 mm too wide")
  await page.getByTestId('try-6001').click()
  await expect(page.getByTestId('announce')).toHaveText('6001 fits. Rated 5.6 kN, below your 8 kN load')
  await expect(page.getByTestId('drawing-2d')).toHaveAccessibleName(/Bearing 6001, fits/)
  await expect(page.getByTestId('card-6001')).toHaveAttribute('aria-current', 'true')
})

test('keyboard: skip link reaches the bearing list; menus take and return focus', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByTestId('skip-tray')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#tray')).toBeFocused()
  await page.getByTestId('nav-export').focus()
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('export-txt')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByTestId('export-csv')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('nav-export')).toBeFocused()
})
