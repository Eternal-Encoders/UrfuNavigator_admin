# Architecture

Admin dashboard for UrfuNavigator. Feature-Sliced Design layers live under `src/`:

| Layer | Role |
| --- | --- |
| `app` | Store, auth listener, router, global CSS |
| `pages` | Login, building list, building detail, floor editor |
| `widgets` | Admin shell, floor canvas |
| `features` | Session: `POST /api/login`, token storage |
| `entities` | Admin documents and RTK Query endpoints |
| `shared` | shadcn UI, formatting, RTK base query, floor-plan types |

Imports go downward only. Each slice is imported through its `index.ts`.

Floor drawing uses `@eternal-encoders/konva-floor-plan` (`FloorPlan` with `editor` and `showGraph`). The package does not call the API. The floor page loads storage documents, and the widget keeps a local geometry draft.

## API

- Data: `GET/PUT` under `{API_BASE}/admin_api` with `Authorization: Bearer <jwt>`.
- Sign-in: `POST {API_BASE}/api/login` with `{ login, password }`. The password is plain text; the API hashes it.
- Default base is `http://127.0.0.1:5000`. Override with `API_BASE` and `DEFAULT_API_PATH`.

Admin floor storage returns id arrays. The floor page loads rooms, services, graph points, and color schemas with `GET /admin_api/{resource}/{id}`.
