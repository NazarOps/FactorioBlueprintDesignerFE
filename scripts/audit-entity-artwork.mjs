import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { ENTITY_DEFINITIONS } from '../src/features/blueprints/entityDefinitions.ts'
import { ARTWORK_SOURCE_DIRECTIONS, artworkPolicy } from '../src/features/editor/domain/entityArtwork.ts'

// Diagnostic only. Original artwork and all generated captures stay ignored.
const output = new URL('../test-results/artwork-audit/', import.meta.url)
mkdirSync(output, { recursive: true })
const rows = Object.entries(ENTITY_DEFINITIONS).map(([prototype, definition]) => ({
  prototype, ...definition, ...artworkPolicy(prototype, definition),
  url: `data:image/png;base64,${readFileSync(new URL(`../public/assets/factorio/entity/${prototype}.png`, import.meta.url)).toString('base64')}`,
}))
const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1100 } })
  const metadata = await page.evaluate(async (rows) => {
    const output = []
    for (const row of rows) {
      const image = new Image()
      image.src = row.url
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, image.width, image.height).data
      let left = image.width, top = image.height, right = -1, bottom = -1
      for (let y = 0; y < image.height; y++) for (let x = 0; x < image.width; x++) {
        if (pixels[(y * image.width + x) * 4 + 3] < 8) continue
        left = Math.min(left, x); top = Math.min(top, y)
        right = Math.max(right, x); bottom = Math.max(bottom, y)
      }
      output.push({ prototype: row.prototype, width: row.width, height: row.height, rotatable: row.rotatable,
        sourceDirection: row.sourceDirection, fit: row.fit,
        imageWidth: image.width, imageHeight: image.height,
        bounds: { x: left, y: top, width: right - left + 1, height: bottom - top + 1 } })
    }
    return output
  }, rows)
  writeFileSync(new URL('native-bounds.json', output), JSON.stringify(metadata, null, 2))
  const aligned = await page.evaluate(async (rows) => {
    return Promise.all(rows.map(async (row) => {
      const image = new Image()
      image.src = row.url
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 120
      const context = canvas.getContext('2d')
      const scale = Math.min(40, 100 / Math.max(row.width, row.height))
      context.imageSmoothingEnabled = false
      const w = row.width * scale, h = row.height * scale
      context.translate(60, 60)
      context.fillStyle = '#293238'
      context.fillRect(-60, -60, 120, 120)
      context.strokeStyle = '#53606a'
      for (let x = 0; x <= row.width; x++) { context.beginPath(); context.moveTo(-w / 2 + x * scale, -h / 2); context.lineTo(-w / 2 + x * scale, h / 2); context.stroke() }
      for (let y = 0; y <= row.height; y++) { context.beginPath(); context.moveTo(-w / 2, -h / 2 + y * scale); context.lineTo(w / 2, -h / 2 + y * scale); context.stroke() }
      const turns = (4 - row.sourceDirection) % 4
      const availableWidth = turns % 2 ? h : w
      const availableHeight = turns % 2 ? w : h
      const b = row.bounds
      const ratio = Math.min(availableWidth / b.width, availableHeight / b.height)
      const dw = row.fit === 'footprint' ? availableWidth : b.width * ratio
      const dh = row.fit === 'footprint' ? availableHeight : b.height * ratio
      context.save()
      context.rotate(turns * Math.PI / 2)
      context.drawImage(image, b.x, b.y, b.width, b.height, -dw / 2, -dh / 2, dw, dh)
      context.restore()
      context.strokeStyle = '#d6ae49'
      context.strokeRect(-w / 2, -h / 2, w, h)
      return canvas.toDataURL()
    }))
  }, rows.map((row, i) => ({ ...row, bounds: metadata[i].bounds })))
  for (let start = 0; start < rows.length; start += 40) {
    const cells = rows.slice(start, start + 40).map((row, i) => {
      const bounds = metadata[start + i].bounds
      return `<article><img src="${row.url}"><b>${row.prototype}</b><span>${row.width} x ${row.height}; ${row.rotatable ? 'rotates' : 'fixed'}</span><small>visible ${bounds.width} x ${bounds.height} at ${bounds.x},${bounds.y}</small></article>`
    }).join('')
    await page.setContent(`<style>body{margin:0;padding:16px;background:#171c20;color:#ddd;font:12px Arial;display:grid;grid-template-columns:repeat(8,1fr);gap:10px}article{display:flex;align-items:center;flex-direction:column;border:1px solid #53606a;padding:8px;gap:6px;min-height:180px}img{width:100px;height:100px;object-fit:contain;image-rendering:pixelated;background:#293238}b{font-size:11px;text-align:center;overflow-wrap:anywhere}small{color:#aaa}</style>${cells}`)
    await page.screenshot({ path: fileURLToPath(new URL(`native-${start / 40 + 1}.png`, output)), fullPage: true })
    await page.setContent(`<style>body{margin:0;padding:16px;background:#171c20;color:#ddd;font:12px Arial;display:grid;grid-template-columns:repeat(8,1fr);gap:10px}article{display:flex;align-items:center;flex-direction:column;border:1px solid #53606a;padding:8px;gap:6px;min-height:180px}img{width:120px;height:120px;image-rendering:pixelated}b{font-size:11px;text-align:center;overflow-wrap:anywhere}small{color:#aaa}</style>${rows.slice(start, start + 40).map((row, i) => `<article><img src="${aligned[start + i]}"><b>${row.prototype}</b><span>North: ${row.width} x ${row.height}</span><small>${row.fit}; source ${['N', 'E', 'S', 'W'][row.sourceDirection]}</small></article>`).join('')}`)
    await page.screenshot({ path: fileURLToPath(new URL(`aligned-${start / 40 + 1}.png`, output)), fullPage: true })
  }
  if (process.argv.includes('--write-report')) {
    const padded = metadata.filter((row) => row.bounds.x || row.bounds.y || row.bounds.width !== row.imageWidth || row.bounds.height !== row.imageHeight).length
    const rectangles = metadata.filter((row) => row.width !== row.height).length
    const table = metadata.map((row) => {
      const source = row.rotatable ? `${['N', 'E', 'S', 'W'][row.sourceDirection]}${Object.hasOwn(ARTWORK_SOURCE_DIRECTIONS, row.prototype) ? '' : ' convention'}` : 'Upright'
      const b = row.bounds
      return `| \`${row.prototype}\` | ${row.width} × ${row.height} | ${b.x}, ${b.y}; ${b.width} × ${b.height} | ${source} | ${row.fit} |`
    }).join('\n')
    const report = `# Entity artwork alignment audit

Inspected on 2026-12-01 for [#62](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/62), supporting [#61](https://github.com/NazarOps/FactorioBlueprintDesignerFE/issues/61). Every one of the **${metadata.length} supplied icons** was decoded and inspected in native and north-aligned contact sheets. All images are 64 × 64; **${padded} have transparent padding** and **${rectangles} prototypes have rectangular footprints**.

The previous renderer imposed a 79% square for ordinary artwork and a 90% square for connected artwork. That caused visible belt gaps and hid the second tile of rectangular machines. Splitter icons contain west-facing arrows and vertically stacked lanes, so their source orientation also differed from the north-facing 2 × 1 logical footprint.

## Rendering rules

- Inspect alpha bounds on every decoded image, including images restored from IndexedDB. Alpha below 8/255 is treated as fringe. Crop the texture view; original images and cached blobs are unchanged. Fully empty artwork uses the normal missing-art fallback.
- Use nearest texture sampling so transparent pixels just outside a cropped frame do not bleed into shared tile edges under zoom/pan.
- Fit surface belts and fluid-pipe nodes to their whole tile, and rectangular entity icons to the full rotated footprint. Remove the artificial 79%/90% inset. Keep ordinary square-footprint icons in proportion, including narrow poles, and center all art in the actual footprint.
- Correct explicit arrow/long-axis source poses using [entityArtwork.ts](../src/features/editor/domain/entityArtwork.ts). Default unmarked inventory poses retain the north convention rather than guessing extra game directions; ordinary fixed art remains upright. Straight pipes and heat pipes choose a horizontal/vertical artwork axis from their connections without changing stored direction. Source pose is a rendering convention for these icons, not a change to stored entity direction.
- Splitters face N/S across two horizontal tiles and E/W across two vertical tiles. Selection, collision and port geometry retain the existing logical footprints. Boiler water/steam ports remain separate fixed port positions, rotated together with the boiler; matching pipes join the actual port tile only.
- The supplied files are inventory icons. Normalizing them to rectangular layout footprints intentionally adapts their aspect ratio; this is not full world-sprite fidelity. Exact corner/junction/animation frames still require world sprite sheets. No installation folder or clearing of saved data is required for these corrections.

## Complete catalog review

Visible bounds are source-pixel x, y; width × height. Fit is either full footprint or proportional containment. N/E/S/W describes the reviewed source pose before rotating to the requested document direction. Unmarked poses explicitly say convention.

| Prototype | North footprint | Visible source bounds | Source pose | Fit |
|---|---|---|---|---|
${table}

## Reproduce the inspection

Run \`node scripts/audit-entity-artwork.mjs --write-report\` with the supplied ignored local assets. The script writes native/aligned contact sheets and JSON under ignored \`test-results/artwork-audit/\`, and refreshes this factual table only when \`--write-report\` is passed. It does not modify any original graphics or user examples. Automated geometry, browser pixels, persistence and actual-local-asset review results are recorded in [PROGRESS.md](../PROGRESS.md).
`
    writeFileSync(new URL('../docs/entity-artwork-audit.md', import.meta.url), report)
  }
  console.log(`Audited ${metadata.length} original icons. Results: test-results/artwork-audit/`)
} finally { await browser.close() }
