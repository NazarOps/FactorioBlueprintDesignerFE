import { Container, Graphics } from 'pixi.js'
import type { Direction, Entity } from '../../blueprints'
import type { ConnectionPort } from '../domain/connectionPorts'
import { CONNECTION_OFFSETS } from '../domain/entityConnections'

const NETWORK_STYLE = {
  fluid: { outer: 0x303c40, body: 0x839999, highlight: 0xb2c4bd, width: 0.48 },
  heat: { outer: 0x4c3427, body: 0xbc7943, highlight: 0xe2ad6f, width: 0.48 },
  wall: { outer: 0x4a4c43, body: 0x999c85, highlight: 0xc4c5af, width: 0.64 },
} as const

export const drawConnectedEntity = (entity: Entity, ports: readonly ConnectionPort[], tileSize: number): Container => {
  const container = new Container({ x: (entity.x + 0.5) * tileSize, y: (entity.y + 0.5) * tileSize })
  const network = entity.prototype === 'stone-wall' || entity.prototype === 'gate' ? 'wall'
    : entity.prototype === 'heat-pipe' || entity.prototype === 'heat-interface' ? 'heat' : 'fluid'
  const style = NETWORK_STYLE[network]
  const shape = new Graphics()
  container.addChild(shape)
  const half = tileSize / 2
  const sides = ports.map((port) => port.direction)
  if (entity.prototype === 'gate') sides.push(entity.direction, ((entity.direction + 2) % 4) as Direction)
  const uniqueSides = [...new Set(sides)]
  for (const [color, width] of [[style.outer, style.width + 0.12], [style.body, style.width], [style.highlight, style.width * 0.35]]) {
    for (const side of uniqueSides) {
      const [dx, dy] = CONNECTION_OFFSETS[side]
      shape.moveTo(0, 0).lineTo(dx * half, dy * half).stroke({ color, width: tileSize * width, cap: 'butt' })
    }
    const radius = tileSize * width / 2
    if (network === 'wall') shape.rect(-radius, -radius, radius * 2, radius * 2).fill(color)
    else shape.circle(0, 0, radius).fill(color)
  }
  // Joint collars stop within each tile; the track itself reaches its neighbor.
  for (const side of uniqueSides) {
    const [dx, dy] = CONNECTION_OFFSETS[side]
    const x = dx * tileSize * 0.3
    const y = dy * tileSize * 0.3
    const reach = tileSize * style.width / 2
    shape.moveTo(x - dy * reach, y + dx * reach).lineTo(x + dy * reach, y - dx * reach)
      .stroke({ color: style.outer, width: tileSize * 0.045, alpha: 0.65 })
  }
  if (network === 'wall') {
    shape.moveTo(-tileSize * 0.18, 0).lineTo(tileSize * 0.18, 0)
      .stroke({ color: style.outer, width: 1 })
    shape.moveTo(0, 0).lineTo(0, tileSize * 0.2).stroke({ color: style.outer, width: 1 })
  }
  if (entity.prototype === 'infinity-pipe' || entity.prototype === 'heat-interface') {
    shape.rect(-4, -4, 8, 8).fill(network === 'heat' ? 0xffcf67 : 0x7ad1df)
  }
  if (entity.prototype === 'pipe-to-ground') {
    const hood = new Graphics()
    if (!uniqueSides.length) hood.moveTo(0, 0).lineTo(0, -tileSize * 0.36)
      .stroke({ color: style.body, width: tileSize * style.width, cap: 'butt' })
    hood.roundRect(-tileSize * 0.34, -tileSize * 0.08, tileSize * 0.68, tileSize * 0.48, 3)
      .fill(0x65736a).stroke({ color: 0xaabb9a, width: 2 })
    hood.moveTo(-tileSize * 0.24, tileSize * 0.04).lineTo(tileSize * 0.24, tileSize * 0.04)
      .stroke({ color: 0x273330, width: 3 })
    hood.rotation = entity.direction * Math.PI / 2
    container.addChild(hood)
  }
  if (entity.prototype === 'gate') {
    const panel = new Graphics()
    for (const y of [-0.3, -0.1, 0.1, 0.3]) panel.rect(-tileSize * 0.23, y * tileSize, tileSize * 0.46, tileSize * 0.06).fill(0x4d5957)
    panel.rotation = entity.direction * Math.PI / 2
    container.addChild(panel)
  }
  return container
}

// Show only connected fixed ports on ordinary buildings, joining the pipe to
// the existing footprint graphic without stretching the inventory artwork.
export const drawConnectionAdapters = (entity: Entity, ports: readonly ConnectionPort[], tileSize: number): Graphics => {
  const shape = new Graphics()
  for (const port of ports) {
    const style = NETWORK_STYLE[port.network]
    const [dx, dy] = CONNECTION_OFFSETS[port.direction]
    const x = (port.x - entity.x + 0.5) * tileSize
    const y = (port.y - entity.y + 0.5) * tileSize
    shape.moveTo(x - dx * tileSize / 2, y - dy * tileSize / 2)
      .lineTo(x + dx * tileSize / 2, y + dy * tileSize / 2)
      .stroke({ color: style.outer, width: tileSize * (style.width + 0.12), cap: 'butt' })
    shape.moveTo(x - dx * tileSize / 2, y - dy * tileSize / 2)
      .lineTo(x + dx * tileSize / 2, y + dy * tileSize / 2)
      .stroke({ color: style.body, width: tileSize * style.width, cap: 'butt' })
  }
  return shape
}
