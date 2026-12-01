import { describe, expect, it } from 'vitest'
import type { Direction, Entity, Prototype } from '../../blueprints'
import { CONNECTION_PORTS } from './connectionPorts'
import { connectedPorts, CONNECTION_OFFSETS, entityPorts } from './entityConnections'
import { footprint } from './placement'

const entity = (prototype: Prototype, x = 0, y = 0, direction: Direction = 0): Entity =>
  ({ id: `${prototype}:${x},${y}`, prototype, x, y, direction })
const directions = (target: Entity, others: Entity[]) =>
  (connectedPorts([target, ...others]).get(target.id) ?? []).map((port) => port.direction).sort()

describe('connected fluid, heat and wall graphics', () => {
  it.each<Direction>([0, 1, 2, 3])('joins boiler water sides and steam outlet only at their actual ports, direction %i', (direction) => {
    const boiler = entity('boiler', -5, 7, direction)
    const expected = [
      [[0, 1, 3], [2, 1, 1], [1, 0, 0]],
      [[0, 0, 0], [0, 2, 2], [1, 1, 1]],
      [[2, 0, 1], [0, 0, 3], [1, 1, 2]],
      [[1, 2, 2], [1, 0, 0], [0, 1, 3]],
    ][direction]
    expect(entityPorts(boiler)).toEqual(expected.map(([x, y, side]) => ({
      network: 'fluid', x: boiler.x + x, y: boiler.y + y, direction: side,
    })))
    const size = footprint(boiler)
    const neighbors: Entity[] = []
    for (let x = -1; x <= size.width; x++) for (let y = -1; y <= size.height; y++) {
      if (x >= 0 && x < size.width && y >= 0 && y < size.height) continue
      neighbors.push(entity('pipe', boiler.x + x, boiler.y + y))
    }
    expect(directions(boiler, neighbors)).toEqual(expected.map((port) => port[2]).sort())
    // Only the three correct border neighbors receive a connection to the boiler.
    for (const neighbor of neighbors) {
      const expectedPort = expected.find(([x, y, side]) => {
        const [dx, dy] = CONNECTION_OFFSETS[side]
        return neighbor.x === boiler.x + x + dx && neighbor.y === boiler.y + y + dy
      })
      expect(directions(neighbor, [boiler])).toEqual(expectedPort ? [(expectedPort[2] + 2) % 4] : [])
    }
  })

  it.each<Prototype>(['pipe', 'heat-pipe', 'stone-wall'])(
    'handles every isolated, end, straight, corner, T and crossing arrangement for %s', (prototype) => {
      const target = entity(prototype, -4, -3)
      for (let mask = 0; mask < 16; mask++) {
        const sides = [0, 1, 2, 3].filter((side) => mask & (1 << side))
        const neighbors = sides.map((side) => {
          const [dx, dy] = CONNECTION_OFFSETS[side]
          return entity(prototype, target.x + dx, target.y + dy)
        })
        expect(directions(target, neighbors)).toEqual(sides)
      }
    },
  )

  it('keeps different networks and diagonal/unrelated entities disconnected', () => {
    for (const prototype of ['pipe', 'heat-pipe', 'stone-wall'] as const) {
      const target = entity(prototype)
      for (const other of ['pipe', 'heat-pipe', 'stone-wall', 'transport-belt', 'wooden-chest'] as const) {
        if (other !== prototype) expect(directions(target, [entity(other, 1, 0)])).toEqual([])
      }
      expect(directions(target, [entity(prototype, 1, 1)])).toEqual([])
    }
    expect(directions(entity('pipe'), [entity('infinity-pipe', 1, 0)])).toEqual([1])
    expect(directions(entity('heat-pipe'), [entity('heat-interface', 1, 0)])).toEqual([1])
  })

  it.each<Direction>([0, 1, 2, 3])('respects pipe-to-ground surface direction %i without drawing underground links', (direction) => {
    const target = entity('pipe-to-ground', 0, 0, direction)
    const neighbors = CONNECTION_OFFSETS.map(([dx, dy]) => entity('pipe', dx, dy))
    expect(directions(target, neighbors)).toEqual([direction])
    for (const neighbor of neighbors) {
      expect(directions(neighbor, [target])).toHaveLength(
        neighbor.x === CONNECTION_OFFSETS[direction][0] && neighbor.y === CONNECTION_OFFSETS[direction][1] ? 1 : 0,
      )
    }
    expect(directions(target, [entity('pipe-to-ground', 0, 5, 2)])).toEqual([])
  })

  it.each<Direction>([0, 1, 2, 3])('only joins walls/gates along gate axis %i', (direction) => {
    const gate = entity('gate', 0, 0, direction)
    const neighbors = CONNECTION_OFFSETS.map(([dx, dy]) => entity('stone-wall', dx, dy))
    expect(directions(gate, neighbors)).toEqual(direction % 2 ? [1, 3] : [0, 2])
    expect(directions(gate, [entity('gate', 1, 0, direction)])).toEqual(direction % 2 ? [1] : [])
  })

  it('connects machines only at fixed ports and rotates rectangular pump ports with the footprint', () => {
    const pump = entity('pump', 0, 0, 1)
    expect(directions(pump, [entity('pipe', -1, 0), entity('pipe', 2, 0), entity('pipe', 0, -1)])).toEqual([1, 3])
    const tank = entity('storage-tank')
    expect(directions(tank, [entity('pipe', 0, -1), entity('pipe', 1, -1), entity('pipe', 3, 2)])).toEqual([0, 1])
    const exchanger = entity('heat-exchanger')
    expect(directions(exchanger, [entity('pipe', 1, -1), entity('heat-pipe', 1, 2)])).toEqual([0, 2])
    expect(directions(exchanger, [entity('heat-pipe', 1, -1), entity('pipe', 1, 2)])).toEqual([])
    expect(directions(entity('assembling-machine-2'), [entity('pipe', 1, -1)])).toEqual([])
  })

  it('updates both ends after movement/rotation/deletion and does not mutate saved records', () => {
    const pipe = entity('pipe')
    const endpoint = entity('pipe-to-ground', 1, 0, 3)
    const original = structuredClone([pipe, endpoint])
    expect(directions(pipe, [endpoint])).toEqual([1])
    expect(directions(endpoint, [pipe])).toEqual([3])
    expect(directions(pipe, [{ ...endpoint, direction: 0 }])).toEqual([])
    expect(directions(pipe, [{ ...endpoint, x: 2 }])).toEqual([])
    expect(directions(pipe, [])).toEqual([])
    expect(directions(pipe, [endpoint])).toEqual([1])
    expect([pipe, endpoint]).toEqual(original)
  })

  it('keeps every generated fixed port on an integer boundary tile under all four orientations', () => {
    for (const prototype of Object.keys(CONNECTION_PORTS) as Prototype[]) {
      for (const direction of [0, 1, 2, 3] as const) {
        const target = entity(prototype, -10, -10, direction)
        const size = footprint(target)
        for (const port of entityPorts(target)) {
          expect(Number.isInteger(port.x), prototype).toBe(true)
          expect(Number.isInteger(port.y), prototype).toBe(true)
          expect(port.x, prototype).toBeGreaterThanOrEqual(target.x)
          expect(port.x, prototype).toBeLessThan(target.x + size.width)
          expect(port.y, prototype).toBeGreaterThanOrEqual(target.y)
          expect(port.y, prototype).toBeLessThan(target.y + size.height)
          const [dx, dy] = CONNECTION_OFFSETS[port.direction]
          expect(port.x + dx < target.x || port.x + dx >= target.x + size.width
            || port.y + dy < target.y || port.y + dy >= target.y + size.height, prototype).toBe(true)
        }
      }
    }
  })
})
