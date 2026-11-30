import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

type Point = { x: number; y: number }
const SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#f3b44b"/></svg>'

test.beforeEach(async ({ page }) => {
  await page.route('**/assets/factorio/entity/*.png', (route) => route.fulfill({ contentType: 'image/svg+xml', body: SPRITE }))
})

const initialized = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Factorio Blueprint Designer', exact: true })).toBeVisible({ timeout: 30000 })
  await expect(page.locator('canvas')).toBeVisible()
}
const start = async (page: Page) => {
  await page.goto('/editor')
  await initialized(page)
}
const point = async (page: Page, x: number, y: number, scale = 1, pan: Point = { x: 0, y: 0 }) => {
  const bounds = await page.locator('canvas').boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  return { x: bounds.x + bounds.width / 2 + x * 40 * scale + pan.x,
    y: bounds.y + bounds.height / 2 + y * 40 * scale + pan.y }
}
const clickTile = async (page: Page, x: number, y: number) => {
  const target = await point(page, x + 0.5, y + 0.5)
  await page.mouse.click(target.x, target.y)
}
const drag = async (page: Page, from: Point, to: Point) => {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 8 })
  await page.mouse.up()
}
const placed = (page: Page) => page.getByLabel('Placed entities').getByRole('button')
const selectionCount = async (page: Page, count: number) => {
  await expect(page.getByRole('toolbar', { name: 'Editor tools' }).getByRole('status')).toHaveText(`${count} selected`)
  await expect(page.getByLabel('Placed entities').getByRole('button', { pressed: true })).toHaveCount(count)
}
const saved = async (page: Page) => expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()
const twoBelts = async (page: Page) => {
  await page.getByRole('button', { name: 'Transport belt 1 × 1 tiles', exact: true }).click()
  await clickTile(page, -3, 0)
  await clickTile(page, -2, 0)
  await page.getByRole('button', { name: 'Select (V)', exact: true }).click()
}

test('box selects, moves and deletes a group with atomic collision checks, history and persistence', async ({ page }) => {
  await start(page)
  await twoBelts(page)
  await page.getByRole('button', { name: 'Transport belt 1 × 1 tiles', exact: true }).click()
  await clickTile(page, 3, 0)
  await page.keyboard.press('v')
  const startPoint = await point(page, -4, -1)
  await page.mouse.move(startPoint.x, startPoint.y)
  await page.mouse.down()
  const end = await point(page, 0, 2)
  await page.mouse.move(end.x, end.y, { steps: 8 })
  await page.screenshot({ path: 'test-results/box-selection-drag.png', fullPage: true })
  await page.mouse.up()
  await selectionCount(page, 2)
  await expect(page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true })).toBeDisabled()
  await expect(page.getByLabel('Entity inspector')).toContainText('2 entities selected')
  await page.screenshot({ path: 'test-results/box-selection.png', fullPage: true })

  await drag(page, await point(page, -2.5, 0.5), await point(page, -1.5, 0.5))
  await expect(placed(page).nth(0)).toContainText('(-2, 0)')
  await expect(placed(page).nth(1)).toContainText('(-1, 0)')
  await selectionCount(page, 2)
  await drag(page, await point(page, -1.5, 0.5), await point(page, 2.5, 0.5))
  await expect(page.getByRole('status').filter({ hasText: 'Move blocked' })).toBeVisible()
  await expect(placed(page).nth(0)).toContainText('(-2, 0)')
  await expect(placed(page).nth(1)).toContainText('(-1, 0)')
  await page.keyboard.press('ArrowDown')
  await expect(placed(page).nth(0)).toContainText('(-2, 1)')
  await expect(placed(page).nth(1)).toContainText('(-1, 1)')
  await page.keyboard.press('Delete')
  await expect(placed(page)).toHaveCount(1)
  await selectionCount(page, 0)
  await page.keyboard.press('Control+z')
  await expect(placed(page)).toHaveCount(3)
  await expect(placed(page).nth(0)).toContainText('(-2, 1)')
  await selectionCount(page, 0)
  await saved(page)
  await page.reload()
  await initialized(page)
  await expect(placed(page)).toHaveCount(3)
  await expect(placed(page).nth(0)).toContainText('(-2, 1)')
  await expect(placed(page).nth(1)).toContainText('(-1, 1)')
  await selectionCount(page, 0)
  // Reload fits this six-tile layout around world (1, 1), at 100% zoom.
  const fittedPan = { x: -40, y: -40 }
  await drag(page, await point(page, -3, 0.5, 1, fittedPan), await point(page, 0.5, 2.5, 1, fittedPan))
  await selectionCount(page, 2)
  await page.keyboard.press('Delete')
  await saved(page)
  await page.reload()
  await initialized(page)
  await expect(placed(page)).toHaveCount(1)
  await expect(placed(page).first()).toContainText('(3, 0)')
})

test('reverse box selection uses rotated and partial footprints after camera zoom and pan', async ({ page }) => {
  await start(page)
  await page.getByRole('button', { name: 'Assembling machine 1 3 × 3 tiles', exact: true }).click()
  await clickTile(page, 0, 0)
  await page.getByRole('textbox', { name: 'Search entities' }).fill('pump')
  await page.getByRole('button', { name: 'Pump 1 × 2 tiles', exact: true }).click()
  await page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true }).click()
  await clickTile(page, 4, 0)
  await page.getByRole('button', { name: 'Select (V)', exact: true }).click()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await expect(page.getByLabel('Zoom level')).toHaveText('120%')
  const origin = await point(page, 0, 0)
  await page.mouse.move(origin.x, origin.y)
  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(origin.x + 45, origin.y - 30, { steps: 4 })
  await page.mouse.up({ button: 'middle' })
  const pan = { x: 45, y: -30 }
  // Starts outside both footprints and only clips the assembler and the
  // far end of the east-facing pump, exercising partial overlap.
  await drag(page, await point(page, 5.8, -0.5, 1.2, pan), await point(page, 2.5, 0.5, 1.2, pan))
  await selectionCount(page, 2)
  await drag(page, await point(page, -2, -2, 1.2, pan), await point(page, -1, -1, 1.2, pan))
  await selectionCount(page, 0)
  const entityPoint = await point(page, 1, 1, 1.2, pan)
  await page.mouse.click(entityPoint.x, entityPoint.y)
  await selectionCount(page, 1)
  const emptyPoint = await point(page, -1, -1, 1.2, pan)
  await page.mouse.click(emptyPoint.x, emptyPoint.y)
  await selectionCount(page, 0)
})

test('cancels selection previews on Escape, pointer loss, blur and tool/camera/document changes', async ({ page }) => {
  await start(page)
  await twoBelts(page)
  const bounds = await page.locator('canvas').boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  const startPoint = { x: bounds.x + 10, y: bounds.y + 10 }
  const endPoint = { x: bounds.x + bounds.width - 20, y: bounds.y + bounds.height - 80 }
  for (const reason of ['Escape', 'pointercancel', 'lostpointercapture', 'blur', 'tool', 'camera', 'document']) {
    await page.mouse.move(startPoint.x, startPoint.y)
    await page.mouse.down()
    await page.mouse.move(endPoint.x, endPoint.y, { steps: 4 })
    if (reason === 'Escape') await page.keyboard.press('Escape')
    else if (reason === 'tool') { await page.keyboard.press('e'); await page.keyboard.press('v') }
    else if (reason === 'camera') await page.keyboard.press('Home')
    else if (reason === 'document') {
      await page.getByRole('button', { name: 'New blueprint', exact: true }).dispatchEvent('click')
      await page.getByRole('button', { name: 'My first blueprint', exact: true }).dispatchEvent('click')
    } else if (reason === 'blur') await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    else await page.locator('canvas').dispatchEvent(reason)
    await page.mouse.up()
    await selectionCount(page, 0)
    await expect(placed(page).nth(0)).toContainText('(-3, 0)')
    await expect(placed(page).nth(1)).toContainText('(-2, 0)')
  }
  await saved(page)
  await page.reload()
  await initialized(page)
  await expect(placed(page).nth(0)).toContainText('(-3, 0)')
  await expect(placed(page).nth(1)).toContainText('(-2, 0)')
})

test('cancels group move previews and keeps committed positions after real pointer-capture loss', async ({ page }) => {
  await start(page)
  await twoBelts(page)
  for (const reason of ['Escape', 'pointercancel', 'capture', 'blur', 'tool']) {
    await drag(page, await point(page, -4, -1), await point(page, 0, 2))
    await selectionCount(page, 2)
    await page.locator('canvas').evaluate((canvas) => {
      canvas.addEventListener('pointerdown', (event) => {
        if (event instanceof PointerEvent) canvas.dataset.testPointerId = String(event.pointerId)
      }, { once: true })
    })
    const from = await point(page, -2.5, 0.5)
    const to = await point(page, -0.5, 1.5)
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(to.x, to.y, { steps: 4 })
    if (reason === 'Escape') await page.keyboard.press('Escape')
    else if (reason === 'tool') { await page.keyboard.press('h'); await page.keyboard.press('v') }
    else if (reason === 'blur') await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    else if (reason === 'capture') {
      await page.locator('canvas').evaluate((canvas) => {
        const id = Number(canvas.dataset.testPointerId)
        if (!canvas.hasPointerCapture(id)) throw new Error('Expected active pointer capture')
        canvas.releasePointerCapture(id)
      })
      // Native lostpointercapture is delivered before the next pointer event.
      await page.mouse.move(to.x + 1, to.y)
    } else await page.locator('canvas').dispatchEvent('pointercancel')
    await page.mouse.up()
    await selectionCount(page, reason === 'Escape' ? 0 : 2)
    await expect(placed(page).nth(0)).toContainText('(-3, 0)')
    await expect(placed(page).nth(1)).toContainText('(-2, 0)')
  }
  await saved(page)
  await page.reload()
  await initialized(page)
  await expect(placed(page).nth(0)).toContainText('(-3, 0)')
  await expect(placed(page).nth(1)).toContainText('(-2, 0)')
})
