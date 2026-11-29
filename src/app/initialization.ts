import { create } from 'zustand'
import { activeBlueprint, initializeWorkspace, prepareSpriteAssets, useEditorStore } from '../features/editor'
import { PROTOTYPES } from '../features/blueprints/entityDefinitions'

const TOTAL_STARTUP_TASKS = PROTOTYPES.length + 5
type InitializationState = {
  readonly completed: number
  readonly total: number
  readonly stage: string
  readonly assetsReady: boolean
  readonly ready: boolean
  readonly error: 'storage' | 'renderer' | 'startup' | null
  readonly warnings: readonly string[]
}

export const useInitialization = create<InitializationState>(() => ({
  completed: 0, total: TOTAL_STARTUP_TASKS, stage: 'Opening local workspace',
  assetsReady: false, ready: false, error: null, warnings: [],
}))

let initialization: Promise<void> | undefined

export const finishInitialization = (): void => {
  useInitialization.setState({ completed: TOTAL_STARTUP_TASKS, stage: 'Workspace ready', ready: true })
}

export const failRendererInitialization = (): void => {
  useInitialization.setState({ error: 'renderer', stage: 'The editor could not start' })
}

export const initializeApplication = (): Promise<void> => {
  if (initialization) return initialization
  useInitialization.setState({ error: null, completed: 0, stage: 'Opening local workspace' })
  initialization = (async () => {
    await initializeWorkspace()
    if (useEditorStore.getState().saveStatus === 'load-error') {
      useInitialization.setState({ error: 'storage', stage: 'Local storage unavailable' })
      return
    }
    useInitialization.setState({ completed: 1, stage: 'Loading editor' })
    await import('../features/editor/rendering/createBlueprintRenderer')
    useInitialization.setState({ completed: 2, stage: 'Checking saved sprites' })
    const warnings = await prepareSpriteAssets(({ completed, total, stage }) => {
      useInitialization.setState({ completed: 3 + completed, stage: `${stage}${completed < total ? ` · ${completed} / ${total}` : ''}` })
    })
    useInitialization.setState({ completed: TOTAL_STARTUP_TASKS - 1, stage: 'Starting editor', assetsReady: true, warnings })
    if (!activeBlueprint(useEditorStore.getState())) finishInitialization()
  })().catch(() => {
    useInitialization.setState({ error: 'startup', stage: 'Application could not load' })
  }).finally(() => {
    if (useInitialization.getState().error) initialization = undefined
  })
  return initialization
}
