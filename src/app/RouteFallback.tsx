import { Link } from 'react-router'

type RouteFallbackProps = { readonly error?: boolean }

export const RouteFallback = (props: RouteFallbackProps) => (
  <main className="grid min-h-dvh place-content-center gap-5 px-6 py-12 text-center" aria-labelledby="route-title">
    <p className="font-mono text-xs tracking-widest text-accent">FACTORIO BLUEPRINT DESIGNER</p>
    <h1 id="route-title" className="text-3xl font-semibold focus:outline-none" tabIndex={-1}>{props.error ? 'This screen could not open.' : 'Page not found.'}</h1>
    <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">{props.error ? 'Return to the welcome screen and try opening the editor again. Your workspace is kept in this session.' : 'This address does not match an application route. Your local blueprints are still available in the editor.'}</p>
    <div className="flex flex-wrap justify-center gap-4">
      <Link to="/" className="rounded border border-line px-4 py-3 hover:bg-raised">Return to welcome</Link>
      {!props.error && <Link to="/editor" className="rounded bg-accent px-4 py-3 font-semibold text-workspace">Open editor</Link>}
    </div>
  </main>
)

export const RouteError = () => <RouteFallback error />
