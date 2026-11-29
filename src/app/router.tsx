import { createBrowserRouter } from 'react-router'
import { ApplicationLayout } from './ApplicationLayout'
import { EditorScreen } from './EditorScreen'
import { RouteError, RouteFallback } from './RouteFallback'
import { WelcomeScreen } from './WelcomeScreen'

export const router = createBrowserRouter([{
  Component: ApplicationLayout,
  children: [
    { index: true, Component: WelcomeScreen, ErrorBoundary: RouteError },
    { path: 'editor', Component: EditorScreen, ErrorBoundary: RouteError },
    { path: '*', Component: RouteFallback, ErrorBoundary: RouteError },
  ],
}])
