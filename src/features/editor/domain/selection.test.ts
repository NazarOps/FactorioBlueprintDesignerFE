import { describe, expect, it } from 'vitest'
import type { Entity } from '../../blueprints'
import { entitiesInSelection, moveSelection } from './selection'

const entities: Entity[] = [
  { id: 'belt', prototype: 'transport-belt', direction: 1, x: -2, y: -1 },
  { id: 'machine', prototype: 'assembling-machine-1', direction: 0, x: 0, y: 0 },
  { id: 'pump', prototype: 'pump', direction: 1, x: 4, y: 0 },
]

describe('box selection', () => {
  it.each([
    [{ x: -3, y: -2 }, { x: 1, y: 1 }],
    [{ x: 1, y: 1 }, { x: -3, y: -2 }],
    [{ x: -3, y: 1 }, { x: 1, y: -2 }],
    [{ x: 1, y: -2 }, { x: -3, y: 1 }],
  ])('selects intersecting footprints in either axis direction: %j -> %j', (start, end) => {
    expect(entitiesInSelection(entities, start, end)).toEqual(['belt', 'machine'])
  })

  it('selects partial and rotated footprints using precise world coordinates', () => {
    expect(entitiesInSelection(entities, { x: 5.2, y: 0.2 }, { x: 5.8, y: 0.8 })).toEqual(['pump'])
    expect(entitiesInSelection(entities, { x: 2.5, y: 2.5 }, { x: 3.5, y: 3.5 })).toEqual(['machine'])
  })

  it('excludes edge-only contact, zero-area rectangles and empty space', () => {
    expect(entitiesInSelection(entities, { x: 3, y: 0 }, { x: 4, y: 1 })).toEqual([])
    expect(entitiesInSelection(entities, { x: 0, y: 0 }, { x: 0, y: 2 })).toEqual([])
    expect(entitiesInSelection(entities, { x: 0, y: 0 }, { x: 2, y: 0 })).toEqual([])
    expect(entitiesInSelection(entities, { x: 10, y: 10 }, { x: 12, y: 12 })).toEqual([])
  })
})

describe('group move validation', () => {
  it('allows moving into a tile vacated by the group and preserves other properties', () => {
    const adjacent: Entity[] = [entities[0], { ...entities[0], id: 'second', x: -1 }]
    const result = moveSelection(adjacent, ['belt', 'second'], 1, 0)
    expect(result.valid).toBe(true)
    expect(result.entities).toEqual([{ ...adjacent[0], x: -1 }, { ...adjacent[1], x: 0 }])
    expect(adjacent[0].x).toBe(-2)
  })

  it('rejects collisions, fractional coordinates and workspace-limit violations', () => {
    expect(moveSelection(entities, ['belt'], 2, 1).valid).toBe(false)
    expect(moveSelection(entities, ['belt'], 0.5, 0).valid).toBe(false)
    expect(moveSelection(entities, ['belt'], -100000, 0).valid).toBe(false)
  })
})
