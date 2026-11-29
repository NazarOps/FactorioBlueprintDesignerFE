import { ASSET_STORE, openDatabase } from '../../../shared/storage/database'
import { PROTOTYPES } from '../../blueprints/entityDefinitions'
import type { Prototype } from '../../blueprints'

// Bump when the bundled sprite catalog or its image contents change.
const SPRITE_CACHE_KEY = 'entity-sprites-v1-118'
export type SpriteBlobs = Partial<Record<Prototype, Blob>>

export const loadSpriteCache = async (): Promise<SpriteBlobs> => {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(ASSET_STORE, 'readonly')
    const request = transaction.objectStore(ASSET_STORE).get(SPRITE_CACHE_KEY)
    transaction.oncomplete = () => {
      database.close()
      const value: unknown = request.result
      const sprites: SpriteBlobs = {}
      if (typeof value === 'object' && value !== null) {
        for (const prototype of PROTOTYPES) {
          const blob: unknown = Reflect.get(value, prototype)
          if (blob instanceof Blob && blob.size > 0) sprites[prototype] = blob
        }
      }
      resolve(sprites)
    }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Sprite cache read failed.')) }
  })
}

export const saveSpriteCache = async (sprites: SpriteBlobs): Promise<void> => {
  const database = await openDatabase()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(ASSET_STORE, 'readwrite')
    const store = transaction.objectStore(ASSET_STORE)
    // Only disposable sprite data is replaced; workspace records are untouched.
    store.clear()
    store.put(sprites, SPRITE_CACHE_KEY)
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Sprite cache write failed.')) }
  })
}
