import { Navigate, Outlet, Route, Routes } from 'react-router'

import { BuildingDetailPage } from '@/pages/building'
import { BuildingsPage } from '@/pages/buildings'
import { FloorPage } from '@/pages/floor'
import { FloorGpsPage } from '@/pages/floor-gps'
import { LoginPage } from '@/pages/login'
import { AdminLayout } from '@/widgets/admin-layout'

import { useAppSelector } from '../model/hooks'

function ProtectedRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.token !== null)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

function LoginRoute() {
  const isAuthenticated = useAppSelector((state) => state.auth.token !== null)

  if (isAuthenticated) {
    return <Navigate to="/buildings" replace />
  }

  return <LoginPage />
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/buildings" replace />} />
          <Route path="buildings" element={<BuildingsPage />} />
          <Route path="buildings/:buildingId" element={<BuildingDetailPage />} />
          <Route
            path="buildings/:buildingId/floors/:floorId"
            element={<FloorPage />}
          />
          <Route
            path="buildings/:buildingId/floors/:floorId/gps"
            element={<FloorGpsPage />}
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/buildings" replace />} />
    </Routes>
  )
}
