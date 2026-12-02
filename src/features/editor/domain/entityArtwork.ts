import type { Direction, Prototype } from '../../blueprints'
import type { EntityMetadata } from '../../blueprints/entityDefinitions'

// Reviewed against all 118 supplied icons. These describe the icon's source
// pose/axis, not additional game orientations or a claim of world-sprite fidelity.
// Unmarked poses retain the north convention; ordinary fixed art stays upright.
export const ARTWORK_SOURCE_DIRECTIONS: Partial<Record<Prototype, Direction>> = {
  'transport-belt': 1,
  'fast-transport-belt': 1,
  'express-transport-belt': 1,
  'turbo-transport-belt': 1,
  'underground-belt': 1,
  'fast-underground-belt': 1,
  'express-underground-belt': 1,
  'turbo-underground-belt': 1,
  'linked-belt': 1,
  'splitter': 3,
  'fast-splitter': 3,
  'express-splitter': 3,
  'turbo-splitter': 3,
  'lane-splitter': 3,
  'pump': 1,
  'steam-engine': 1,
  'burner-generator': 1,
  'fusion-generator': 1,
  'railgun-turret': 3,
  'flamethrower-turret': 3,
  'pipe-to-ground': 3,
  'one-way-valve': 1,
  'overflow-valve': 1,
  'top-up-valve': 1,
  'gate': 1,
}

export const artworkPolicy = (prototype: Prototype, definition: EntityMetadata) => ({
  sourceDirection: definition.rotatable ? ARTWORK_SOURCE_DIRECTIONS[prototype] ?? 0 : 0,
  // Rectangular layout icons must represent the entire rotated footprint.
  // Square ordinary entities (especially poles) keep their natural proportions.
  fit: definition.width !== definition.height
    || ['transport-belt', 'fast-transport-belt', 'express-transport-belt', 'turbo-transport-belt',
      'pipe', 'infinity-pipe', 'pipe-to-ground'].includes(prototype)
    ? 'footprint' as const : 'contain' as const,
})

// Non-rotatable network nodes still choose a straight visual axis from their
// neighbors. This never changes the saved entity direction or rotates machines.
export const connectionArtworkTurns = (prototype: Prototype, ports: readonly { readonly direction: Direction }[]): number => {
  const horizontal = ports.some((port) => port.direction % 2 === 1)
  const vertical = ports.some((port) => port.direction % 2 === 0)
  if (prototype === 'heat-pipe') return vertical && !horizontal ? 1 : 0
  if (prototype === 'pipe' || prototype === 'infinity-pipe') return horizontal && !vertical ? 1 : 0
  return 0
}
