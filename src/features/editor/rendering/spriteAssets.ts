import { PROTOTYPES } from '../../blueprints/entityDefinitions'
import type { Prototype } from '../../blueprints'
import { entitySpriteUrl } from '../domain/entityCatalog'
import { loadSpriteCache, saveSpriteCache } from '../storage/spriteCache'
import type { SpriteBlobs } from '../storage/spriteCache'

type SpriteAsset = { readonly url: string; readonly image: HTMLImageElement }
type SpriteProgress = { readonly completed: number; readonly total: number; readonly stage: string }
const SPRITE_CONCURRENCY = 6
const sprites = new Map<Prototype, SpriteAsset>()

export const getSpriteAsset = (prototype: Prototype): SpriteAsset | undefined => sprites.get(prototype)

const decodeSprite = async (blob: Blob): Promise<SpriteAsset> => {
  const url = URL.createObjectURL(blob)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
    return { url, image }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

export const prepareSpriteAssets = async (onProgress: (progress: SpriteProgress) => void): Promise<string[]> => {
  const warnings: string[] = []
  let blobs: SpriteBlobs
  try { blobs = await loadSpriteCache() } catch {
    blobs = {}
    warnings.push('Sprite caching is unavailable. Sprites may need to load again next time.')
  }
  const cachedCount = Object.keys(blobs).length
  let changed = false
  let completed = 0
  let next = 0
  let missing = 0
  const total = PROTOTYPES.length
  const stage = cachedCount === total ? 'Restoring saved sprites' : 'Loading sprites'
  // Bound the entire optional network phase, including later worker batches.
  const fetchSignal = AbortSignal.timeout(15000)
  onProgress({ completed, total, stage })

  const worker = async () => {
    while (next < total) {
      const prototype = PROTOTYPES[next++]
      let asset: SpriteAsset | undefined
      const cached = blobs[prototype]
      if (cached) {
        try { asset = await decodeSprite(cached) } catch {
          delete blobs[prototype]
          changed = true
        }
      }
      if (!asset) {
        try {
          const response = await fetch(entitySpriteUrl(prototype), { signal: fetchSignal })
          if (!response.ok) throw new Error('Sprite unavailable')
          const blob = await response.blob()
          asset = await decodeSprite(blob)
          blobs[prototype] = blob
          changed = true
        } catch { missing++ }
      }
      if (asset) sprites.set(prototype, asset)
      completed++
      onProgress({ completed, total, stage })
    }
  }
  await Promise.all(Array.from({ length: SPRITE_CONCURRENCY }, worker))
  onProgress({ completed, total, stage: changed ? 'Saving sprites for next time' : 'Sprite cache ready' })
  if (changed) {
    try { await saveSpriteCache(blobs) } catch {
      warnings.push('Sprites could not be cached. Your blueprints still save separately; sprites will reload next time.')
    }
  }
  if (missing) warnings.push(`${missing} ${missing === 1 ? 'sprite' : 'sprites'} unavailable. Schematic icons are being used; reload when assets are available to try again.`)
  return warnings
}
