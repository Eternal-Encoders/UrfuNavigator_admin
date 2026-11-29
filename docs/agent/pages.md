# Pages

| Route | Slice | What it shows |
| --- | --- | --- |
| `/login` | `pages/login` | Public sign-in. Success stores the JWT (and `expiresAt` when present) and opens `/buildings`. Expired tokens are cleared on load and by the protected route. |
| `/buildings` | `pages/buildings` | Building table from `GET /admin_api/buildings`. Add building opens a dialog for name, URL, latitude, and longitude, posts `POST /admin_api/buildings`, then opens the new building. Delete confirms via shared `features/delete-building`, then calls `DELETE /admin_api/buildings/{id}` and refreshes the list. |
| `/buildings/:buildingId` | `pages/building` | Floors first, then color schemas, then collapsible building details. On phones, floors and schemas use searchable card lists; from `md` up they use tables. Edit building changes name, URL, latitude, and longitude. Delete building confirms cascade delete, then returns to the buildings list. Add/edit schemas in a dialog; delete confirms then unlinks and deletes. Add floor posts a linked floor with name, elevation, and a default `1000×1000` canvas, then reorders `building.floors` by elevation when needed. Floor cards/rows open the editor or GPS page, or edit/delete after confirmation. |
| `/buildings/:buildingId/floors/:floorId` | `pages/floor` | Floor editor canvas (full-bleed under the compact top bar). Desktop keeps left layers + right inspector panels. On phones, a swipeable `MapBottomSheet` shows layers or the selected-object inspector (← Layers clears selection); collapse the sheet to use the map. Layer lists (Rooms / Services / Graph points) are collapsible with counts; selecting an object opens its group. Unsaved edits block in-app navigation and warn on refresh. Delete asks for confirmation. Partial save remaps created ids so retry does not duplicate creates. Linked-entity load failures hard-block the editor with Retry. A GPS button opens the floor GPS page. |
| `/buildings/:buildingId/floors/:floorId/gps` | `pages/floor-gps` | Map-first GPS tools. On phones, Collect/Model live in a collapsible bottom sheet; on desktop, a right docked panel. Collect requires an explicit Enable location CTA, stores `{x,y,latitude,longitude,altitude,accuracy}` (altitude may be null) on map tap when a fix exists, persists points in `localStorage` per floor, and exports via Share/clipboard/download. Model edits saved `FloorGps`, projects live GPS only when a trained model exists, and confirms before Clear GPS. Linked-entity load failures hard-block the page. |

Unsigned visitors are sent to `/login`. A signed-in visit to `/login` goes to `/buildings`. Route errors show a recovery page (reload / back to buildings).

## Connections

- Building row → `/buildings/:buildingId`
- Floor row → `/buildings/:buildingId/floors/:floorId`
- Floor GPS action / floor overlay “GPS” → `/buildings/:buildingId/floors/:floorId/gps`
- Breadcrumb Buildings / building / floor → nested routes above
- Header “Sign out” clears the token and cached admin queries
