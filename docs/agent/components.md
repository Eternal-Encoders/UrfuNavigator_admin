# Components

## Shared UI (`src/shared/ui`)

shadcn radix-vega primitives, installed with `pnpm exec shadcn add` (`components.json` writes them here): `Button`, `Input`, `Card`, `Badge`, `Table`, `Separator`.

Composed on top of those primitives, not edited inside them: `InputGroup`, `DataTable`, `DetailField`, `DetailGrid`, `Logo`.

## Entities

- `BuildingIcon` (`entities/icon`) loads `GET /admin_api/icons/{filename}` and renders the presigned SVG URL.

## Widgets

- `AdminLayout` — sidebar, page title, sign out.
- `FloorMap` — `@eternal-encoders/konva-floor-plan` editor. Props are floor size, rooms, services, graph points, and color schemes. Click selects a room, service, or graph point. Drag and arrow keys update the local draft (`onGeometryChange`). Empty floor clears the selection. Graph links are drawn when `showGraph` is set; the package does not edit links.

Saving a draft back through `PUT /admin_api/rooms/{id}`, `services`, and `graph-points` is not wired yet. Names, types, and colors stay on the loaded documents.
