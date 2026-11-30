import type { Direction, Entity, Prototype } from '../../blueprints'

export const BELT_COLORS = {
  'transport-belt': 0xd6ae49,
  'fast-transport-belt': 0xd65b4e,
  'express-transport-belt': 0x50a7d4,
  'turbo-transport-belt': 0x75b84f,
} as const

export type BeltPrototype = keyof typeof BELT_COLORS
export type BeltShape = 'straight' | 'left' | 'right'
export type BeltIndex = ReadonlyMap<string, Entity>

const NEIGHBOR_OFFSETS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
const tileKey = (x: number, y: number): string => `${x},${y}`

export const isTransportBelt = (prototype: Prototype): prototype is BeltPrototype =>
  Object.hasOwn(BELT_COLORS, prototype)

export const indexBelts = (entities: readonly Entity[]): BeltIndex => new Map(
  entities.filter((entity) => isTransportBelt(entity.prototype))
    .map((entity) => [tileKey(entity.x, entity.y), entity]),
)

// Directions describe output flow. Only a neighbor pointing into this tile is
// an input. Tier changes do not prevent connections. Shape is derived, never saved.
export const beltInputs = (entity: Entity, belts: BeltIndex): Direction[] =>
  NEIGHBOR_OFFSETS.flatMap(([dx, dy], side): Direction[] => {
    if (side === entity.direction) return []
    const neighbor = belts.get(tileKey(entity.x + dx, entity.y + dy))
    return neighbor?.direction === (side + 2) % 4 ? [side as Direction] : []
  })

export const beltShape = (entity: Entity, belts: BeltIndex): BeltShape => {
  const inputs = new Set<number>(beltInputs(entity, belts))
  const rear = (entity.direction + 2) % 4
  const left = (entity.direction + 3) % 4
  const right = (entity.direction + 1) % 4
  // Rear input has priority. Two opposing side inputs also leave a straight
  // receiving belt: these are side-loading junctions, not three-way curves.
  if (inputs.has(rear)) return 'straight'
  const fromLeft = inputs.has(left)
  const fromRight = inputs.has(right)
  if (fromLeft === fromRight) return 'straight'
  return fromLeft ? 'left' : 'right'
}
