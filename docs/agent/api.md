# API usage

Contract: `docs/api/specification.md`. Floor canvas: `docs/api/floor-plan.md`.

## Auth (public)

`POST /api/login` → `{ token, expiresAt, login, role }`. Roles that may sign in are `writer` and `admine`. The client stores `token` and sends `Authorization: Bearer <token>` on admin calls. `401` logs the user out.

## Admin reads in use

| Client | Method and path |
| --- | --- |
| Buildings list / detail | `GET /admin_api/buildings`, `GET /admin_api/buildings/{id}` |
| Building create | `POST /admin_api/buildings` with storage fields (empty floors and color schemes, empty icon). Response is `{ "id" }`. The buildings page opens the new building after create |
| Building delete | `DELETE /admin_api/buildings/{id}` removes the building and cascades to linked floors (with their rooms, services, and graph points) and color schemas. Used from the buildings list and building detail |
| Floors | `GET /admin_api/floors/{id}`, `PUT /admin_api/floors/{id}`. The floor editor puts the loaded floor when width or height change. The floor GPS page puts the full floor document when saving or clearing `gps` (`altitude`, `linear`, `forces`) |
| Building floor create | `POST /admin_api/buildings/{id}/floors` creates and links. Body includes name, elevation, default `1000×1000` size, and empty child id lists. Response is `{ "id" }`. When elevation order differs from append order, the detail page puts the building with reordered `floors` |
| Building floor delete | `DELETE /admin_api/buildings/{id}/floors/{floorId}` unlinks and deletes the floor and its rooms, services, and graph points |
| Building update | `PUT /admin_api/buildings/{id}` with the full document. The detail page uses it for name, URL, latitude, and longitude, and also when a floor elevation changes the `floors` order or a floor GPS altitude changes `gps.centreAltitude` for that `floorId`. The floor GPS page also puts `gps` when saving altitude / creating GPS (upsert `centreAltitude` for the floor) or clearing GPS (remove that `floorId` entry) |)
| Rooms, services, graph, schemas | `GET /admin_api/rooms/{id}`, `services/{id}`, `graph-points/{id}`, `color-schemes/{id}` |
| Floor child create | `POST /admin_api/floors/{id}/rooms`, `/services`, `/graph-points` creates and links. Response is `{ "id" }`. The floor editor posts new draft rows on Save |
| Color schema edit | `PUT /admin_api/color-schemes/{id}` with the full document, including `id`, `createdAt`, and `author` |
| Building color schemas | `POST /admin_api/buildings/{id}/color-schemes` creates and links. `DELETE /admin_api/buildings/{id}/color-schemes/{schemaId}` unlinks and deletes |
| Building icon | `GET /admin_api/icons/{filename}` |
| Users (defined, no screen yet) | `GET /admin_api/users`, `GET /admin_api/users/{id}` |

Public campus routes (`GET /api/buildings`, `GET /api/floor`) are not used. Those return expanded DTOs. This app reads storage documents and joins child ids itself.

Room `type` is one graph-point type or null, matching the storage document and `IRoom.type` in the floor-plan package.
