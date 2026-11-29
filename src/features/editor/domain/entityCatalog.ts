import { ENTITY_CATEGORIES, ENTITY_DEFINITIONS, PROTOTYPES } from '../../blueprints/entityDefinitions'
import type { EntityCategory, EntityMetadata, Prototype } from '../../blueprints/entityDefinitions'

export type EntityDefinition = EntityMetadata & { readonly color: number; readonly symbol: string }

const CATEGORY_VISUALS: Record<EntityCategory, { color: number; symbol: string }> = {
  Logistics: { color: 0xd6ae49, symbol: '≋' },
  Production: { color: 0x7897ad, symbol: '⚙' },
  Storage: { color: 0xaf8256, symbol: '▣' },
  Power: { color: 0x95aa76, symbol: 'ϟ' },
  Fluids: { color: 0x50a7c8, symbol: '◈' },
  Defense: { color: 0xd76954, symbol: '◇' },
  Circuits: { color: 0x82bba0, symbol: '⊞' },
  Space: { color: 0xb497d6, symbol: '✦' },
  Sandbox: { color: 0xaab4bd, symbol: '□' },
}

// Every validated prototype receives its rendering metadata from the same map.
export const ENTITY_CATALOG = Object.fromEntries(PROTOTYPES.map((prototype) => [
  prototype,
  { ...ENTITY_DEFINITIONS[prototype], ...CATEGORY_VISUALS[ENTITY_DEFINITIONS[prototype].category] },
])) as Record<Prototype, EntityDefinition>

export const entitySpriteUrl = (prototype: Prototype): string =>
  `${import.meta.env.BASE_URL}assets/factorio/entity/${prototype}.png`

export const CATEGORIES = ['All entities', ...ENTITY_CATEGORIES] as const
export const DIRECTIONS = ['North', 'East', 'South', 'West'] as const
