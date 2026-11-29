import { Icon } from '../shared/ui/Icon'

type LoadingScreenProps = {
  readonly completed: number
  readonly total: number
  readonly stage: string
  readonly error: 'storage' | 'renderer' | 'startup' | null
  readonly onRetry: () => void
}

export const LoadingScreen = (props: LoadingScreenProps) => {
  const percent = Math.floor(props.completed / props.total * 100)
  return (
    <main className="fixed inset-0 z-50 flex min-h-dvh flex-col overflow-y-auto bg-[#121619] font-sans" aria-label="Application initialization" aria-busy={!props.error}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,#3c3425_0%,transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(#66747d22_1px,transparent_1px),linear-gradient(90deg,#66747d22_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="relative m-auto flex w-full max-w-3xl flex-col items-center px-6 py-14 sm:px-14">
        <img src={`${import.meta.env.BASE_URL}branding/logo.png`} alt="Factorio Blueprint Maker" width="586" height="178" className="mb-14 h-auto w-full max-w-xl drop-shadow-[0_12px_18px_#0009] sm:mb-20" />
        <div className="w-full max-w-xl">
          <div className="mb-3 flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-muted">
            <span>Preparing your workspace</span><span className="ml-3 text-accent" aria-hidden="true">{percent}%</span>
          </div>
          <div role="progressbar" aria-label="Application loading progress" aria-valuemin={0} aria-valuemax={props.total} aria-valuenow={props.completed} aria-valuetext={`${percent}% · ${props.stage}`} aria-describedby="loading-stage"
            className="h-7 overflow-hidden rounded-sm border border-black bg-black/60 p-1 shadow-[0_1px_0_#ffffff20,inset_0_2px_5px_#000]">
            <div className="h-full border-t border-amber-200/60 bg-accent shadow-[0_0_14px_#f3b44b40]" style={{ width: `${percent}%` }}>
              <div className="h-full w-full bg-[repeating-linear-gradient(110deg,transparent_0px,transparent_12px,#00000018_12px,#00000018_20px)]" />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-center gap-3 text-sm text-ink" role="status" aria-live="polite" aria-atomic="true" id="loading-stage">
            {!props.error && <Icon name="grid" className="size-4 shrink-0 animate-spin text-accent [animation-duration:5s] motion-reduce:animate-none" />}
            <p>{props.stage}</p>
          </div>
          {props.error && <div className="mt-6 text-center" role="alert">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">{props.error === 'storage'
              ? 'Saved blueprints could not be read. Enable browser storage or close other editor tabs, then retry. Your existing saves have not been replaced.'
              : props.error === 'renderer' ? 'The grid could not start. Enable WebGL in your browser and reload. Your saved blueprints remain in this browser.'
                : 'Some application files could not load. Check your connection and reload. Your saved blueprints remain in this browser.'}</p>
            <button className="mt-5 border border-accent/60 bg-accent px-5 py-2.5 text-sm font-semibold text-workspace hover:bg-amber-300" onClick={props.onRetry}>{props.error === 'storage' ? 'Retry storage' : 'Reload editor'}</button>
          </div>}
        </div>
        <p className="mt-12 font-mono text-xs uppercase tracking-[0.25em] text-muted/70">Plan. Place. Build.</p>
      </div>
      <footer className="relative flex flex-wrap justify-between gap-3 border-t border-line/40 px-6 py-5 text-xs text-muted/70 sm:px-10">
        <span>Factorio Blueprint Designer</span><span>Your factory plans stay in this browser.</span>
      </footer>
    </main>
  )
}
