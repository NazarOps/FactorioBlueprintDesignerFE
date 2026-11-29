import { expect as baseExpect, test } from '@playwright/test'
import type { Route } from '@playwright/test'

const expect = baseExpect.configure({ timeout: 15000 })

// Distributable fixture; startup tests do not depend on ignored original assets.
const SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#f3b44b"/></svg>'
const fulfillSprite = (route: Route) => route.fulfill({ contentType: 'image/svg+xml', body: SPRITE })

test('cold startup reports completed work, blocks editing, and warm startup reuses IndexedDB sprites offline', async ({ page, context }) => {
  const pending: Route[] = []
  let hold = true
  let requests = 0
  await page.route('**/assets/factorio/entity/*.png', async (route) => {
    requests++
    if (hold) pending.push(route)
    else await fulfillSprite(route)
  })
  await page.goto('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  const screen = page.getByRole('main', { name: 'Application initialization' })
  const progress = page.getByRole('progressbar', { name: 'Application loading progress' })
  await expect(screen.getByRole('img', { name: 'Factorio Blueprint Maker' })).toBeVisible()
  await expect(screen.getByRole('status')).toContainText('Loading sprites')
  await expect(page.getByRole('button', { name: 'Create blueprint', exact: true })).toHaveCount(0)
  await expect.poll(() => pending.length).toBe(6)
  const before = Number(await progress.getAttribute('aria-valuenow'))
  const first = pending.shift()
  if (!first) throw new Error('Expected an outstanding sprite')
  await fulfillSprite(first)
  await expect.poll(async () => Number(await progress.getAttribute('aria-valuenow'))).toBe(before + 1)
  await expect(progress).toHaveAttribute('aria-valuemax', '123')
  await page.screenshot({ path: 'test-results/startup-loading.png', fullPage: true })
  hold = false
  await Promise.all(pending.splice(0).map(fulfillSprite))
  await expect(screen).toHaveCount(0)
  await expect(page.locator('canvas')).toBeVisible()
  expect(requests).toBe(118)
  await expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()
  await page.getByRole('button', { name: 'Rename blueprint', exact: true }).click()
  await page.getByRole('textbox', { name: 'Blueprint name' }).fill('Cached factory')
  await page.getByRole('dialog').getByRole('button', { name: 'Rename blueprint', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()

  // Route interception disables the HTTP cache: any sprite request here would fail.
  await page.unroute('**/assets/factorio/entity/*.png')
  let warmRequests = 0
  await page.route('**/assets/factorio/entity/*.png', (route) => { warmRequests++; return route.abort() })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Cached factory' })).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('main', { name: 'Application initialization' })).toHaveCount(0)
  expect(warmRequests).toBe(0)
  const palette = page.getByRole('region', { name: 'Entity palette' })
  await expect(palette.locator('img')).toHaveCount(118)
  await context.setOffline(true)
  await palette.getByRole('button', { name: 'Transport belt 1 × 1 tiles', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true })).toBeEnabled()
})

test('missing sprites and failed cache writes allow editing with clear fallback feedback', async ({ page }) => {
  await page.addInitScript(() => {
    const transaction = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const result = transaction.apply(this, args)
      if (args[0] === 'assets' && args[1] === 'readwrite') queueMicrotask(() => result.abort())
      return result
    }
  })
  await page.route('**/assets/factorio/entity/*.png', (route) => route.request().url().endsWith('/pump.png')
    ? route.fulfill({ status: 404, body: '' }) : fulfillSprite(route))
  await page.goto('/editor')
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Sprites could not be cached' })).toContainText('1 sprite unavailable')
  await page.getByRole('textbox', { name: 'Search entities' }).fill('pump')
  await expect(page.getByRole('button', { name: 'Pump 1 × 2 tiles', exact: true }).locator('img')).toHaveCount(0)
  await page.getByRole('button', { name: 'Pump 1 × 2 tiles', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true })).toBeEnabled()
  await expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()
})

test('storage failure stays on the loader, preserves saves, and retries successfully with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const open = indexedDB.open.bind(indexedDB)
    indexedDB.open = () => { throw new Error('Storage blocked') }
    Object.defineProperty(window, 'restoreStorage', { value: () => { indexedDB.open = open } })
  })
  await page.route('**/assets/factorio/entity/*.png', fulfillSprite)
  await page.goto('/editor')
  await expect(page.getByRole('alert')).toContainText('Your existing saves have not been replaced')
  await expect(page.locator('canvas')).toHaveCount(0)
  await page.evaluate(() => {
    const restore: unknown = Reflect.get(window, 'restoreStorage')
    if (typeof restore === 'function') restore()
  })
  await page.getByRole('button', { name: 'Retry storage' }).click()
  await expect(page.locator('canvas')).toBeVisible()
  await expect(page.getByRole('main', { name: 'Application initialization' })).toHaveCount(0)
})

test('corrupt and missing cached sprites are fetched again while valid cached sprites are reused', async ({ page }) => {
  await page.route('**/assets/factorio/entity/*.png', fulfillSprite)
  await page.goto('/editor')
  await expect(page.locator('canvas')).toBeVisible()
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('factorio-blueprint-designer')
      request.onsuccess = () => {
        const database = request.result
        const transaction = database.transaction('assets', 'readwrite')
        const store = transaction.objectStore('assets')
        const entry = store.openCursor()
        entry.onsuccess = () => {
          const cursor = entry.result
          if (!cursor) throw new Error('Expected saved sprites')
          const sprites: unknown = cursor.value
          if (typeof sprites !== 'object' || sprites === null) throw new Error('Expected a sprite map')
          Reflect.set(sprites, 'pump', new Blob(['corrupt'], { type: 'image/png' }))
          Reflect.deleteProperty(sprites, 'transport-belt')
          cursor.update(sprites)
        }
        transaction.oncomplete = () => { database.close(); resolve() }
        transaction.onabort = () => { database.close(); reject(transaction.error) }
      }
      request.onerror = () => reject(request.error)
    })
  })
  await page.unroute('**/assets/factorio/entity/*.png')
  const fetched: string[] = []
  await page.route('**/assets/factorio/entity/*.png', (route) => {
    fetched.push(route.request().url().split('/').at(-1) ?? '')
    return fulfillSprite(route)
  })
  await page.reload()
  await expect(page.locator('canvas')).toBeVisible()
  expect(fetched.sort()).toEqual(['pump.png', 'transport-belt.png'])
  await expect(page.getByRole('region', { name: 'Entity palette' }).locator('img')).toHaveCount(118)
})

test('renderer failure keeps the loading screen visible and offers reload recovery', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: () => null,
    })
    Object.defineProperty(navigator, 'gpu', { value: undefined })
  })
  await page.route('**/assets/factorio/entity/*.png', fulfillSprite)
  await page.goto('/editor')
  await expect(page.getByRole('alert')).toContainText('Enable WebGL')
  await expect(page.getByRole('button', { name: 'Reload editor' })).toBeVisible()
  await expect(page.getByRole('main', { name: 'Application initialization' })).toBeVisible()
  await expect(page.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow', '123')
})

test('the loader fits a small viewport and respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const pending: Route[] = []
  let hold = true
  await page.route('**/assets/factorio/entity/*.png', (route) => {
    if (hold) { pending.push(route); return }
    return fulfillSprite(route)
  })
  await page.goto('/editor')
  const screen = page.getByRole('main', { name: 'Application initialization' })
  await expect(screen.getByRole('status')).toContainText('Loading sprites')
  const spinner = screen.getByRole('status').locator('svg')
  await expect(spinner).toHaveCSS('animation-name', 'none')
  expect(await screen.evaluate((element) => element.scrollWidth <= window.innerWidth)).toBe(true)
  const logo = await screen.getByRole('img').boundingBox()
  const progress = await screen.getByRole('progressbar').boundingBox()
  expect(logo?.y).toBeGreaterThanOrEqual(0)
  expect((progress?.y ?? 0) + (progress?.height ?? 0)).toBeLessThan(640)
  await page.screenshot({ path: 'test-results/startup-loading-small.png' })
  hold = false
  await Promise.all(pending.splice(0).map(fulfillSprite))
  await expect(screen).toHaveCount(0)
})
