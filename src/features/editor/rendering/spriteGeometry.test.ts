import { describe, expect, it } from 'vitest'
import type { Direction, Entity, Prototype } from '../../blueprints'
import { PROTOTYPES } from '../../blueprints/entityDefinitions'
import { artworkPolicy, connectionArtworkTurns } from '../domain/entityArtwork'
import { ENTITY_CATALOG } from '../domain/entityCatalog'
import { footprint } from '../domain/placement'
import { entitySpriteLayout, opaqueSpriteBounds } from './spriteGeometry'

const entity = (prototype: Prototype, direction: Direction = 0): Entity => ({ id: 'artwork', prototype, direction, x: -3, y: 7 })

describe('visible sprite bounds', () => {
  it('removes asymmetric transparent padding and faint fringe pixels without clipping visible edges', () => {
    const pixels = new Uint8ClampedArray(8 * 8 * 4)
    for (let y = 1; y <= 6; y++) for (let x = 2; x <= 5; x++) pixels[(y * 8 + x) * 4 + 3] = 255
    pixels[3] = 7
    expect(opaqueSpriteBounds(pixels, 8, 8)).toEqual({ x: 2, y: 1, width: 4, height: 6 })
    pixels[3] = 8
    expect(opaqueSpriteBounds(pixels, 8, 8)).toEqual({ x: 0, y: 0, width: 6, height: 7 })
  })

  it('handles completely empty art and a single visible pixel on the last row/column', () => {
    const pixels = new Uint8ClampedArray(5 * 6 * 4)
    expect(opaqueSpriteBounds(pixels, 5, 6)).toBeNull()
    pixels[(5 * 5 + 4) * 4 + 3] = 255
    expect(opaqueSpriteBounds(pixels, 5, 6)).toEqual({ x: 4, y: 5, width: 1, height: 1 })
  })

  it('rejects invalid pixel buffers and dimensions', () => {
    expect(() => opaqueSpriteBounds(new Uint8ClampedArray(4), 2, 1)).toThrow('dimensions')
    expect(() => opaqueSpriteBounds(new Uint8ClampedArray(), 0, 0)).toThrow('dimensions')
    expect(() => opaqueSpriteBounds(new Uint8ClampedArray(4), 0.5, 2)).toThrow('dimensions')
  })
})

describe('catalog artwork layout', () => {
  it.each(PROTOTYPES)('centers and fits %s within the same footprint used for placement in every direction', (prototype) => {
    const definition = ENTITY_CATALOG[prototype]
    const policy = artworkPolicy(prototype, definition)
    for (const direction of [0, 1, 2, 3] as const) {
      const target = entity(prototype, direction)
      const layout = entitySpriteLayout(target, 38, 62, 40)
      const rotated = Math.round(layout.rotation / (Math.PI / 2)) % 2 !== 0
      const width = rotated ? layout.height : layout.width
      const height = rotated ? layout.width : layout.height
      const size = footprint(target)
      expect(width).toBeLessThanOrEqual(size.width * 40 + 0.00001)
      expect(height).toBeLessThanOrEqual(size.height * 40 + 0.00001)
      if (policy.fit === 'footprint') {
        expect(width).toBeCloseTo(size.width * 40)
        expect(height).toBeCloseTo(size.height * 40)
      } else {
        expect(layout.width / layout.height).toBeCloseTo(38 / 62)
        expect(Math.max(width / (size.width * 40), height / (size.height * 40))).toBeCloseTo(1)
      }
      if (!definition.rotatable) expect(layout).toEqual(entitySpriteLayout(entity(prototype), 38, 62, 40))
    }
  })

  it.each<Prototype>(['splitter', 'fast-splitter', 'express-splitter', 'turbo-splitter'])(
    'corrects the west-facing two-lane source artwork of %s', (prototype) => {
      for (const direction of [0, 1, 2, 3] as const) {
        const layout = entitySpriteLayout(entity(prototype, direction), 44, 64, 40)
        expect(layout.width).toBe(40)
        expect(layout.height).toBe(80)
        expect(layout.rotation).toBe(((direction + 1) % 4) * Math.PI / 2)
        expect((Math.round(layout.rotation / (Math.PI / 2)) + 3) % 4).toBe(direction)
      }
    },
  )

  it('removes belt insets, fits rectangular machinery, and keeps poles naturally narrow', () => {
    expect(entitySpriteLayout(entity('transport-belt'), 63, 63, 40)).toEqual({ width: 40, height: 40, rotation: Math.PI * 1.5 })
    expect(entitySpriteLayout(entity('pump'), 64, 48, 40)).toEqual({ width: 80, height: 40, rotation: Math.PI * 1.5 })
    expect(entitySpriteLayout(entity('pump', 1), 64, 48, 40)).toEqual({ width: 80, height: 40, rotation: 0 })
    expect(entitySpriteLayout(entity('steam-engine'), 64, 60, 40)).toEqual({ width: 200, height: 120, rotation: Math.PI * 1.5 })
    expect(entitySpriteLayout(entity('boiler', 1), 62, 63, 40)).toEqual({ width: 120, height: 80, rotation: Math.PI / 2 })
    expect(entitySpriteLayout(entity('arithmetic-combinator'), 64, 59, 40)).toEqual({ width: 40, height: 80, rotation: 0 })
    expect(entitySpriteLayout(entity('thruster', 1), 63, 64, 40)).toEqual({ width: 160, height: 200, rotation: 0 })
    expect(entitySpriteLayout(entity('small-electric-pole'), 33, 64, 40)).toEqual({ width: 20.625, height: 40, rotation: 0 })
  })

  it('rejects invalid layout sizes without changing the saved entity', () => {
    const target = entity('splitter', 1)
    const original = { ...target }
    for (const [width, height, size] of [[0, 64, 40], [64, -1, 40], [64, 64, Infinity]]) {
      expect(() => entitySpriteLayout(target, width, height, size)).toThrow('dimensions')
    }
    entitySpriteLayout(target, 44, 64, 40)
    expect(target).toEqual(original)
  })

  it('aligns straight pipe/heat-pipe art to connections without rotating fixed machines or changing direction', () => {
    const horizontal = [{ direction: 1 }, { direction: 3 }] as const
    const vertical = [{ direction: 0 }, { direction: 2 }] as const
    for (const prototype of ['pipe', 'infinity-pipe'] as const) {
      expect(connectionArtworkTurns(prototype, horizontal)).toBe(1)
      expect(connectionArtworkTurns(prototype, vertical)).toBe(0)
      expect(connectionArtworkTurns(prototype, [...horizontal, ...vertical])).toBe(0)
      expect(connectionArtworkTurns(prototype, [])).toBe(0)
    }
    expect(connectionArtworkTurns('heat-pipe', vertical)).toBe(1)
    expect(connectionArtworkTurns('heat-pipe', horizontal)).toBe(0)
    expect(connectionArtworkTurns('assembling-machine-1', horizontal)).toBe(0)
    expect(connectionArtworkTurns('boiler', vertical)).toBe(0)
  })
})
