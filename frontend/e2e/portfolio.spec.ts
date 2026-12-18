import { expect, test, type Page } from '@playwright/test'

// Static quality keeps these tests fast and independent of GPU support.
async function prep(page: Page, { intro = false, theme = 'midnight' } = {}) {
  await page.addInitScript(
    ([skipIntro, th]) => {
      if (skipIntro) sessionStorage.setItem('btc-intro-seen', '1')
      // only seed preferences once, so tests can check that changes persist across reloads
      if (!localStorage.getItem('btc-preferences')) localStorage.setItem('btc-preferences', JSON.stringify({ state: { theme: th, quality: 'static' }, version: 1 }))
    },
    [!intro, theme] as const,
  )
  // keep e2e independent of a running backend: the app must work on its fallback content
  await page.route('**/api/v1/**', (r) => r.abort())
}

test('intro plays, can be skipped with Escape and reveals the hero', async ({ page }) => {
  await prep(page, { intro: true })
  await page.goto('/')
  await expect(page.getByRole('dialog', { name: 'Introduction' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Introduction' })).toBeHidden({ timeout: 5000 })
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/ARYAN\s*AGRAWAL/)
})

test('intro is not replayed within the same session', async ({ page }) => {
  await prep(page, { intro: true })
  await page.goto('/')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.getByRole('dialog', { name: 'Introduction' })).toHaveCount(0)
})

test('all main sections render with confirmed content only', async ({ page }) => {
  await prep(page)
  await page.goto('/')
  for (const id of ['profile', 'loadout', 'missions', 'achievements', 'journey', 'contact']) await expect(page.locator(`#${id}`)).toBeAttached()
  await expect(page.getByText('Ideathon 2026 Runner-Up').first()).toBeAttached()
  await expect(page.getByRole('link', { name: /github/i }).first()).toHaveAttribute('href', /github\.com\/aryanbindal89/)
  const text = await page.locator('body').innerText()
  expect(text).not.toMatch(/\b\d{2,3}\s?%/) // no fake skill percentages
  expect(text).not.toMatch(/lorem ipsum|TODO|TO CONFIRM/i)
  await expect(page.getByRole('link', { name: /download resume/i })).toHaveCount(0) // no resume uploaded
})

test('deep link scrolls to its section and sets the title', async ({ page }) => {
  await prep(page)
  await page.goto('/projects')
  await expect(page).toHaveTitle(/Projects/)
  await expect(page.locator('#missions')).toBeInViewport({ ratio: 0.1 })
})

test('mission card opens, closes with Escape and only one is open', async ({ page }) => {
  await prep(page)
  await page.goto('/projects')
  await page.getByRole('button', { name: /Open mission 01/ }).click()
  await expect(page.getByRole('region', { name: /details/ })).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('region', { name: /details/ })).toHaveCount(0)
})

test('theme toggle switches theme and persists', async ({ page }) => {
  await prep(page)
  await page.goto('/')
  await page.getByRole('button', { name: /Switch theme/ }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'celestial', { timeout: 10_000 })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'celestial')
})

test('terminal runs only predefined commands', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut test')
  await prep(page)
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const term = page.getByRole('dialog', { name: 'Developer terminal' })
  await expect(term).toBeVisible()
  const input = term.locator('#term-input')
  await input.fill('help')
  await input.press('Enter')
  await expect(term).toContainText('achievements')
  await input.fill('alert(document.cookie)')
  await input.press('Enter')
  await expect(term).toContainText('command not found')
  await page.keyboard.press('Escape')
  await expect(term).toBeHidden()
})

test('contact section shows email, phone and LinkedIn links', async ({ page }) => {
  await prep(page)
  await page.goto('/contact')
  const section = page.locator('#contact')
  await expect(section.locator('a[href="mailto:aryan.agr90452@gmail.com"]')).toBeVisible()
  await expect(section.locator('a[href="tel:+919045241620"]')).toBeVisible()
  await expect(section.locator('a[href="https://www.linkedin.com/in/aryan-agrawal-2026-cse/"]')).toBeVisible()
  await expect(section.locator('form')).toHaveCount(0)
})

test('RONIN AI answers from public data when the API is unavailable', async ({ page }) => {
  await prep(page)
  await page.goto('/')
  await page.getByRole('button', { name: /assistant/i }).first().click()
  const dlg = page.getByRole('dialog', { name: /RONIN AI/ })
  await dlg.getByRole('textbox').fill('Tell me about AIChat')
  await dlg.getByRole('textbox').press('Enter')
  await expect(dlg).toContainText('github.com/aryanbindal89/AIChat', { timeout: 10_000 })
})

test('mobile menu works and page has no horizontal overflow', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await prep(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  // a wider-than-screen element makes mobile browsers widen the layout viewport
  expect(await page.evaluate(() => window.innerWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

test('explore mode loads lazily and offers a way back', async ({ page }) => {
  await prep(page)
  await page.goto('/explore')
  await expect(page.getByRole('link', { name: /Return to portfolio/ })).toBeVisible({ timeout: 15_000 })
  await expect(page.getByRole('navigation', { name: 'Teleport to location' })).toBeVisible()
  await page.getByRole('link', { name: /Return to portfolio/ }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('unknown routes show the 404 page', async ({ page }) => {
  await prep(page)
  await page.goto('/does-not-exist')
  await expect(page.getByRole('heading', { name: 'This path leads nowhere.' })).toBeVisible()
})

test('prerendered HTML contains real content for crawlers', async ({ request }) => {
  const html = await (await request.get('/projects/')).text()
  expect(html).toContain('<title>Projects — Aryan Agrawal</title>')
  expect(html).toContain('AIChat')
  expect(html).toContain('application/ld+json')
})

test.describe('resilience', () => {
  test('page still works when the 3D scene chunk cannot be downloaded', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      sessionStorage.setItem('btc-intro-seen', '1')
      localStorage.setItem('btc-preferences', JSON.stringify({ state: { theme: 'midnight', quality: 'balanced' }, version: 1 }))
    })
    await page.route('**/api/v1/**', (r) => r.abort())
    await page.route(/HeroScene-.*\.js$/, (r) => r.abort())
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/ARYAN/)
    await expect(page.locator('#missions')).toBeAttached()
    await page.waitForTimeout(1500)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible() // app did not unmount
  })

  test('theme still switches when the transition chunk cannot be downloaded', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('btc-intro-seen', '1')
      localStorage.setItem('btc-preferences', JSON.stringify({ state: { theme: 'midnight', quality: 'static' }, version: 1 }))
    })
    await page.route('**/api/v1/**', (r) => r.abort())
    await page.route(/ThemeTransition-.*\.js$/, (r) => r.abort())
    await page.goto('/')
    await page.getByRole('button', { name: /Switch theme/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'celestial', { timeout: 8000 })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button', { name: /Switch theme/ })).toHaveAttribute('aria-busy', 'false')
  })

  test('explore mode shows a retry message when its 3D chunk fails', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('btc-preferences', JSON.stringify({ state: { theme: 'midnight', quality: 'balanced' }, version: 1 })))
    await page.route('**/api/v1/**', (r) => r.abort())
    await page.route(/RealmScene-.*\.js$/, (r) => r.abort())
    await page.goto('/explore')
    await expect(page.getByText('The realm could not load')).toBeVisible({ timeout: 15_000 })
    await expect(page.getByRole('link', { name: /Return to portfolio/ })).toBeVisible()
  })
})
