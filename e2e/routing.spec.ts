import { expect as baseExpect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const expect = baseExpect.configure({ timeout: 15000 })
const SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#f3b44b"/></svg>'
const editorReady = (page: Page) => expect(page.getByRole('main', { name: 'Blueprint editor', exact: true })).toBeVisible()
const saved = (page: Page) => expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()
const rename = async (page: Page, name: string) => {
  await page.getByRole('button', { name: 'Rename blueprint', exact: true }).click()
  await page.getByRole('textbox', { name: 'Blueprint name' }).fill(name)
  await page.getByRole('dialog').getByRole('button', { name: 'Rename blueprint', exact: true }).click()
}

test.beforeEach(async ({ page }) => {
  await page.route('**/assets/factorio/entity/*.png', (route) => route.fulfill({ contentType: 'image/svg+xml', body: SPRITE }))
})

test('welcome is accessible, defers initialization, and guest entry navigates without a document reload', async ({ page }) => {
  let documents = 0
  let sprites = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) documents++
    if (request.url().includes('/assets/factorio/')) sprites++
  })
  await page.addInitScript(() => {
    let opens = 0
    const open = indexedDB.open.bind(indexedDB)
    indexedDB.open = (...args) => { opens++; return open(...args) }
    Object.defineProperty(window, 'storageOpenCount', { get: () => opens })
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Welcome to your factory planning desk.' })).toBeVisible()
  await expect(page.getByRole('img', { name: 'Factorio Blueprint Maker' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Login' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Register' })).toBeDisabled()
  await expect(page.getByText('Login and registration are planned for after V1.')).toBeVisible()
  expect(await page.evaluate(() => Reflect.get(window, 'storageOpenCount'))).toBe(0)
  expect(sprites).toBe(0)
  await page.screenshot({ path: 'test-results/welcome-screen.png', fullPage: true })
  await page.setViewportSize({ width: 360, height: 640 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/welcome-screen-small.png', fullPage: true })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Continue as Guest' })).toBeFocused()
  await page.keyboard.press('Enter')
  await editorReady(page)
  await expect(page).toHaveURL('/editor')
  expect(documents).toBe(1)
})

test('guest routes preserve edited entities through history, offline navigation, refresh and direct links', async ({ page, context }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await rename(page, 'Routing factory')
  await page.getByRole('button', { name: 'Transport belt 1 × 1 tiles', exact: true }).click()
  const canvas = await page.locator('canvas').boundingBox()
  if (!canvas) throw new Error('Expected editor canvas')
  await page.mouse.click(canvas.x + canvas.width / 2 + 20, canvas.y + canvas.height / 2 + 20)
  await saved(page)
  await page.getByRole('link', { name: 'Welcome', exact: true }).click()
  await expect(page).toHaveURL('/')
  await context.setOffline(true)
  await page.goBack()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Routing factory' })).toBeVisible()
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(1)
  await page.goForward()
  await expect(page.getByRole('link', { name: 'Continue as Guest' })).toBeVisible()
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await context.setOffline(false)
  await page.reload()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Routing factory' })).toBeVisible()
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(1)
  await page.screenshot({ path: 'test-results/guest-editor.png', fullPage: true })
  await page.goto('/unknown/nested-route')
  await expect(page.getByRole('heading', { name: 'Page not found.' })).toBeVisible()
  await page.screenshot({ path: 'test-results/route-not-found.png', fullPage: true })
  await page.getByRole('link', { name: 'Open editor' }).click()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Routing factory' })).toBeVisible()
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(1)
})

test('navigation waits for a pending IndexedDB transaction and then continues automatically', async ({ page }) => {
  await page.goto('/editor')
  await editorReady(page)
  await saved(page)
  await page.evaluate(() => {
    let hold = true
    const transaction = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const result = transaction.apply(this, args)
      if (args[0] === 'workspace' && args[1] === 'readwrite') {
        const keepAlive = () => {
          if (hold) result.objectStore('workspace').get('local').onsuccess = keepAlive
        }
        keepAlive()
      }
      return result
    }
    Object.defineProperty(window, 'releaseSave', { value: () => { hold = false } })
  })
  await rename(page, 'Pending factory')
  await page.getByRole('link', { name: 'Welcome', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Saving your workspace' })).toBeVisible()
  await expect(page).toHaveURL('/editor')
  await page.evaluate(() => {
    const release: unknown = Reflect.get(window, 'releaseSave')
    if (typeof release === 'function') release()
  })
  await expect(page).toHaveURL('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await page.reload()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Pending factory' })).toBeVisible()
})

test('browser Back preserves an unsubmitted rename until it is applied or canceled', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await saved(page)
  await page.getByRole('button', { name: 'Rename blueprint', exact: true }).click()
  await page.getByRole('textbox', { name: 'Blueprint name' }).fill('Unsubmitted name')
  await page.evaluate(() => history.back())
  await expect(page.getByRole('dialog', { name: 'Finish renaming before leaving' })).toBeVisible()
  await page.getByRole('button', { name: 'Stay in editor' }).click()
  await expect(page.getByRole('textbox', { name: 'Blueprint name' })).toHaveValue('Unsubmitted name')
  await page.getByRole('dialog', { name: 'Rename blueprint', exact: true }).getByRole('button', { name: 'Rename blueprint', exact: true }).click()
  await saved(page)
  await page.getByRole('link', { name: 'Welcome', exact: true }).click()
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Unsubmitted name' })).toBeVisible()
})

test('failed saves block links and browser back, support staying and retrying, and warn before closing', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await saved(page)
  await page.evaluate(() => {
    const open = indexedDB.open.bind(indexedDB)
    indexedDB.open = () => { throw new DOMException('Storage full', 'QuotaExceededError') }
    Object.defineProperty(window, 'restoreStorage', { value: () => { indexedDB.open = open } })
  })
  await rename(page, 'Unsaved factory')
  await expect(page.getByRole('alert')).toContainText('Changes are only in memory')
  await page.getByRole('link', { name: 'Welcome', exact: true }).click()
  await expect(page.getByRole('dialog', { name: 'Save before leaving' })).toBeVisible()
  await page.getByRole('button', { name: 'Stay in editor' }).click()
  await expect(page).toHaveURL('/editor')
  const dialogEvent = page.waitForEvent('dialog')
  await page.close({ runBeforeUnload: true })
  const dialog = await dialogEvent
  expect(dialog.type()).toBe('beforeunload')
  await dialog.dismiss()
  // goBack waits for a document navigation, so exercise the browser history API
  // and observe the client router's blocked POP transition directly.
  await page.evaluate(() => history.back())
  await expect(page.getByRole('dialog', { name: 'Save before leaving' })).toBeVisible()
  await page.getByRole('button', { name: 'Retry save and continue' }).click()
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Changes are only in memory')
  await page.screenshot({ path: 'test-results/navigation-save-error.png', fullPage: true })
  await page.evaluate(() => {
    const restore: unknown = Reflect.get(window, 'restoreStorage')
    if (typeof restore === 'function') restore()
  })
  await page.getByRole('button', { name: 'Retry save and continue' }).click()
  await expect(page).toHaveURL('/')
  await page.getByRole('link', { name: 'Continue as Guest' }).click()
  await editorReady(page)
  await page.reload()
  await editorReady(page)
  await expect(page.getByRole('heading', { name: 'Unsaved factory' })).toBeVisible()
})
