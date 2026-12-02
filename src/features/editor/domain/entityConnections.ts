import type { Direction, Entity, Prototype } from '../../blueprints'
import { CONNECTION_PORTS } from './connectionPorts'
import type { ConnectionPort } from './connectionPorts'
import { footprint } from './placement'
import { directionForPrototype } from './rotation'

export const CONNECTION_OFFSETS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const
export type ConnectedPorts = ReadonlyMap<string, readonly ConnectionPort[]>

export const isConnectedTile = (prototype: Prototype): boolean =>
  ['pipe', 'infinity-pipe', 'pipe-to-ground', 'heat-pipe', 'heat-interface', 'stone-wall', 'gate'].includes(prototype)

export const entityPorts = (entity: Entity): ConnectionPort[] => {
  const direction = directionForPrototype(entity.prototype, entity.direction)
  const size = footprint(entity)
  const ports = entity.prototype === 'stone-wall' || entity.prototype === 'gate'
    ? CONNECTION_OFFSETS.flatMap((_, side): ConnectionPort[] =>
      entity.prototype === 'gate' && side % 2 !== 0 ? []
        : [{ network: 'wall', x: 0, y: 0, direction: side as Direction }])
    : CONNECTION_PORTS[entity.prototype] ?? []
  return ports.map((port) => {
    const rotated = [[port.x, port.y], [-port.y, port.x], [-port.x, -port.y], [port.y, -port.x]]
    const [x, y] = port.positions?.[direction] ?? rotated[direction]
    return { network: port.network, x: entity.x + (size.width - 1) / 2 + x,
      y: entity.y + (size.height - 1) / 2 + y, direction: ((port.direction + direction) % 4) as Direction }
  })
}

const portKey = (port: ConnectionPort): string => `${port.network}:${port.x},${port.y}:${port.direction}`

// Match ports on neighboring tiles facing each other. A building's entire
// footprint is not a connector; recipes and underground pairing are not inferred.
export const connectedPorts = (entities: readonly Entity[]): ConnectedPorts => {
  const portsByEntity = new Map(entities.map((entity) => [entity.id, entityPorts(entity)]))
  const allPorts = new Set([...portsByEntity.values()].flat().map(portKey))
  return new Map([...portsByEntity].map(([id, ports]) => [id, ports.filter((port) => {
    const [dx, dy] = CONNECTION_OFFSETS[port.direction]
    return allPorts.has(portKey({ ...port, x: port.x + dx, y: port.y + dy,
      direction: ((port.direction + 2) % 4) as Direction }))
  })]))
}
