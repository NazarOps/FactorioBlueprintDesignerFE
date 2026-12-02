import { Container, Graphics } from 'pixi.js'
import type { Direction, Entity } from '../../blueprints'
import { BELT_COLORS, isTransportBelt } from '../domain/beltConnections'
import type { BeltShape } from '../domain/beltConnections'

// Inventory icons are not tileable world sprites. Draw a continuous two-lane
// track instead, including when optional local assets are unavailable.
export const drawTransportBelt = (entity: Entity, shape: BeltShape, tileSize: number, inputs: readonly Direction[]): Container => {
  const container = new Container({ x: (entity.x + 0.5) * tileSize, y: (entity.y + 0.5) * tileSize })
  container.rotation = entity.direction * Math.PI / 2
  const track = new Graphics()
  const half = tileSize / 2
  const mirror = shape === 'right' ? -1 : 1
  const color = isTransportBelt(entity.prototype) ? BELT_COLORS[entity.prototype] : BELT_COLORS['transport-belt']

  // A straight receiver still meets incoming side belts. Extend beneath the
  // main track so its side rail cannot leave a narrow ground seam at the join.
  if (shape === 'straight') {
    for (const side of inputs) {
      const localSide = (side - entity.direction + 4) % 4
      if (localSide !== 1 && localSide !== 3) continue
      const edge = localSide === 1 ? half : -half
      for (const [color, width] of [[0x171b1b, 0.92], [0x727976, 0.84], [0x343a38, 0.7], [0x92927b, 0.025]]) {
        track.moveTo(edge, 0).lineTo(edge * 0.5, 0).stroke({ color, width: tileSize * width, cap: 'butt' })
      }
    }
  }

  const path = () => {
    if (shape === 'straight') track.moveTo(0, half).lineTo(0, -half)
    else if (shape === 'left') track.moveTo(-half, 0).arc(-half, -half, half, Math.PI / 2, 0, true)
    else track.moveTo(half, 0).arc(half, -half, half, Math.PI / 2, Math.PI)
  }
  path()
  track.stroke({ color: 0x171b1b, width: tileSize * 0.92, cap: 'butt' })
  path()
  track.stroke({ color: 0x727976, width: tileSize * 0.84, cap: 'butt' })
  path()
  track.stroke({ color: 0x343a38, width: tileSize * 0.7, cap: 'butt' })

  const pointOnTrack = (t: number) => {
    if (shape === 'straight') return { x: 0, y: half - tileSize * t, dx: 0, dy: -1 }
    const angle = (1 - t) * Math.PI / 2
    return { x: mirror * (-half + half * Math.cos(angle)), y: -half + half * Math.sin(angle),
      dx: mirror * Math.sin(angle), dy: -Math.cos(angle) }
  }
  // Treads and a center divider make the two lanes readable at normal zoom.
  for (let i = 0; i < 6; i++) {
    const { x, y, dx, dy } = pointOnTrack((i + 0.5) / 6)
    const reach = tileSize * 0.32
    track.moveTo(x - dy * reach, y + dx * reach).lineTo(x + dy * reach, y - dx * reach)
      .stroke({ color: 0x60665c, width: tileSize * 0.035 })
  }
  path()
  track.stroke({ color: 0x92927b, width: tileSize * 0.025, alpha: 0.65, cap: 'butt' })
  for (const t of [0.27, 0.73]) {
    const { x, y, dx, dy } = pointOnTrack(t)
    const reach = tileSize * 0.17
    const depth = tileSize * 0.065
    for (const lane of [-1, 1]) {
      const cx = x - dy * lane * tileSize * 0.17
      const cy = y + dx * lane * tileSize * 0.17
      track.moveTo(cx - dx * depth - dy * reach / 2, cy - dy * depth + dx * reach / 2)
        .lineTo(cx + dx * depth, cy + dy * depth)
        .lineTo(cx - dx * depth + dy * reach / 2, cy - dy * depth - dx * reach / 2)
        .stroke({ color, width: tileSize * 0.065, cap: 'round', join: 'round' })
    }
  }
  container.addChild(track)
  return container
}
