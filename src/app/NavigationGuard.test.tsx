// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router'
import { useEditorStore } from '../features/editor'
import { NavigationGuard } from './NavigationGuard'
import { RouteError } from './RouteFallback'
import { WelcomeScreen } from './WelcomeScreen'

// jsdom has no native modal dialog implementation; browser tests cover focus.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () { this.open = true }
  HTMLDialogElement.prototype.close = function () { this.open = false }
  useEditorStore.setState({ saveStatus: 'saved', storageError: null })
})
afterEach(cleanup)

const renderRoutes = (failEditor = false) => {
  const router = createMemoryRouter([{
    element: <><Outlet /><NavigationGuard /></>,
    children: [
      { path: '/', element: <WelcomeScreen /> },
      { path: '/editor', element: <Link to="/">Welcome</Link>, ErrorBoundary: RouteError,
        ...(failEditor ? { loader: () => { throw new Error('Screen unavailable') } } : {}) },
    ],
  }], { initialEntries: ['/editor'] })
  render(<RouterProvider router={router} />)
  return router
}

describe('guest navigation and recovery', { timeout: 15000 }, () => {
  it('shows welcome options and a guest link without initializing browser storage', () => {
    render(<RouterProvider router={createMemoryRouter([{ path: '/', Component: WelcomeScreen }])} />)
    expect(screen.getByRole('img', { name: 'Factorio Blueprint Maker' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Login' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'Register' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('link', { name: 'Continue as Guest' }).getAttribute('href')).toBe('/editor')
    expect(screen.getByText('Login and registration are planned for after V1.')).toBeDefined()
  })

  it('waits for the latest save confirmation before completing navigation', async () => {
    const router = renderRoutes()
    await screen.findByRole('link', { name: 'Welcome' })
    act(() => { useEditorStore.setState({ saveStatus: 'saving' }) })
    await userEvent.click(screen.getByRole('link', { name: 'Welcome' }))
    expect(router.state.location.pathname).toBe('/editor')
    expect(screen.getByRole('dialog', { name: 'Saving your workspace' })).toBeDefined()
    act(() => { useEditorStore.setState({ saveStatus: 'saved' }) })
    await screen.findByRole('heading', { name: 'Welcome to your factory planning desk.' })
    expect(router.state.location.pathname).toBe('/')
    router.dispose()
  })

  it('preserves a failed draft and lets the user cancel blocked navigation', async () => {
    const router = renderRoutes()
    await screen.findByRole('link', { name: 'Welcome' })
    act(() => { useEditorStore.setState({ saveStatus: 'saving' }) })
    await userEvent.click(screen.getByRole('link', { name: 'Welcome' }))
    act(() => { useEditorStore.setState({ saveStatus: 'error', storageError: 'Changes are only in memory.' }) })
    expect(screen.getByRole('alert').textContent).toBe('Changes are only in memory.')
    expect(screen.getByRole('button', { name: 'Retry save and continue' })).toBeDefined()
    await userEvent.click(screen.getByRole('button', { name: 'Stay in editor' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(router.state.location.pathname).toBe('/editor')
    expect(useEditorStore.getState().saveStatus).toBe('error')
    router.dispose()
  })

  it('requests browser unload confirmation only while changes are unsaved', async () => {
    const router = renderRoutes()
    await screen.findByRole('link', { name: 'Welcome' })
    for (const saveStatus of ['saved', 'saving', 'error'] as const) {
      act(() => { useEditorStore.setState({ saveStatus }) })
      const event = new Event('beforeunload', { cancelable: true })
      fireEvent(window, event)
      expect(event.defaultPrevented).toBe(saveStatus !== 'saved')
    }
    router.dispose()
  })

  it('recovers from a route failure through the welcome screen', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    try {
      const router = renderRoutes(true)
      await screen.findByRole('heading', { name: 'This screen could not open.' })
      await userEvent.click(screen.getByRole('link', { name: 'Return to welcome' }))
      await screen.findByRole('link', { name: 'Continue as Guest' })
      await waitFor(() => expect(router.state.location.pathname).toBe('/'))
      router.dispose()
    } finally { consoleError.mockRestore() }
  })
})
