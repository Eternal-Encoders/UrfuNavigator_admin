# Pages

| Route | Slice | What it shows |
| --- | --- | --- |
| `/login` | `pages/login` | Public sign-in. Success stores the JWT and opens `/buildings`. |
| `/buildings` | `pages/buildings` | Building table from `GET /admin_api/buildings`. Add building opens a dialog for name, URL, latitude, and longitude, posts `POST /admin_api/buildings`, then opens the new building. Delete confirms, then calls `DELETE /admin_api/buildings/{id}` and refreshes the list. |
| `/buildings/:buildingId` | `pages/building` | Building fields, linked color schemas, linked floors. Edit building changes name, URL, latitude, and longitude. Delete building confirms cascade delete, then returns to the buildings list. Add and edit schemas in a dialog. Delete confirms, then unlinks and deletes the schema. Add floor posts a linked floor with name, elevation, and a default `1000×1000` canvas, then reorders `building.floors` by elevation when needed. Floor rows edit name, elevation, and GPS altitude when the floor has GPS, open the floor editor, open the floor GPS page, or delete after confirmation. A new elevation reorders `building.floors` from lowest to highest. A new altitude also updates `building.gps.centreAltitude` for that floor. |
| `/buildings/:buildingId/floors/:floorId` | `pages/floor` | Floor editor canvas. The left overlay lists rooms, services, and graph points, can hide them for display only, and can add a new room, service, or graph point into the local draft (a new graph point links to the currently selected graph point when one is selected). It also edits floor width and height. The same overlay can load a local background image as a drawing guide, then move it, resize it, rotate it, and tune opacity. That helper is session-only and never sent to the API. The canvas draws floor size as a frame from the origin, with handles on the right edge, bottom edge, and bottom-right corner. Ctrl-click two graph points to toggle a bidirectional link; Shift-click to align the shortest linked path. The right panel edits the selected object's fields and children, including a door's wall, lists graph links with remove, can link a stair to a stair on another floor, and can delete it from the local draft (Delete / Backspace also deletes a selected graph point). Save creates new draft objects with `POST /admin_api/floors/{id}/rooms|services|graph-points`, writes a changed floor size with `PUT /admin_api/floors/{id}`, writes changed rooms, services, and graph points with `PUT` (including reciprocal remote stair partners), and unlinks objects removed from the draft with `DELETE /admin_api/floors/{floorId}/rooms|services|graph-points/{id}`. Hidden objects stay in the draft and are not a separate saved state. A GPS button opens the floor GPS page. |
| `/buildings/:buildingId/floors/:floorId/gps` | `pages/floor-gps` | Separate from the floor geometry editor. View-only floor plan with Collect and Model tabs. Collect watches browser geolocation, stores `{x,y,latitude,longitude,altitude}` on map click (session-only), supports undo/remove/clear, and downloads JSON for offline training. Model edits saved `FloorGps` (altitude, linear `a`/`b1`/`b2` for x and y, StabilForces) on a form and as arrows on the map; live GPS is projected through linear + IDW residual correction onto `gpsMarker`. Save puts the floor with `gps` and syncs `building.gps.centreAltitude` for that floor. Clear removes floor `gps` and the matching building GPS entry. |

Unsigned visitors are sent to `/login`. A signed-in visit to `/login` goes to `/buildings`.

## Connections

- Building row → `/buildings/:buildingId`
- Floor row → `/buildings/:buildingId/floors/:floorId`
- Floor GPS action / floor overlay “GPS” → `/buildings/:buildingId/floors/:floorId/gps`
- Floor GPS “Floor editor” → `/buildings/:buildingId/floors/:floorId`
- Floor overlay “Back to building” → `/buildings/:buildingId`
- Header “Sign out” clears the token and cached admin queries
