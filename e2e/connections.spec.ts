import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ENTITY_DEFINITIONS } from '../src/features/blueprints/entityDefinitions.js'
import type { Prototype } from '../src/features/blueprints/entityDefinitions.js'

type Point = { x: number; y: number }
const SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="#ef42ef"/></svg>'
const rendererWarnings = new WeakMap<Page, string[]>()

test.beforeEach(({ page }) => {
  const warnings: string[] = []
  rendererWarnings.set(page, warnings)
  page.on('console', (message) => {
    if (message.text().includes('PixiJS Deprecation Warning')) warnings.push(message.text())
  })
})
test.afterEach(({ page }) => expect(rendererWarnings.get(page)).toEqual([]))

const ready = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Factorio Blueprint Designer', exact: true })).toBeVisible({ timeout: 30000 })
  await expect(page.locator('canvas')).toBeVisible()
}
const start = async (page: Page, missingSprites = false, missingPrototype?: Prototype) => {
  await page.route('**/assets/factorio/entity/*.png', (route) => missingSprites
    || (missingPrototype !== undefined && route.request().url().endsWith(`/${missingPrototype}.png`))
    ? route.abort() : route.fulfill({ contentType: 'image/svg+xml', body: SPRITE }))
  await page.goto('/editor')
  await ready(page)
}
const canvasPoint = async (page: Page, x: number, y: number): Promise<Point> => {
  const bounds = await page.locator('canvas').boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  return { x: bounds.x + bounds.width / 2 + x * 40, y: bounds.y + bounds.height / 2 + y * 40 }
}
const clickTile = async (page: Page, x: number, y: number) => {
  const point = await canvasPoint(page, x + 0.5, y + 0.5)
  await page.mouse.click(point.x, point.y)
}
const palette = async (page: Page, name: Prototype) => {
  await page.getByRole('textbox', { name: 'Search entities' }).fill(name)
  const definition = ENTITY_DEFINITIONS[name]
  await page.getByRole('region', { name: 'Entity palette' }).getByRole('button', {
    name: `${definition.name} ${definition.width} × ${definition.height} tiles`, exact: true,
  }).click()
}
const rotate = async (page: Page, times = 1) => {
  for (let i = 0; i < times; i++) await page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true }).click()
}
const select = async (page: Page, index: number) => page.getByLabel('Placed entities').getByRole('button').nth(index).click()
const saved = async (page: Page) => expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()

// Read pixels from Playwright's actual WebGL screenshot, not an internal scene
// or a preserveDrawingBuffer-dependent canvas read. No original assets needed.
const pixels = async (page: Page, points: Point[], center: Point = { x: 0, y: 0 }, zoom = 1): Promise<number[][]> => {
  await page.mouse.move(10, 10)
  const canvas = page.locator('canvas')
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  const screenshot = await canvas.screenshot()
  return page.evaluate(async ({ png, coordinates }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const output = document.createElement('canvas')
    output.width = image.width
    output.height = image.height
    const context = output.getContext('2d')
    if (!context) throw new Error('Screenshot decoder unavailable')
    context.drawImage(image, 0, 0)
    return coordinates.map(({ x, y }) => Array.from(context.getImageData(Math.floor(x), Math.floor(y), 1, 1).data).slice(0, 3))
  }, { png: screenshot.toString('base64'), coordinates: points.map((point) => ({
    x: bounds.width / 2 + (point.x - center.x) * 40 * zoom,
    y: bounds.height / 2 + (point.y - center.y) * 40 * zoom,
  })) })
}
const expectTrack = (colors: number[][]) => {
  for (const color of colors) expect(Math.max(...color), `Expected track, got ${color}`).toBeGreaterThan(70)
}
const expectGround = (colors: number[][]) => {
  for (const color of colors) expect(Math.max(...color), `Expected ground, got ${color}`).toBeLessThan(55)
}

test('connected entities preserve available artwork on initial load and warm-cache restoration', async ({ page }) => {
  let spriteRequests = 0
  page.on('request', (request) => {
    if (request.url().includes('/assets/factorio/entity/')) spriteRequests++
  })
  await start(page)
  const placements = [
    ['transport-belt', -4, -2], ['fast-transport-belt', -3, -2],
    ['express-transport-belt', -2, -2], ['turbo-transport-belt', -1, -2],
    ['pipe', 1, -2], ['heat-pipe', 2, -2], ['stone-wall', 3, -2],
    ['gate', -3, 1], ['pipe-to-ground', -2, 1], ['infinity-pipe', 0, 1], ['heat-interface', 2, 1],
  ] as const
  for (const [prototype, x, y] of placements) {
    await palette(page, prototype)
    await clickTile(page, x, y)
  }
  const centers = placements.map(([, x, y]) => ({ x: x + 0.5, y: y + 0.5 }))
  expect(await pixels(page, centers)).toEqual(placements.map(() => [239, 66, 239]))
  const coldRequests = spriteRequests
  await saved(page)
  await page.reload()
  await ready(page)
  expect(spriteRequests).toBe(coldRequests)
  expect(await pixels(page, centers)).toEqual(placements.map(() => [239, 66, 239]))
})

test('only entities with unavailable artwork use schematic-only graphics', async ({ page }) => {
  await start(page, false, 'pipe')
  await expect(page.getByRole('status').filter({ hasText: '1 sprite unavailable' })).toBeVisible()
  await palette(page, 'transport-belt')
  await clickTile(page, -1, 0)
  await palette(page, 'pipe')
  await clickTile(page, 1, 0)
  const colors = await pixels(page, [{ x: -0.5, y: 0.5 }, { x: 1.5, y: 0.5 }])
  expect(colors[0]).toEqual([239, 66, 239])
  expect(colors[1]).not.toEqual([239, 66, 239])
  expectTrack([colors[1]])
})

test('all belt tiers meet at tile edges in every flow direction, including zoom', async ({ page }) => {
  await start(page)
  await palette(page, 'transport-belt')
  for (const y of [-1, 0, 1]) await clickTile(page, -4, y)
  await palette(page, 'fast-transport-belt')
  await rotate(page)
  for (const x of [-2, -1, 0]) await clickTile(page, x, -3)
  await palette(page, 'express-transport-belt')
  await rotate(page)
  for (const y of [-3, -2, -1]) await clickTile(page, 3, y)
  await palette(page, 'turbo-transport-belt')
  await rotate(page)
  for (const x of [-1, 0, 1]) await clickTile(page, x, 2)
  const seams = [-0.04, 0, 0.04].flatMap((offset) => [
    { x: -3.5, y: offset }, { x: -1 + offset, y: -2.5 },
    { x: 3.5, y: -2 + offset }, { x: offset, y: 2.5 },
  ])
  expectTrack(await pixels(page, seams))
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  expectTrack(await pixels(page, seams, { x: 0, y: 0 }, 1.2))
  await saved(page)
  await page.screenshot({ path: 'test-results/connected-belts.png', fullPage: true })
})

test('belt corners update with side loading, movement, rotation, deletion, history and restored saves', async ({ page }) => {
  await start(page, true)
  await palette(page, 'transport-belt')
  await clickTile(page, 0, 0)
  await rotate(page)
  await clickTile(page, -1, 0)
  // A west input bends north; the unused south edge is empty.
  const probe = [{ x: 0.5, y: 0.94 }]
  expectGround(await pixels(page, probe))
  await select(page, 1)
  await rotate(page)
  expectTrack(await pixels(page, probe))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectGround(await pixels(page, probe))
  await page.getByRole('button', { name: 'Redo (Ctrl/⌘ Shift Z)', exact: true }).click()
  expectTrack(await pixels(page, probe))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  await select(page, 1)
  await page.locator('canvas').focus()
  await page.keyboard.press('ArrowLeft')
  expectTrack(await pixels(page, probe))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectGround(await pixels(page, probe))
  await select(page, 1)
  await page.getByRole('button', { name: 'Delete selected (Del)', exact: true }).click()
  expectTrack(await pixels(page, probe))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectGround(await pixels(page, probe))
  await palette(page, 'transport-belt')
  await rotate(page, 3) // Placement direction returns from East to North.
  await clickTile(page, 0, 1)
  expectTrack(await pixels(page, probe))
  expectTrack(await pixels(page, [{ x: 0.025, y: 0.5 }]))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectGround(await pixels(page, probe))
  await saved(page)
  await page.reload()
  await ready(page)
  // Fit after reload centers the two saved tiles at world (0, 0.5).
  expectGround(await pixels(page, probe, { x: 0, y: 0.5 }))
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(2)
})

test('pipes, heat pipes and walls connect through runs and junctions, with distinct networks and oriented endpoints', async ({ page }) => {
  await start(page, true)
  for (const [prototype, y] of [['pipe', -3], ['heat-pipe', 0], ['stone-wall', 3]] as const) {
    await palette(page, prototype)
    for (const x of [-3, -2, -1]) await clickTile(page, x, y)
    await clickTile(page, -2, y - 1)
  }
  const seams = [-3, 0, 3].flatMap((y) => [-0.04, 0, 0.04].map((offset) => ({ x: -2 + offset, y: y + 0.5 })))
  expectTrack(await pixels(page, seams))
  await palette(page, 'heat-pipe')
  await clickTile(page, 0, -3) // Does not join the adjacent fluid pipe.
  expectGround(await pixels(page, [{ x: -0.04, y: -2.5 }]))
  await palette(page, 'pipe-to-ground')
  await rotate(page, 3)
  await clickTile(page, 0, -4) // West-facing surface port.
  await palette(page, 'pipe')
  await clickTile(page, -1, -4)
  expectTrack(await pixels(page, [{ x: 0, y: -3.5 }]))
  await select(page, 13)
  await rotate(page)
  expectGround(await pixels(page, [{ x: -0.04, y: -3.5 }]))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectTrack(await pixels(page, [{ x: 0, y: -3.5 }]))
  await saved(page)
  await page.screenshot({ path: 'test-results/connected-networks.png', fullPage: true })
  await page.reload()
  await ready(page)
  expectTrack(await pixels(page, seams, { x: -1, y: 0 }))
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(15)
})

test('fixed pump ports join pipes while unconnected sides stay closed', async ({ page }) => {
  // Inspect connection geometry without opaque artwork covering a closed side.
  await start(page, true)
  await palette(page, 'pump')
  await rotate(page)
  await clickTile(page, 0, 0)
  await palette(page, 'pipe')
  await clickTile(page, -1, 0)
  await clickTile(page, 2, 0)
  await clickTile(page, 0, -1)
  expectTrack(await pixels(page, [{ x: 0, y: 0.5 }, { x: 2, y: 0.5 }]))
  expectGround(await pixels(page, [{ x: 0.5, y: -0.04 }]))
  await saved(page)
})

test('walls meet gates along their axis and reconnect after rotation', async ({ page }) => {
  await start(page, true)
  await palette(page, 'gate')
  await clickTile(page, 0, 0)
  await palette(page, 'stone-wall')
  for (const [x, y] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) await clickTile(page, x, y)
  const north = [{ x: 0.5, y: -0.04 }]
  const west = [{ x: -0.04, y: 0.5 }]
  expectTrack(await pixels(page, north))
  expectGround(await pixels(page, west))
  await select(page, 0)
  await rotate(page)
  expectTrack(await pixels(page, west))
  expectGround(await pixels(page, north))
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expectTrack(await pixels(page, north))
  expectGround(await pixels(page, west))
  await saved(page)
})
