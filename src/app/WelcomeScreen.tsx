import { Link } from 'react-router'
import { Icon } from '../shared/ui/Icon'

export const WelcomeScreen = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-12 font-sans" aria-labelledby="welcome-title">
    <div className="w-full max-w-xl text-center">
      <img src="/branding/logo.png" alt="Factorio Blueprint Maker" className="mx-auto mb-10 w-full max-w-100" />
      <p className="mb-3 font-mono text-xs tracking-[0.22em] text-accent">PLAN. PLACE. BUILD.</p>
      <h1 id="welcome-title" className="text-3xl font-semibold tracking-tight focus:outline-none sm:text-4xl" tabIndex={-1}>Welcome to your factory planning desk.</h1>
      <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted">Design your next factory, one tile at a time. Create blueprints and pick up where you left off, right here in your browser.</p>
      <div className="mt-9 rounded-lg border border-line bg-panel p-6 sm:p-8">
        <Link to="/editor" className="flex items-center justify-center gap-3 rounded bg-accent px-5 py-3.5 font-semibold text-workspace hover:bg-amber-300">
          Continue as Guest <Icon name="grid" className="size-5" />
        </Link>
        <p className="mb-6 mt-3 text-xs text-muted">No account or backend connection required.</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" disabled aria-describedby="authentication-availability" className="border border-line px-4 py-2.5 text-muted opacity-60">Login</button>
          <button type="button" disabled aria-describedby="authentication-availability" className="border border-line px-4 py-2.5 text-muted opacity-60">Register</button>
        </div>
        <p id="authentication-availability" className="mt-3 text-xs leading-relaxed text-muted">Login and registration are planned for after V1.</p>
      </div>
      <p className="mx-auto mt-7 max-w-md text-xs leading-relaxed text-muted">Blueprints are saved automatically on this device. Clearing browser or site data deletes your locally saved blueprints.</p>
    </div>
  </main>
)
