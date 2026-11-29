# Components

## Shared UI (`src/shared/ui`)

shadcn radix-vega primitives, installed with `pnpm exec shadcn add` (`components.json` writes them here): `Button`, `Input`, `Label`, `Card`, `Badge`, `Table`, `Separator`, `Dialog`, `AlertDialog`, `Tabs`.

Composed on top of those primitives, not edited inside them: `InputGroup`, `DataTable`, `DetailField`, `DetailGrid`, `Logo`, `MapBottomSheet` (swipeable phone chrome for map overlays).

All primitives use `cn` from `@/shared/lib` (`clsx` + `tailwind-merge`). Shared helper `getApiErrorMessage` formats RTK Query / fetch errors for login and mutations.

## Features

- `delete-building` — shared `DeleteBuildingDialog` + `useBuildingDelete` used by the buildings list and building detail.

## Entities

- `BuildingIcon` (`entities/icon`) loads `GET /admin_api/icons/{filename}` and renders the presigned SVG URL.

## Pages

- Buildings list composes `BuildingCreateDialog` for name, URL, latitude, and longitude. Create posts a new building with empty floors and schemas, then navigates to the detail page. Delete uses `features/delete-building`.
- Building detail lists floors first (`FloorListCards` on phone, `DataTable` from `md`), then schemas (`SchemaListCards` / table), then a collapsible `BuildingInfoSection`. It composes `ColorSchemaDialog` and `DeleteColorSchemaDialog`. Add and edit share one form: name, accent, white and dark theme colors, and an optional per-room-type section. Save posts a new schema onto the building or puts the full schema document. Delete asks for confirmation, then unlinks and deletes it. Building delete uses the shared feature and returns to the buildings list. `DeleteFloorDialog` confirms unlinking and deleting a floor with its rooms, services, and graph points.
- `BuildingEditDialog` edits the building name, URL, latitude, and longitude, then puts the full building document.
- `FloorEditDialog` supports create and edit. Create posts a linked floor with name and elevation (default canvas `1000×1000`). Edit changes name, elevation, and GPS altitude when that floor already has GPS. Saving puts the floor. A changed or new elevation reorders the building's floor ids from lowest elevation to highest. A changed altitude also puts `centreAltitude` on the building GPS entry for that floor.
- Floor GPS page (`pages/floor-gps`) uses a map-first layout with Collect/Model in a mobile bottom sheet (desktop right panel). Collect persists calibration points in `localStorage`, requires Enable location, and exports JSON via Share/clipboard/download. Model edits altitude, linear coefficients, and StabilForces, then saves or clears floor GPS after confirmation (`ClearGpsDialog`).

## Widgets

- `AdminLayout` — compact top bar with logo, breadcrumbs (Buildings / building / floor / GPS), and sign out. Floor and GPS routes are full-bleed under the bar (no sidebar).
- `FloorMap` — `@eternal-encoders/konva-floor-plan` editor. It draws the current draft, omitting objects hidden in the editor. A dashed frame marks floor width and height from the origin. Handles on the right edge, bottom edge, and bottom-right corner resize that frame. The size cannot shrink inside rooms, services, or graph points. Click selects a room, service, or graph point. Drag and arrow keys update that draft (`onGeometryChange`). A selected rectangle shows eight resize handles, and a selected polygon shows a handle on each vertex. Releasing a handle writes the new shape into the draft. A rectangle and a polygon can be converted into each other. Polygon points can be added and removed. Door, text, and icon children can be added and removed. A door's offset and length stay on its wall, and a handle on that wall slides the door. Empty floor clears the selection. Graph links are drawn when `showGraph` is set; the package does not edit links. Link create/remove and path alignment live in the admin draft layer (Ctrl-click toggle, Shift-click align). The editor can also render a temporary local background image with drag, resize, and rotate handles. That image exists only in page state for the active floor edit and is never persisted.
- `FloorGpsMap` — view-only `FloorPlan` for the GPS page. No editor selection or geometry writes. Optional map-click layer reports floor coordinates (≈10px pan-vs-tap threshold); children draw calibration markers or StabilForce arrows; optional `gpsMarker` shows the live projected position.

`useFloorEditor` owns the draft and a baseline taken when the floor is first ready. The floor page can add rooms, services, and graph points into that draft with temporary local ids, patches names, types, colors, shapes, door children, graph fields (including `links`), and floor width and height, and can delete an object from it. Adding a graph point while another graph point is selected creates a bidirectional link. Ctrl-click between two graph points toggles a bidirectional link; Shift-click aligns every point on the shortest linked path to the axis with the smaller average step, snapping to the clicked point. Stair-typed points can link to a stair on another floor of the same building through the right panel; reciprocal remote points are kept in `pendingRemoteGraph` until Save. Delete removes the selected graph point after confirmation when focus is not in an input. Hiding an object only removes it from the canvas for this session and is not written. Save on the layer list posts new draft rows through `POST /admin_api/floors/{floorId}/rooms|services|graph-points` (then remaps local ids to the returned ids, including link ids), puts the floor document when width or height differ, sends rooms, services, and graph points that differ from the baseline with `PUT /admin_api/rooms/{id}`, `services/{id}`, and `graph-points/{id}`, puts pending remote stair link partners, then unlinks removed ids through `DELETE /admin_api/floors/{floorId}/rooms|services|graph-points/{id}`. If creates succeed and a later step fails, remapped ids are applied to draft/baseline so retry does not duplicate creates. The button stays disabled while the draft matches the baseline, there are no pending remote link writes, or a save is running. Unsaved edits block navigation via React Router `useBlocker` and `beforeunload`.
