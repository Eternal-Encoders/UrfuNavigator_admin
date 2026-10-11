# Components

## Shared UI (`src/shared/ui`)

shadcn radix-vega primitives, installed with `pnpm exec shadcn add` (`components.json` writes them here): `Button`, `Input`, `Card`, `Badge`, `Table`, `Separator`.

Composed on top of those primitives, not edited inside them: `InputGroup`, `DataTable`, `DetailField`, `DetailGrid`, `Logo`.

## Entities

- `BuildingIcon` (`entities/icon`) loads `GET /admin_api/icons/{filename}` and renders the presigned SVG URL.

## Widgets

- `AdminLayout` — sidebar, page title, sign out.
- `FloorMap` — `@eternal-encoders/konva-floor-plan` editor. It draws the current draft, omitting objects hidden in the editor. Click selects a room, service, or graph point. Drag and arrow keys update that draft (`onGeometryChange`). A selected rectangle shows eight resize handles, and a selected polygon shows a handle on each vertex. Releasing a handle writes the new shape into the draft. A rectangle and a polygon can be converted into each other. Polygon points can be added and removed. Door, text, and icon children can be added and removed. A door's offset and length stay on its wall, and a handle on that wall slides the door. Empty floor clears the selection. Graph links are drawn when `showGraph` is set; the package does not edit links.

`useFloorEditor` owns the draft and a baseline taken when the floor is first ready. The floor page patches names, types, colors, shapes, door children, and graph fields in that state, and can delete an object from it. Hiding an object only removes it from the canvas for this session and is not written. Save on the layer list sends rooms, services, and graph points that differ from the baseline with `PUT /admin_api/rooms/{id}`, `services/{id}`, and `graph-points/{id}`, then unlinks removed ids through `DELETE /admin_api/floors/{floorId}/rooms|services|graph-points/{id}`. The button stays disabled while the draft matches the baseline or a save is running.
