import { Navigate, Outlet, createBrowserRouter } from 'react-router'

import { BuildingDetailPage } from '@/pages/building'
import { BuildingsPage } from '@/pages/buildings'
import { FloorPage } from '@/pages/floor'
import { FloorGpsPage } from '@/pages/floor-gps'
import { isAuthExpired, logout } from '@/features/auth'
import { LoginPage } from '@/pages/login'
import { AdminLayout } from '@/widgets/admin-layout'

import { useAppDispatch, useAppSelector } from '../model/hooks'
import { AppErrorPage } from './app-error-page'

function useIsAuthenticated() {
  const token = useAppSelector((state) => state.auth.token)
  const expiresAt = useAppSelector((state) => state.auth.expiresAt)
  return Boolean(token) && !isAuthExpired(expiresAt)
}

function ProtectedRoute() {
  const dispatch = useAppDispatch()
  const token = useAppSelector((state) => state.auth.token)
  const expiresAt = useAppSelector((state) => state.auth.expiresAt)
  const isAuthenticated = useIsAuthenticated()

  if (token && isAuthExpired(expiresAt)) {
    dispatch(logout())
    return <Navigate to="/login" replace />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

function LoginRoute() {
  const isAuthenticated = useIsAuthenticated()

  if (isAuthenticated) {
    return <Navigate to="/buildings" replace />
  }

  return <LoginPage />
}

export const appRouter = createBrowserRouter([
  {
    path: '/login',
    element: <LoginRoute />,
    errorElement: <AppErrorPage />,
  },
  {
    element: <ProtectedRoute />,
    errorElement: <AppErrorPage />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/buildings" replace /> },
          { path: 'buildings', element: <BuildingsPage /> },
          { path: 'buildings/:buildingId', element: <BuildingDetailPage /> },
          {
            path: 'buildings/:buildingId/floors/:floorId',
            element: <FloorPage />,
          },
          {
            path: 'buildings/:buildingId/floors/:floorId/gps',
            element: <FloorGpsPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/buildings" replace />,
  },
])
