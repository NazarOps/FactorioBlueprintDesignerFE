import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { ENTITY_DEFINITIONS, PROTOTYPES } from '../src/features/blueprints/entityDefinitions.js'
import type { Prototype } from '../src/features/blueprints/entityDefinitions.js'

type Point = { x: number; y: number }
type Camera = { zoom?: number; pan?: Point; center?: Point }
const BODY = [187, 119, 85]
const FLOW = [77, 240, 192]
const BLUE = [85, 153, 221]
const AMBER = [238, 187, 85]
const MAGENTA = [239, 66, 239]
const BELT = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect x="8" y="4" width="16" height="24" fill="#bb7755"/><rect x="22" y="4" width="2" height="24" fill="#4df0c0"/></svg>'
const SPLITTER = '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="64"><rect x="10" y="8" width="24" height="48" fill="#5599dd"/><rect x="10" y="32" width="24" height="24" fill="#eebb55"/><rect x="10" y="8" width="3" height="48" fill="#4df0c0"/></svg>'
const GENERIC = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect x="4" y="2" width="24" height="28" fill="#ef42ef"/></svg>'
const PIPE = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="48"><rect x="6" y="8" width="20" height="32" fill="#bb7755"/><rect x="6" y="8" width="20" height="4" fill="#5599dd"/><rect x="6" y="36" width="20" height="4" fill="#eebb55"/></svg>'

const ready = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Factorio Blueprint Designer', exact: true })).toBeVisible({ timeout: 30000 })
  await expect(page.locator('canvas')).toBeVisible()
}
const start = async (page: Page, missingPipe = false) => {
  await page.route('**/assets/factorio/entity/*.png', (route) => {
    const prototype = route.request().url().split('/').at(-1)?.replace('.png', '')
    if (missingPipe && prototype === 'pipe') return route.abort()
    const body = prototype?.endsWith('transport-belt') ? BELT
      : prototype?.endsWith('splitter') ? SPLITTER : prototype === 'pipe' ? PIPE : GENERIC
    return route.fulfill({ contentType: 'image/svg+xml', body })
  })
  await page.goto('/editor')
  await ready(page)
  const missing = page.getByRole('status').filter({ hasText: /sprites? unavailable/ })
  if (missingPipe) await expect(missing).toContainText('1 sprite unavailable')
  else await expect(missing).toHaveCount(0)
}
const point = async (page: Page, x: number, y: number) => {
  const bounds = await page.locator('canvas').boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  return { x: bounds.x + bounds.width / 2 + x * 40, y: bounds.y + bounds.height / 2 + y * 40 }
}
const place = async (page: Page, x: number, y: number) => {
  const target = await point(page, x + 0.5, y + 0.5)
  await page.mouse.click(target.x, target.y)
}
const choose = async (page: Page, prototype: Prototype) => {
  const definition = ENTITY_DEFINITIONS[prototype]
  await page.getByRole('textbox', { name: 'Search entities' }).fill(prototype)
  await page.getByRole('region', { name: 'Entity palette' }).getByRole('button', {
    name: `${definition.name} ${definition.width} × ${definition.height} tiles`, exact: true,
  }).click()
}
const rotate = async (page: Page, times = 1) => {
  for (let i = 0; i < times; i++) await page.getByRole('button', { name: 'Rotate clockwise (R)', exact: true }).click()
}
const colors = async (page: Page, points: Point[], camera: Camera = {}): Promise<number[][]> => {
  await page.mouse.move(10, 10)
  const canvas = page.locator('canvas')
  const bounds = await canvas.boundingBox()
  if (!bounds) throw new Error('Workspace unavailable')
  const png = await canvas.screenshot()
  const center = camera.center ?? { x: 0, y: 0 }
  const pan = camera.pan ?? { x: 0, y: 0 }
  return page.evaluate(async ({ png, positions }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${png}`
    await image.decode()
    const output = document.createElement('canvas')
    output.width = image.width
    output.height = image.height
    const context = output.getContext('2d')
    if (!context) throw new Error('Pixel decoder unavailable')
    context.drawImage(image, 0, 0)
    return positions.map(({ x, y }) => Array.from(context.getImageData(Math.floor(x), Math.floor(y), 1, 1).data).slice(0, 3))
  }, { png: png.toString('base64'), positions: points.map((p) => ({
    x: bounds.width / 2 + (p.x - center.x) * 40 * (camera.zoom ?? 1) + pan.x,
    y: bounds.height / 2 + (p.y - center.y) * 40 * (camera.zoom ?? 1) + pan.y,
  })) })
}
const saved = async (page: Page) => expect(page.getByRole('status').filter({ hasText: 'All changes saved' })).toBeVisible()

test('transparent-margin belt artwork reaches every tile edge in all four tiers/directions under zoom and pan', async ({ page }) => {
  await start(page)
  await choose(page, 'transport-belt')
  for (const y of [-3, -2, -1]) await place(page, -4, y)
  await choose(page, 'fast-transport-belt')
  await rotate(page)
  for (const x of [-1, 0, 1]) await place(page, x, -4)
  await choose(page, 'express-transport-belt')
  await rotate(page)
  for (const y of [-4, -3, -2]) await place(page, 4, y)
  await choose(page, 'turbo-transport-belt')
  await rotate(page)
  for (const x of [-1, 0, 1]) await place(page, x, 2)
  const seams = [-0.025, 0.025].flatMap((offset) => [
    { x: -3.5, y: -2 + offset }, { x: offset, y: -3.5 },
    { x: 4.5, y: -3 + offset }, { x: offset, y: 2.5 },
  ])
  const outputs = [{ x: -3.5, y: -2.925 }, { x: 1.925, y: -3.5 },
    { x: 4.5, y: -1.075 }, { x: -0.925, y: 2.5 }]
  const check = async (camera: Camera = {}) => {
    for (const pixel of await colors(page, seams, camera)) expect([BODY, FLOW]).toContainEqual(pixel)
    expect(await colors(page, outputs, camera)).toEqual(outputs.map(() => FLOW))
  }
  await check()
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click()
  await check({ zoom: 1.2 })
  await page.getByRole('button', { name: 'Pan (H or hold Space)', exact: true }).click()
  const from = await point(page, 0, 0)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + 80, from.y + 40, { steps: 4 })
  await page.mouse.up()
  await check({ zoom: 1.2, pan: { x: 80, y: 40 } })
})

test('all splitter tiers align both lanes and flow with North/East/South/West footprints and restore after edits', async ({ page }) => {
  await start(page)
  const centers: Point[] = []
  const expected: number[][] = []
  const outlets: Point[] = []
  const laneColors = [[AMBER, BLUE], [AMBER, BLUE], [BLUE, AMBER], [BLUE, AMBER]]
  for (const [row, prototype] of (['splitter', 'fast-splitter', 'express-splitter', 'turbo-splitter'] as const).entries()) {
    await choose(page, prototype)
    for (let direction = 0; direction < 4; direction++) {
      const x = direction * 3 - 5
      const y = row * 2 - 4
      await place(page, x, y)
      centers.push({ x: x + 0.5, y: y + 0.5 }, direction % 2
        ? { x: x + 0.5, y: y + 1.5 } : { x: x + 1.5, y: y + 0.5 })
      expected.push(...laneColors[direction])
      if (direction === 0 || direction === 2) outlets.push(
        { x: x + 0.5, y: y + (direction === 0 ? 0.075 : 0.925) },
        { x: x + 1.5, y: y + (direction === 0 ? 0.075 : 0.925) },
      )
      else outlets.push({ x: x + (direction === 1 ? 0.925 : 0.075), y: y + 0.5 },
        { x: x + (direction === 1 ? 0.925 : 0.075), y: y + 1.5 })
      await rotate(page)
    }
  }
  expect(await colors(page, centers)).toEqual(expected)
  expect(await colors(page, outlets)).toEqual(outlets.map(() => FLOW))
  await page.getByRole('button', { name: 'Select (V)', exact: true }).click()
  await place(page, -2, -3) // Lower lane of the east-facing splitter.
  await expect(page.getByLabel('Entity inspector')).toContainText('East')
  await expect(page.getByLabel('Entity inspector')).toContainText('Footprint1 × 2')
  await page.getByRole('button', { name: 'Delete selected (Del)', exact: true }).click()
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(15)
  await page.getByRole('button', { name: 'Undo (Ctrl/⌘ Z)', exact: true }).click()
  expect(await colors(page, centers)).toEqual(expected)
  await saved(page)
  await page.reload()
  await ready(page)
  expect(await colors(page, centers)).toEqual(expected)
  expect(await colors(page, outlets)).toEqual(outlets.map(() => FLOW))
  await page.screenshot({ path: 'test-results/aligned-splitter-fixtures.png', fullPage: true })
})

test('every rectangular prototype fills its logical footprint in all supported rotations', async ({ page }) => {
  // Exercise the 19 other rectangles; the four splitter tiers are covered above.
  // The measured run inspects 73 rendered rotations through real UI operations.
  test.setTimeout(180000)
  await start(page)
  const prototypes = PROTOTYPES.filter((prototype) => {
    const definition = ENTITY_DEFINITIONS[prototype]
    return definition.width !== definition.height && !prototype.endsWith('splitter')
  })
  for (const prototype of prototypes) {
    const definition = ENTITY_DEFINITIONS[prototype]
    await choose(page, prototype)
    await place(page, -2, -2)
    await page.getByLabel('Placed entities').getByRole('button').first().click()
    for (let direction = 0; direction < (definition.rotatable ? 4 : 1); direction++) {
      const width = direction % 2 ? definition.height : definition.width
      const height = direction % 2 ? definition.width : definition.height
      const corners = [{ x: -1.85, y: -1.85 }, { x: -2 + width - 0.15, y: -1.85 },
        { x: -1.85, y: -2 + height - 0.15 }, { x: -2 + width - 0.15, y: -2 + height - 0.15 }]
      expect(await colors(page, corners), prototype).toEqual(corners.map(() => MAGENTA))
      await expect(page.getByLabel('Entity inspector')).toContainText(`Footprint${width} × ${height}`)
      if (definition.rotatable) await rotate(page)
    }
    await page.getByRole('button', { name: 'Delete selected (Del)', exact: true }).click()
    await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(0)
  }
})

test('pipes meet boiler water and steam ports in every orientation and avoid unconnected sides', async ({ page }) => {
  await start(page, true)
  const layouts = [
    { x: -6, y: -4, ports: [[-1, 1], [3, 1], [1, -1]], wrong: [1, 2], probe: [1.5, 2.025] },
    { x: 1, y: -4, ports: [[0, -1], [0, 3], [2, 1]], wrong: [-1, 1], probe: [-0.025, 1.5] },
    { x: -6, y: 1, ports: [[-1, 0], [3, 0], [1, 2]], wrong: [1, -1], probe: [1.5, -0.025] },
    { x: 1, y: 1, ports: [[1, -1], [1, 3], [-1, 1]], wrong: [2, 1], probe: [2.025, 1.5] },
  ]
  const joins: Point[] = []
  const closed: Point[] = []
  for (const [direction, layout] of layouts.entries()) {
    await choose(page, 'boiler')
    if (direction) await rotate(page)
    await place(page, layout.x, layout.y)
    await choose(page, 'pipe')
    for (const [dx, dy] of [...layout.ports, layout.wrong]) await place(page, layout.x + dx, layout.y + dy)
    // Sample just inside the pipe end facing its matching boiler port.
    const width = direction % 2 ? 2 : 3
    const height = direction % 2 ? 3 : 2
    for (const [dx, dy] of layout.ports) joins.push({
      x: layout.x + dx + (dx < 0 ? 0.975 : dx >= width ? 0.025 : 0.5),
      y: layout.y + dy + (dy < 0 ? 0.975 : dy >= height ? 0.025 : 0.5),
    })
    closed.push({ x: layout.x + layout.probe[0], y: layout.y + layout.probe[1] })
  }
  for (const pixel of await colors(page, joins)) expect(Math.max(...pixel)).toBeGreaterThan(70)
  for (const pixel of await colors(page, closed)) expect(Math.max(...pixel)).toBeLessThan(55)
  await expect(page.getByLabel('Placed entities').getByRole('button')).toHaveCount(20)
  await saved(page)
  await page.reload()
  await ready(page)
  for (const pixel of await colors(page, joins, { center: { x: -1.5, y: 0 } })) expect(Math.max(...pixel)).toBeGreaterThan(70)
  for (const pixel of await colors(page, closed, { center: { x: -1.5, y: 0 } })) expect(Math.max(...pixel)).toBeLessThan(55)
})

test('padded original pipe artwork joins horizontally and vertically and follows the straight network axis', async ({ page }) => {
  await start(page)
  await choose(page, 'pipe')
  for (const x of [-3, -2, -1, 0, 1]) await place(page, x, 0)
  for (const y of [-2, -1, 1, 2]) await place(page, -1, y)
  const seams = [-0.025, 0.025].flatMap((offset) => [
    { x: -2 + offset, y: 0.5 }, { x: offset, y: 0.5 },
    { x: -0.5, y: -1 + offset }, { x: -0.5, y: 2 + offset },
  ])
  for (const pixel of await colors(page, seams)) expect([BODY, BLUE, AMBER]).toContainEqual(pixel)
  // Source top band turns toward the right for horizontal runs; stays up for vertical runs.
  const ends = [{ x: -2.075, y: 0.5 }, { x: -0.5, y: -1.925 }]
  expect(await colors(page, ends)).toEqual([BLUE, BLUE])
  await saved(page)
  await page.reload()
  await ready(page)
  for (const pixel of await colors(page, seams, { center: { x: -0.5, y: 0.5 } })) expect([BODY, BLUE, AMBER]).toContainEqual(pixel)
})
