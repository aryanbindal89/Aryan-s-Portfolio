import { chromium, devices } from '@playwright/test'
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const seen = new Map()
function attach(page, tag) {
  page.on('pageerror', (e) => seen.set(`[${tag}] PAGEERROR ${e.message}`, (seen.get(`[${tag}] PAGEERROR ${e.message}`) || 0) + 1))
  page.on('console', (m) => {
    if (!['error', 'warning'].includes(m.type())) return
    const k = `[${tag}] ${m.type()} ${m.text().slice(0, 220)}`
    seen.set(k, (seen.get(k) || 0) + 1)
  })
}
const base = 'http://localhost:5173'
for (const quality of ['ultra', 'balanced']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await ctx.addInitScript((q) => localStorage.setItem('btc-preferences', JSON.stringify({ state: { theme: 'midnight', quality: q }, version: 1 })), quality)
  const p = await ctx.newPage(); attach(p, quality)
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' })
  await p.getByRole('dialog', { name: 'Introduction' }).waitFor({ state: 'detached', timeout: 30000 })
  for (const id of ['profile', 'loadout', 'missions', 'achievements', 'journey', 'contact']) { await p.evaluate((i) => document.getElementById(i)?.scrollIntoView(), id); await p.waitForTimeout(700) }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500)
  await p.getByRole('button', { name: /Switch theme/ }).click(); await p.waitForTimeout(6500)
  await p.getByRole('button', { name: /Switch theme/ }).click(); await p.waitForTimeout(6500)
  await p.keyboard.press('Control+k'); await p.waitForTimeout(300)
  for (const c of ['help', 'about', 'skills', 'projects', 'achievements', 'github', 'resume', 'whoami', 'sudo', 'crest', 'clear']) { await p.locator('#term-input').fill(c); await p.locator('#term-input').press('Enter'); await p.waitForTimeout(80) }
  await p.keyboard.press('Escape')
  await p.getByRole('button', { name: /Open RONIN AI/ }).click()
  await p.locator('#ronin-input').fill('what projects has he built?'); await p.locator('#ronin-input').press('Enter'); await p.waitForTimeout(1500)
  await p.keyboard.press('Escape')
  await p.goto(base + '/explore'); await p.waitForTimeout(5000)
  await p.keyboard.down('KeyW'); await p.waitForTimeout(1200); await p.keyboard.up('KeyW')
  await p.getByRole('button', { name: /Hall of Achievements/ }).click().catch(() => {}); await p.waitForTimeout(1500)
  await p.getByRole('link', { name: /Return to portfolio/ }).click(); await p.waitForTimeout(3000)
  await ctx.close()
}
const m = await browser.newContext({ ...devices['Pixel 7'] })
const mp = await m.newPage(); attach(mp, 'mobile')
await mp.goto(base + '/'); await mp.waitForTimeout(8000)
await mp.goto(base + '/projects'); await mp.waitForTimeout(3000)
await mp.goto(base + '/nope'); await mp.waitForTimeout(1500)
await browser.close()
for (const [k, n] of seen) console.log(n + 'x', k)
console.log('total distinct:', seen.size)
