import { describe, expect, it } from 'vitest'
import { entitySchema } from '../../blueprints/blueprint.types'
import { PROTOTYPES } from '../../blueprints/entityDefinitions'
import { ENTITY_CATALOG, entitySpriteUrl } from './entityCatalog'
import { footprint } from './placement'

describe('expanded building catalog', () => {
  it.each(PROTOTYPES)('accepts %s as a saved entity with usable visual and footprint metadata', (prototype) => {
    const entity = { id: 'entity', prototype, x: -10, y: 7, direction: 0 }
    expect(entitySchema.parse(entity)).toEqual(entity)
    const definition = ENTITY_CATALOG[prototype]
    expect(definition.name.trim()).not.toBe('')
    expect(Number.isInteger(definition.width) && definition.width > 0).toBe(true)
    expect(Number.isInteger(definition.height) && definition.height > 0).toBe(true)
    expect(entitySpriteUrl(prototype)).toContain(`/assets/factorio/entity/${prototype}.png`)
  })

  it.each(['straight-rail', 'rail-ramp', 'rail-signal', 'car', 'locomotive', 'spidertron', 'construction-robot', 'transport-belt-remnants', 'unknown-machine'])(
    'rejects deferred or non-building prototype %s', (prototype) => {
      expect(entitySchema.safeParse({ id: 'entity', prototype, x: 0, y: 0, direction: 0 }).success).toBe(false)
    },
  )

  it('uses varied footprints from building metadata and swaps rectangular dimensions on rotation', () => {
    expect(ENTITY_CATALOG['rocket-silo']).toMatchObject({ width: 9, height: 9 })
    expect(ENTITY_CATALOG['big-electric-pole']).toMatchObject({ width: 2, height: 2 })
    expect(ENTITY_CATALOG['electric-furnace']).toMatchObject({ width: 3, height: 3 })
    expect(ENTITY_CATALOG['offshore-pump']).toMatchObject({ width: 1, height: 1 })
    expect(footprint({ id: 'pump', prototype: 'pump', x: 0, y: 0, direction: 1 })).toEqual({ width: 2, height: 1 })
    expect(footprint({ id: 'splitter', prototype: 'splitter', x: 0, y: 0, direction: 1 })).toEqual({ width: 1, height: 2 })
    expect(footprint({ id: 'boiler', prototype: 'boiler', x: 0, y: 0, direction: 1 })).toEqual({ width: 2, height: 3 })
    expect(footprint({ id: 'recycler', prototype: 'recycler', x: 0, y: 0, direction: 1 })).toEqual({ width: 4, height: 2 })
  })
})
