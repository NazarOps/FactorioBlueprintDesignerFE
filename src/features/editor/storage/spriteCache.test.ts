import { IDBDatabase, IDBFactory } from 'fake-indexeddb'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ASSET_STORE, openDatabase, WORKSPACE_STORE } from '../../../shared/storage/database'
import { loadWorkspace, saveWorkspace } from '../../blueprints/storage/blueprintStorage'
import { createBlueprint } from '../../blueprints/blueprint.types'
import { loadSpriteCache, saveSpriteCache } from './spriteCache'

beforeEach(() => vi.stubGlobal('indexedDB', new IDBFactory()))
afterEach(() => vi.unstubAllGlobals())

describe('disposable IndexedDB sprite cache', () => {
  it('upgrades a version 1 database without changing the saved workspace', async () => {
    const blueprint = createBlueprint('Existing factory')
    const snapshot = { schemaVersion: 1 as const, activeId: blueprint.id, blueprints: [blueprint] }
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('factorio-blueprint-designer', 1)
      request.onupgradeneeded = () => request.result.createObjectStore(WORKSPACE_STORE)
      request.onsuccess = () => {
        const database = request.result
        const transaction = database.transaction(WORKSPACE_STORE, 'readwrite')
        transaction.objectStore(WORKSPACE_STORE).put(snapshot, 'local')
        transaction.oncomplete = () => { database.close(); resolve() }
        transaction.onabort = () => reject(transaction.error)
      }
    })
    expect(await loadSpriteCache()).toEqual({})
    await saveSpriteCache({ 'transport-belt': new Blob(['sprite'], { type: 'image/png' }) })
    expect(await loadWorkspace()).toEqual(snapshot)
    const database = await openDatabase()
    expect(database.version).toBe(2)
    expect(database.objectStoreNames.contains(ASSET_STORE)).toBe(true)
    database.close()
  })

  it('round-trips blobs across connections and never clears blueprints when replacing assets', async () => {
    const snapshot = { schemaVersion: 1 as const, activeId: null, blueprints: [] }
    await saveWorkspace(snapshot)
    await saveSpriteCache({ 'transport-belt': new Blob(['belt']), pump: new Blob(['pump']) })
    const cache = await loadSpriteCache()
    expect(await cache['transport-belt']?.text()).toBe('belt')
    expect(await cache.pump?.text()).toBe('pump')
    await saveSpriteCache({ pump: new Blob(['new pump']) })
    expect(Object.keys(await loadSpriteCache())).toEqual(['pump'])
    expect(await loadWorkspace()).toEqual(snapshot)
  })

  it('ignores obsolete versions and malformed entries instead of trusting cached data', async () => {
    const database = await openDatabase()
    await new Promise<void>((resolve) => {
      const transaction = database.transaction(ASSET_STORE, 'readwrite')
      const store = transaction.objectStore(ASSET_STORE)
      store.put({ pump: new Blob(['old']) }, 'entity-sprites-v0')
      store.put({ pump: 'invalid', 'transport-belt': new Blob([]), unknown: new Blob(['unknown']) }, 'entity-sprites-v1-118')
      transaction.oncomplete = () => resolve()
    })
    database.close()
    expect(await loadSpriteCache()).toEqual({})
  })

  it('rejects aborted cache writes and preserves previously committed sprites', async () => {
    await saveSpriteCache({ pump: new Blob(['saved']) })
    const original = IDBDatabase.prototype.transaction
    const mock = vi.spyOn(IDBDatabase.prototype, 'transaction').mockImplementation(function (this: IDBDatabase, ...args) {
      const transaction = original.apply(this, args)
      if (args[0] === ASSET_STORE && args[1] === 'readwrite') queueMicrotask(() => transaction.abort())
      return transaction
    })
    await expect(saveSpriteCache({})).rejects.toThrow('Sprite cache write failed')
    mock.mockRestore()
    expect(await (await loadSpriteCache()).pump?.text()).toBe('saved')
  })
})
