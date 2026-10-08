# API usage

Contract: `docs/api/specification.md`. Floor canvas: `docs/api/floor-plan.md`.

## Auth (public)

`POST /api/login` → `{ token, expiresAt, login, role }`. Roles that may sign in are `writer` and `admine`. The client stores `token` and sends `Authorization: Bearer <token>` on admin calls. `401` logs the user out.

## Admin reads in use

| Client | Method and path |
| --- | --- |
| Buildings list / detail | `GET /admin_api/buildings`, `GET /admin_api/buildings/{id}` |
| Floors | `GET /admin_api/floors/{id}` |
| Rooms, services, graph, schemas | `GET /admin_api/rooms/{id}`, `services/{id}`, `graph-points/{id}`, `color-schemes/{id}` |
| Building icon | `GET /admin_api/icons/{filename}` |
| Users (defined, no screen yet) | `GET /admin_api/users`, `GET /admin_api/users/{id}` |

Public campus routes (`GET /api/buildings`, `GET /api/floor`) are not used. Those return expanded DTOs. This app reads storage documents and joins child ids itself.

Room `type` is one graph-point type or null, matching the storage document and `IRoom.type` in the floor-plan package.
