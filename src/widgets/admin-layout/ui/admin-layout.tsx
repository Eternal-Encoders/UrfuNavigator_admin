import { Building2, LogOut, type LucideIcon } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { NavLink, Outlet, useLocation, useParams } from 'react-router'

import { useGetBuildingQuery } from '@/entities/building'
import { useGetFloorQuery } from '@/entities/floor'
import { logout } from '@/features/auth'
import { Button, Logo } from '@/shared/ui'
import { cn } from '@/shared/lib'

type NavItem = {
  id: string
  label: string
  icon: LucideIcon
  to: string
}

const navItems: NavItem[] = [
  { id: 'buildings', label: 'Buildings', icon: Building2, to: '/buildings' },
]

export function AdminLayout() {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const { buildingId, floorId } = useParams()
  const { data: activeBuilding } = useGetBuildingQuery(buildingId ?? '', {
    skip: !buildingId,
  })
  const { data: activeFloor } = useGetFloorQuery(floorId ?? '', {
    skip: !floorId,
  })

  const activeNav = navItems.find((item) => {
    if (item.to === '/buildings') {
      return pathname === '/buildings' || pathname.startsWith('/buildings/')
    }

    return pathname === item.to
  })

  const isFloorGps = Boolean(floorId && pathname.endsWith('/gps'))
  const pageTitle = floorId
    ? `${activeFloor?.displayableName ?? 'Floor'}${isFloorGps ? ' · GPS' : ''}`
    : buildingId
      ? activeBuilding?.displayableName ?? 'Building'
      : activeNav?.label ?? 'Dashboard'

  return (
    <div className="flex min-h-svh bg-background">
      <aside className="flex w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5">
          <Logo size="sm" />
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.id}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-muted hover:bg-accent hover:text-sidebar-foreground',
                  )
                }
              >
                <Icon className="size-4" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <p className="text-xs text-sidebar-muted">Admin · v0.1.0</p>
        </div>
      </aside>

      <div className="flex min-h-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-8">
          <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>
          <Button variant="outline" size="sm" onClick={() => dispatch(logout())}>
            <LogOut className="size-4" />
            Sign out
          </Button>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-auto p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
