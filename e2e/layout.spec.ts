// Layout containment (style guide §4 insets): a deterministic check that no text spills out of its control or
// its container, at 1024, 1280 and 1920 px, in every main state. Run with the rest of e2e before any UI change
// is called done.
import { expect, test, type Page } from '@playwright/test'

/** Returns one line per violation. */
async function violations(page: Page) {
  return page.evaluate(() => {
    const out: string[] = []
    const visible = (el: Element) => {
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.sr-only, [aria-hidden="true"], svg, .debug, .tip')
    }
    const name = (el: Element) => `${el.tagName.toLowerCase()}${el.getAttribute('data-testid') ? `[${el.getAttribute('data-testid')}]` : ''}.${[...el.classList].join('.')} "${(el.textContent ?? '').trim().slice(0, 40)}"`
    const inset = (el: Element) => {
      const r = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      const px = (v: string) => parseFloat(v) || 0
      return {
        l: r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft),
        r: r.right - px(cs.borderRightWidth) - px(cs.paddingRight),
        t: r.top + px(cs.borderTopWidth) + px(cs.paddingTop),
        b: r.bottom - px(cs.borderBottomWidth) - px(cs.paddingBottom),
      }
    }
    const E = 1 // px tolerance for sub-pixel rounding

    // 1. Text runs stay inside their element and inside the container's padding box.
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement
      if (!el || !n.textContent?.trim() || !visible(el)) continue
      const range = document.createRange()
      range.selectNodeContents(n)
      const t = range.getBoundingClientRect()
      if (!t.width) continue
      const own = el.getBoundingClientRect()
      const cs = getComputedStyle(el)
      if (cs.display !== 'inline' && (t.left < own.left - E || t.right > own.right + E || t.top < own.top - E || t.bottom > own.bottom + E))
        out.push(`text spills out of ${name(el)}`)
      const box = el.closest('.fix-panel, .cad-pop, .menu, .panel, .topbar, .toolbar')
      if (!box || box.classList.contains('drawing-panel')) continue
      const c = inset(box)
      // A scrolling container (the tray) holds content below the fold on purpose: check it sideways only.
      const scrolls = /auto|scroll/.test(getComputedStyle(box).overflowY)
      if (t.left < c.l - E || t.right > c.r + E || (!scrolls && (t.top < c.t - E || t.bottom > c.b + E))) out.push(`text outside the padding of ${name(box)}: ${name(el)}`)
    }

    // 2. No element's content overflows its own box (scroll containers excepted).
    for (const el of document.querySelectorAll('body *')) {
      if (!(el instanceof HTMLElement) || !visible(el)) continue
      const cs = getComputedStyle(el)
      if (cs.display === 'inline' || /auto|scroll/.test(cs.overflow + cs.overflowX + cs.overflowY)) continue
      if (el.matches('.drawing-panel, .drawing-area, .drawing2d, .drawing3d, .viewer3d, canvas, input[type="range"]')) continue
      if (el.scrollWidth > el.clientWidth + E || (el.matches('button, .pill, select, input') && el.scrollHeight > el.clientHeight + E))
        out.push(`content overflows ${name(el)} (${el.scrollWidth}×${el.scrollHeight} in ${el.clientWidth}×${el.clientHeight})`)
    }

    // 3. The longest option fits each select (native selects clip silently).
    const ctx = document.createElement('canvas').getContext('2d')!
    for (const s of document.querySelectorAll('select')) {
      if (!visible(s)) continue
      const cs = getComputedStyle(s)
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const longest = Math.max(...[...s.options].map((o) => ctx.measureText(o.text).width))
      // A native arrow takes about 20 px; with appearance: none our chevron sits inside the padding instead.
      const room = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - (cs.appearance === 'none' ? 0 : 20)
      if (longest > room + E) out.push(`select ${name(s)} clips its longest option (${Math.ceil(longest)} px in ${Math.floor(room)} px)`)
    }
    return [...new Set(out)]
  })
}

for (const width of [1024, 1280, 1920]) {
  test(`nothing spills out of its box at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/#/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    const check = async (where: string) => expect(await violations(page), where).toEqual([])
    await check('first run')
    await page.getByTestId('field-load').fill('8')
    await page.getByTestId('field-load').press('Enter')
    await page.getByTestId('try-6301').click()
    await check('6301 chosen with a load (fix and load panels)')
    await page.getByTestId('nav-export').click()
    await check('export menu')
    await page.keyboard.press('Escape')
    await page.getByTestId('nav-import').click()
    await page.getByTestId('import-file').setInputFiles({ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('"Shaft_d"= 12mm\n"Housing_bore"= 31.6mm\n"Housing_width"= 30mm\n') })
    await check('import summary')
    await page.getByTestId('import-file').setInputFiles('e2e/fixtures/cad/partly-broken.txt')
    await check('import panel with skipped values')
    await page.getByTestId('import-apply').click()
    await check('import warning banner')
    await page.getByTestId('nav-import').click()
    await page.getByTestId('import-file').setInputFiles('e2e/fixtures/cad/broken.txt')
    await check('import error')
    await page.keyboard.press('Escape')
    await page.getByTestId('reset').click().catch(() => {})
    await page.getByTestId('reset-confirm').click().catch(() => {})
    await page.getByTestId('nav-settings').click()
    await check('settings 2D with sample')
    await page.getByTestId('ds-view-3d').click()
    await page.getByTestId('ds-sample-near').click()
    await page.getByTestId('ds-axisWidget').selectOption('rgb')
    await check('settings 3D with sample')
    await page.getByTestId('settings-close').click()
    // D18: the longest housing option, and three mounting notes per bearing on Compare.
    await page.getByTestId('select-shaft-mat').selectOption('Aluminum 7075')
    await page.getByTestId('select-housing-mat').selectOption('PETG, 3D printed, solid')
    await check('aluminum shaft, printed housing')
    await page.getByTestId('cmp-6001').click()
    await page.getByTestId('cmp-6201').click()
    await page.goto('/#compare')
    await check('compare')
  })
}
