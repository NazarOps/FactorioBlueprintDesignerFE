import { describe, expect, it } from 'vitest'
import type { Direction, Entity, Prototype } from '../../blueprints'
import { beltInputs, beltShape, indexBelts, isTransportBelt } from './beltConnections'

const OFFSETS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
const belt = (direction: Direction, prototype: Prototype = 'transport-belt'): Entity =>
  ({ id: 'target', x: -4, y: -3, direction, prototype })
const input = (target: Entity, side: number, prototype: Prototype = 'transport-belt'): Entity => {
  const [dx, dy] = OFFSETS[side % 4]
  return { id: `input-${side}`, prototype, x: target.x + dx, y: target.y + dy, direction: ((side + 2) % 4) as Direction }
}
const shapeWith = (target: Entity, neighbors: Entity[]) => beltShape(target, indexBelts([target, ...neighbors]))

describe('surface belt connections', () => {
  it.each<Direction>([0, 1, 2, 3])('resolves straight runs, corners and side loading with output direction %i', (direction) => {
    const target = belt(direction)
    const rear = input(target, direction + 2)
    const left = input(target, direction + 3)
    const right = input(target, direction + 1)
    expect(shapeWith(target, [])).toBe('straight')
    expect(shapeWith(target, [rear])).toBe('straight')
    expect(shapeWith(target, [left])).toBe('left')
    expect(shapeWith(target, [right])).toBe('right')
    expect(shapeWith(target, [left, right])).toBe('straight')
    expect(shapeWith(target, [rear, left])).toBe('straight')
    expect(shapeWith(target, [rear, right])).toBe('straight')
    expect(shapeWith(target, [rear, left, right])).toBe('straight')
    expect(new Set(beltInputs(target, indexBelts([target, rear, left, right]))))
      .toEqual(new Set([rear, left, right].map((neighbor) => ((neighbor.direction + 2) % 4))))
    // A head-on output is not an input to either side or the rear.
    expect(shapeWith(target, [input(target, direction)])).toBe('straight')
  })

  it.each<Prototype>(['transport-belt', 'fast-transport-belt', 'express-transport-belt', 'turbo-transport-belt'])(
    'connects %s to every other surface belt tier', (prototype) => {
      const target = belt(0, prototype)
      for (const tier of ['transport-belt', 'fast-transport-belt', 'express-transport-belt', 'turbo-transport-belt'] as const) {
        expect(shapeWith(target, [input(target, 3, tier)])).toBe('left')
      }
    },
  )

  it('ignores belts pointing away, parallel neighbors, diagonal belts and unrelated buildings', () => {
    const target = belt(0)
    const left = input(target, 3)
    expect(shapeWith(target, [{ ...left, direction: 3 }])).toBe('straight')
    expect(shapeWith(target, [{ ...left, direction: 0 }])).toBe('straight')
    expect(shapeWith(target, [{ ...left, y: target.y + 1 }])).toBe('straight')
    for (const prototype of ['wooden-chest', 'pipe', 'underground-belt', 'splitter', 'linked-belt'] as const) {
      expect(isTransportBelt(prototype)).toBe(false)
      expect(shapeWith(target, [{ ...left, prototype }])).toBe('straight')
    }
  })

  it('derives new shapes from edits without mutating or adding persisted entity fields', () => {
    const target = belt(1)
    const feeder = input(target, 0)
    const original = structuredClone([target, feeder])
    expect(shapeWith(target, [feeder])).toBe('left')
    expect(shapeWith(target, [{ ...feeder, x: feeder.x + 1 }])).toBe('straight')
    expect(shapeWith(target, [{ ...feeder, direction: 1 }])).toBe('straight')
    expect(shapeWith({ ...target, direction: 3 }, [feeder])).toBe('right')
    expect(shapeWith(target, [])).toBe('straight')
    expect(shapeWith(target, [feeder])).toBe('left')
    expect([target, feeder]).toEqual(original)
  })
})
