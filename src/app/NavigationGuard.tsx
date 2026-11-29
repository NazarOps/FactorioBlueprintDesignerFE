import { useEffect } from 'react'
import { useBeforeUnload, useBlocker } from 'react-router'
import { retrySave, useEditorStore } from '../features/editor'
import { Modal } from '../shared/ui/Modal'

type NavigationGuardProps = { readonly hasPendingForm?: boolean }

export const NavigationGuard = (props: NavigationGuardProps) => {
  const saveStatus = useEditorStore((state) => state.saveStatus)
  const storageError = useEditorStore((state) => state.storageError)
  // Read current state at navigation time, including edits in the same event.
  const blocker = useBlocker(() => {
    const status = useEditorStore.getState().saveStatus
    return Boolean(props.hasPendingForm) || status === 'saving' || status === 'error'
  })
  useBeforeUnload((event) => {
    const status = useEditorStore.getState().saveStatus
    if (props.hasPendingForm || status === 'saving' || status === 'error') { event.preventDefault(); event.returnValue = '' }
  })

  useEffect(() => {
    if (blocker.state === 'blocked' && saveStatus === 'saved' && !props.hasPendingForm) blocker.proceed()
  }, [blocker, saveStatus, props.hasPendingForm])

  if (blocker.state !== 'blocked') return null

  return <Modal title={props.hasPendingForm ? 'Finish renaming before leaving' : saveStatus === 'error' ? 'Save before leaving' : 'Saving your workspace'} onClose={() => blocker.reset()}>
    <p role={saveStatus === 'error' ? 'alert' : 'status'} className="text-sm leading-relaxed text-muted">
      {props.hasPendingForm ? 'Your new name has not been applied. Stay to apply it or cancel the rename before navigating.' : saveStatus === 'error' ? storageError : 'Waiting for your latest changes to be saved. Navigation will continue when browser storage confirms the save.'}
    </p>
    <div className="mt-6 flex justify-end gap-3">
      <button type="button" className="border border-line px-4 py-2 text-sm" onClick={() => blocker.reset()}>Stay in editor</button>
      {saveStatus === 'error' && !props.hasPendingForm && <button type="button" className="bg-accent px-4 py-2 text-sm font-semibold text-workspace" onClick={retrySave}>Retry save and continue</button>}
    </div>
  </Modal>
}
