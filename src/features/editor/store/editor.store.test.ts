import { beforeEach, describe, expect, it } from 'vitest'
import { activeBlueprint, rotationTarget, useEditorStore } from './editor.store'
import type { Direction, Prototype } from '../../blueprints'
import { directionForPrototype } from '../domain/rotation'
import { PROTOTYPES } from '../../blueprints/entityDefinitions'
import { ENTITY_CATALOG } from '../domain/entityCatalog'

const store = useEditorStore
const current = () => activeBlueprint(store.getState())

beforeEach(() => {
  store.setState(store.getInitialState(), true)
  store.getState().newBlueprint()
})

describe('editor commands', () => {
  it('deduplicates selection, ignores missing IDs and keeps selection out of document history/revisions', () => {
    store.getState().place(0, 0)
    store.getState().place(1, 0)
    const ids = current()?.entities.map((entity) => entity.id) ?? []
    const before = store.getState()
    store.getState().selectMany([...ids, ids[0], 'missing'])
    expect(store.getState().selectedIds).toEqual(ids)
    expect(store.getState().blueprints).toBe(before.blueprints)
    expect(store.getState().past).toBe(before.past)
    expect(store.getState().revision).toBe(before.revision)
    store.getState().select(ids[0])
    expect(store.getState().selectedIds).toEqual([ids[0]])
    store.getState().select(null)
    expect(store.getState().selectedIds).toEqual([])
  })

  it('moves a selected group atomically with one history entry and leaves unrelated entities unchanged', () => {
    store.getState().place(0, 0)
    store.getState().place(1, 0)
    store.getState().place(5, 0)
    const before = store.getState()
    const original = current()?.entities ?? []
    store.getState().selectMany(original.slice(0, 2).map((entity) => entity.id))
    store.getState().moveSelected(1, 0)
    expect(current()?.entities).toEqual([{ ...original[0], x: 1 }, { ...original[1], x: 2 }, original[2]])
    expect(store.getState().past).toHaveLength(before.past.length + 1)
    expect(store.getState().revision).toBe(before.revision + 1)
    store.getState().undo()
    expect(current()?.entities).toEqual(original)
    expect(store.getState().selectedIds).toEqual([])
    store.getState().redo()
    expect(current()?.entities.map((entity) => entity.x)).toEqual([1, 2, 5])
  })

  it('rejects an entire group move when one destination is occupied and ignores no-op moves', () => {
    store.getState().place(0, 0)
    store.getState().place(1, 0)
    store.getState().place(3, 0)
    store.getState().selectMany(current()?.entities.slice(0, 2).map((entity) => entity.id) ?? [])
    const before = store.getState()
    store.getState().moveSelected(2, 0)
    expect(store.getState().notice).toContain('blocked')
    expect(store.getState().blueprints).toBe(before.blueprints)
    expect(store.getState().past).toBe(before.past)
    expect(store.getState().revision).toBe(before.revision)
    store.getState().moveSelected(0, 0)
    expect(store.getState().revision).toBe(before.revision)
  })

  it('deletes a group in one undoable operation and erases only an explicitly targeted entity', () => {
    for (const x of [0, 1, 2]) store.getState().place(x, 0)
    const original = current()?.entities ?? []
    store.getState().selectMany(original.slice(0, 2).map((entity) => entity.id))
    store.getState().remove(original[2].id)
    expect(store.getState().selectedIds).toEqual(original.slice(0, 2).map((entity) => entity.id))
    const before = store.getState()
    store.getState().remove()
    expect(current()?.entities).toEqual([])
    expect(store.getState().selectedIds).toEqual([])
    expect(store.getState().past).toHaveLength(before.past.length + 1)
    store.getState().undo()
    expect(current()?.entities).toEqual(original.slice(0, 2))
  })

  it('does not rotate a group and clears selection on document and palette changes', () => {
    store.getState().place(0, 0)
    store.getState().place(1, 0)
    store.getState().selectMany(current()?.entities.map((entity) => entity.id) ?? [])
    const before = store.getState()
    expect(rotationTarget(before)).toBeUndefined()
    store.getState().rotate()
    expect(store.getState()).toBe(before)
    store.getState().choosePrototype('pump')
    expect(store.getState().selectedIds).toEqual([])
    store.getState().selectMany(current()?.entities.map((entity) => entity.id) ?? [])
    store.getState().newBlueprint()
    expect(store.getState().selectedIds).toEqual([])
  })

  it.each(PROTOTYPES)('places, moves, rotates or rejects rotation, and removes %s', (prototype) => {
    store.getState().choosePrototype(prototype)
    store.getState().place(-10, -10)
    const entity = current()?.entities[0]
    if (!entity) throw new Error(`Could not place ${prototype}`)
    store.getState().setTool('select')
    store.getState().select(entity.id)
    store.getState().move(entity.id, 4, 6)
    store.getState().rotate()
    expect(current()?.entities[0]).toMatchObject({ prototype, x: 4, y: 6, direction: ENTITY_CATALOG[prototype].rotatable ? 1 : 0 })
    store.getState().remove()
    expect(current()?.entities).toHaveLength(0)
    store.getState().undo()
    expect(current()?.entities[0].prototype).toBe(prototype)
  })

  it('rejects rectangular rotations into a neighbour without changing history or saved direction', () => {
    store.getState().choosePrototype('pump')
    store.getState().place(0, 0)
    const pump = current()?.entities[0]
    if (!pump) throw new Error('Expected a pump')
    store.getState().choosePrototype('iron-chest')
    store.getState().place(1, 0)
    store.getState().setTool('select')
    store.getState().select(pump.id)
    const before = store.getState()
    store.getState().rotate()
    expect(store.getState().blueprints).toBe(before.blueprints)
    expect(store.getState().past).toBe(before.past)
    expect(store.getState().revision).toBe(before.revision)
    expect(current()?.entities[0].direction).toBe(0)
    store.getState().remove(current()?.entities[1].id)
    store.getState().select(pump.id)
    store.getState().rotate()
    expect(current()?.entities[0].direction).toBe(1)
  })

  it.each<Prototype>(['transport-belt', 'fast-transport-belt', 'inserter', 'fast-inserter'])(
    'cycles placement and selected %s through four directions with reversible edits', (prototype) => {
      store.getState().choosePrototype(prototype)
      const revision = store.getState().revision
      for (const direction of [1, 2, 3, 0]) {
        store.getState().rotate()
        expect(store.getState().direction).toBe(direction)
      }
      expect(store.getState().revision).toBe(revision)
      store.getState().place(0, 0)
      store.getState().setTool('select')
      store.getState().select(current()?.entities[0].id ?? null)
      for (const direction of [1, 2, 3, 0]) {
        store.getState().rotate()
        expect(current()?.entities[0].direction).toBe(direction)
      }
      store.getState().undo()
      expect(current()?.entities[0].direction).toBe(3)
      store.getState().redo()
      expect(current()?.entities[0].direction).toBe(0)
    },
  )

  it.each<Prototype>(['assembling-machine-1', 'stone-furnace', 'wooden-chest', 'steel-chest', 'small-electric-pole'])(
    'does not rotate %s or inherit a belt direction when placing it', (prototype) => {
      store.getState().choosePrototype('transport-belt')
      store.getState().rotate()
      store.getState().choosePrototype(prototype)
      store.getState().rotate()
      expect(store.getState().direction).toBe(1)
      expect(store.getState().notice).toContain('cannot be rotated')
      store.getState().place(0, 0)
      expect(current()?.entities[0].direction).toBe(0)
      store.getState().setTool('select')
      store.getState().select(current()?.entities[0].id ?? null)
      const before = store.getState()
      store.getState().rotate()
      expect(store.getState().blueprints).toBe(before.blueprints)
      expect(store.getState().past).toBe(before.past)
      expect(store.getState().future).toBe(before.future)
      expect(store.getState().revision).toBe(before.revision)
      store.getState().choosePrototype('transport-belt')
      store.getState().place(4, 0)
      expect(current()?.entities[1].direction).toBe(1)
    },
  )

  it('ignores rotation with no selected entity instead of changing the next placement direction', () => {
    const before = store.getState()
    store.getState().rotate()
    expect(store.getState()).toBe(before)
  })

  it('reads legacy fixed-entity directions without rotating their visuals or rewriting saved records', () => {
    store.getState().choosePrototype('assembling-machine-1')
    store.getState().place(0, 0)
    store.setState((state) => ({ blueprints: state.blueprints.map((blueprint) => ({ ...blueprint,
      entities: blueprint.entities.map((entity) => ({ ...entity, direction: 3 as Direction })),
    })) }))
    store.getState().setTool('select')
    store.getState().select(current()?.entities[0].id ?? null)
    const before = store.getState()
    store.getState().rotate()
    expect(store.getState().blueprints).toBe(before.blueprints)
    expect(current()?.entities[0].direction).toBe(3)
    expect(directionForPrototype('assembling-machine-1', 3)).toBe(0)
  })

  it('places, moves, rotates and removes entities with reversible history', () => {
    store.getState().place(-1, 2)
    const id = current()?.entities[0].id
    expect(id).toBeDefined()
    if (!id) throw new Error('Expected a placed entity')
    store.getState().select(id)
    store.getState().move(id, 4, -3)
    store.getState().rotate()
    expect(current()?.entities[0]).toMatchObject({ x: 4, y: -3, direction: 1 })
    store.getState().remove()
    expect(current()?.entities).toHaveLength(0)
    store.getState().undo()
    expect(current()?.entities[0]).toMatchObject({ x: 4, y: -3, direction: 1 })
    store.getState().redo()
    expect(current()?.entities).toHaveLength(0)
  })
  it('rejects overlapping moves without adding history or changing the document', () => {
    store.getState().place(0, 0)
    store.getState().place(1, 0)
    const id = current()?.entities[1].id
    if (!id) throw new Error('Expected a second entity')
    const revision = store.getState().revision
    store.getState().move(id, 0, 0)
    expect(current()?.entities[1].x).toBe(1)
    expect(store.getState().revision).toBe(revision)
    expect(store.getState().notice).toContain('blocked')
  })
  it('keeps documents independent, resets history on switch, and deletes the active document', () => {
    const firstId = store.getState().activeId
    store.getState().renameBlueprint('Smelting')
    store.getState().place(0, 0)
    store.getState().newBlueprint()
    const secondId = store.getState().activeId
    expect(current()?.entities).toHaveLength(0)
    if (!firstId || !secondId) throw new Error('Expected two blueprint IDs')
    store.getState().openBlueprint(firstId)
    expect(current()?.name).toBe('Smelting')
    expect(current()?.entities).toHaveLength(1)
    store.getState().undo()
    expect(current()?.entities).toHaveLength(1)
    store.getState().deleteBlueprint(firstId)
    expect(store.getState().activeId).toBe(secondId)
    store.getState().deleteBlueprint(secondId)
    expect(store.getState().activeId).toBeNull()
  })
})
