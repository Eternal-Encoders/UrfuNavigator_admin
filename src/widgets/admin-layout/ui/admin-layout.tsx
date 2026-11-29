import { ChevronRight, LogOut } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { Link, Outlet, useLocation, useParams } from 'react-router'

import { useGetBuildingQuery } from '@/entities/building'
import { useGetFloorQuery } from '@/entities/floor'
import { logout } from '@/features/auth'
import { cn } from '@/shared/lib'
import { Button, Logo } from '@/shared/ui'

type Crumb = {
  label: string
  to?: string
}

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

  const isFloorRoute = Boolean(floorId)
  const isFloorGps = Boolean(floorId && pathname.endsWith('/gps'))

  const crumbs: Crumb[] = [{ label: 'Buildings', to: '/buildings' }]
  if (buildingId) {
    crumbs.push({
      label: activeBuilding?.displayableName ?? 'Building',
      to: `/buildings/${buildingId}`,
    })
  }
  if (floorId) {
    crumbs.push({
      label: activeFloor?.displayableName ?? 'Floor',
      to: `/buildings/${buildingId}/floors/${floorId}`,
    })
  }
  if (isFloorGps) {
    crumbs.push({ label: 'GPS' })
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header
        className={cn(
          'sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6',
          isFloorRoute && 'bg-card/95 backdrop-blur-sm',
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Link to="/buildings" className="shrink-0" aria-label="Buildings home">
            <Logo size="sm" showText={false} className="sm:hidden" />
            <Logo size="sm" className="hidden sm:flex" />
          </Link>
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1 overflow-hidden text-sm"
          >
            {crumbs.map((crumb, index) => {
              const isLast = index === crumbs.length - 1
              return (
                <span key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-1">
                  {index > 0 && (
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  {crumb.to && !isLast ? (
                    <Link
                      to={crumb.to}
                      className="truncate text-muted-foreground hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        'truncate',
                        isLast ? 'font-medium text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </span>
              )
            })}
          </nav>
        </div>
        <Button variant="outline" size="sm" onClick={() => dispatch(logout())}>
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </header>
      <main
        className={cn(
          'flex min-h-0 flex-1 flex-col',
          isFloorRoute ? 'overflow-hidden p-0' : 'overflow-auto p-4 sm:p-6 md:p-8',
        )}
      >
        <Outlet />
      </main>
    </div>
  )
}
