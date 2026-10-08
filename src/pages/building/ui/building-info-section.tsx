import type { Building } from '@/entities/building'
import { BuildingIcon } from '@/entities/icon'
import {
  formatCoordinates,
  formatCount,
  formatDateTime,
  formatOptional,
} from '@/shared/lib'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DetailField,
  DetailGrid,
} from '@/shared/ui'

import type { OrderedFloor } from '../model/types'

interface BuildingInfoSectionProps {
  building: Building
  floors: OrderedFloor[]
}

export function BuildingInfoSection({ building, floors }: BuildingInfoSectionProps) {
  const floorsWithGps = floors.filter((floor) => floor.gps != null)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Building details</CardTitle>
          <CardDescription>All fields from the building model.</CardDescription>
        </CardHeader>
        <CardContent>
          <DetailGrid>
            <DetailField label="ID" value={building.id} mono />
            <DetailField label="Display name" value={building.displayableName} />
            <DetailField label="URL" value={formatOptional(building.url)} />
            <DetailField
              label="Coordinates"
              value={formatCoordinates(building.latitude, building.longitude)}
              mono
            />
            <DetailField label="Latitude" value={formatOptional(building.latitude)} mono />
            <DetailField label="Longitude" value={formatOptional(building.longitude)} mono />
            <DetailField
              label="Icon"
              value={
                building.icon ? (
                  <div className="space-y-2">
                    <BuildingIcon
                      iconName={building.icon}
                      alt={`${building.displayableName} icon`}
                      className="size-16"
                      showFallbackIcon={false}
                    />
                    <span className="font-mono text-xs text-muted-foreground">
                      {building.icon}
                    </span>
                  </div>
                ) : (
                  '—'
                )
              }
            />
            <DetailField label="Floors linked" value={formatCount(building.floors)} />
            <DetailField
              label="Color schemas linked"
              value={formatCount(building.colorSchemes)}
            />
            <DetailField label="Created" value={formatDateTime(building.createdAt)} />
            <DetailField label="Updated" value={formatDateTime(building.updatedAt)} />
            <DetailField label="Author" value={formatOptional(building.author)} mono />
            <DetailField
              label="Last updated by"
              value={formatOptional(building.lastUpdatedBy)}
              mono
            />
          </DetailGrid>
        </CardContent>
      </Card>

      {floorsWithGps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GPS (from floors)</CardTitle>
            <CardDescription>
              Building GPS is derived from linked floor GPS data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DetailGrid>
              {floorsWithGps.map((floor) => (
                <DetailField
                  key={floor.id}
                  label={floor.displayableName}
                  value={
                    floor.gps
                      ? `Altitude ${formatOptional(floor.gps.altitude)} m`
                      : '—'
                  }
                  mono
                />
              ))}
            </DetailGrid>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
