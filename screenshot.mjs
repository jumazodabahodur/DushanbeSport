import { chromium } from 'playwright'

const OUT = 'public/uploads'
const URL = 'http://localhost:3000'

// Use installed system Edge to avoid needing a separate Chromium download
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
})

const page = await browser.newPage()
await page.setViewportSize({ width: 1440, height: 900 })

// 1. Hero — начальное состояние
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 20000 })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${OUT}/shot_1_hero.png` })
console.log('shot_1_hero.png')

// 2. Середина — 3D поле на ~40% анимации
await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }))
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/shot_2_midscroll.png` })
console.log('shot_2_midscroll.png')

// 3. Финал — карточки
await page.evaluate(() => window.scrollTo({ top: 5000, behavior: 'instant' }))
await page.waitForTimeout(1000)
await page.screenshot({ path: `${OUT}/shot_3_cards.png` })
console.log('shot_3_cards.png')

await browser.close()
