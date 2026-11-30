import type { Entity } from '../../blueprints'
import { canPlace, footprint } from './placement'

export type SelectionPoint = { x: number; y: number }

export const selectionBounds = (start: SelectionPoint, end: SelectionPoint) => ({
  x: Math.min(start.x, end.x),
  y: Math.min(start.y, end.y),
  width: Math.abs(end.x - start.x),
  height: Math.abs(end.y - start.y),
})

// Select footprints with positive-area overlap; touching an edge is not enough.
export const entitiesInSelection = (entities: readonly Entity[], start: SelectionPoint, end: SelectionPoint): string[] => {
  const bounds = selectionBounds(start, end)
  if (!bounds.width || !bounds.height) return []
  return entities.filter((entity) => {
    const size = footprint(entity)
    return entity.x < bounds.x + bounds.width && entity.x + size.width > bounds.x
      && entity.y < bounds.y + bounds.height && entity.y + size.height > bounds.y
  }).map((entity) => entity.id)
}

export const moveSelection = (entities: readonly Entity[], ids: readonly string[], dx: number, dy: number) => {
  const selected = new Set(ids)
  const moved = entities.map((entity) => selected.has(entity.id)
    ? { ...entity, x: entity.x + dx, y: entity.y + dy } : entity)
  return { entities: moved, valid: moved.every((entity) => !selected.has(entity.id) || canPlace(entity, moved)) }
}
