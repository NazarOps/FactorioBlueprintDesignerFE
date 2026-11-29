import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { NavigationGuard } from './NavigationGuard'

export type ApplicationOutletContext = { readonly setHasPendingForm: (pending: boolean) => void }

export const ApplicationLayout = () => {
  const location = useLocation()
  const [hasPendingForm, setHasPendingForm] = useState(false)
  useEffect(() => {
    document.title = location.pathname === '/editor' ? 'Editor | Factorio Blueprint Designer' : 'Factorio Blueprint Designer'
    document.querySelector<HTMLElement>('h1')?.focus()
  }, [location.pathname])

  return <><Outlet context={{ setHasPendingForm } satisfies ApplicationOutletContext} /><NavigationGuard hasPendingForm={hasPendingForm} /></>
}
