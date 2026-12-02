import type { Entity } from '../../blueprints'
import { ENTITY_CATALOG } from '../domain/entityCatalog'
import { artworkPolicy } from '../domain/entityArtwork'
import { footprint } from '../domain/placement'
import { directionForPrototype } from '../domain/rotation'

export type SpriteBounds = { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
const VISIBLE_ALPHA = 8

export const opaqueSpriteBounds = (pixels: Uint8ClampedArray, width: number, height: number): SpriteBounds | null => {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0
    || pixels.length !== width * height * 4) throw new Error('Invalid sprite pixel dimensions.')
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixels[(y * width + x) * 4 + 3] < VISIBLE_ALPHA) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x)
      bottom = Math.max(bottom, y)
    }
  }
  return right < left ? null : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
}

export const entitySpriteLayout = (entity: Entity, sourceWidth: number, sourceHeight: number, tileSize: number) => {
  if (sourceWidth <= 0 || sourceHeight <= 0 || tileSize <= 0
    || ![sourceWidth, sourceHeight, tileSize].every(Number.isFinite)) throw new Error('Invalid sprite layout dimensions.')
  const definition = ENTITY_CATALOG[entity.prototype]
  const policy = artworkPolicy(entity.prototype, definition)
  const direction = directionForPrototype(entity.prototype, entity.direction)
  const quarterTurns = (direction - policy.sourceDirection + 4) % 4
  const size = footprint(entity)
  const availableWidth = (quarterTurns % 2 ? size.height : size.width) * tileSize
  const availableHeight = (quarterTurns % 2 ? size.width : size.height) * tileSize
  const scale = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight)
  return {
    width: policy.fit === 'footprint' ? availableWidth : sourceWidth * scale,
    height: policy.fit === 'footprint' ? availableHeight : sourceHeight * scale,
    rotation: quarterTurns * Math.PI / 2,
  }
}
