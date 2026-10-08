# UrfuNavigator Admin

Admin panel for the [UrfuNavigator](https://github.com/) indoor navigation backend (`UrfuNavigator-api`). Used to browse and manage campus buildings, floors, rooms, services, graph points, and color schemas.

## Stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS v4, Radix UI |
| Tables | TanStack Table v8 |
| Canvas | React Konva + Konva |
| State / API | Redux Toolkit, RTK Query |
| Routing | React Router v8 |
| Build | Vite 8, pnpm |

## Getting started

### Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/)
- Running `UrfuNavigator-api` instance

### Install & run

```bash
pnpm install
pnpm dev
```

### Environment

Create a `.env` file in the project root:

```env
API_BASE=http://127.0.0.1:5000
DEFAULT_API_PATH=admin_api
```

| Variable | Description | Default |
| --- | --- | --- |
| `API_BASE` | Backend host | `http://127.0.0.1:5000` |
| `DEFAULT_API_PATH` | Protected admin API prefix | `admin_api` |

Login uses `POST {API_BASE}/api/login`. All other data calls go to `{API_BASE}/{DEFAULT_API_PATH}/…` with a JWT bearer token.

## Scripts

```bash
pnpm dev      # development server
pnpm build    # typecheck + production build
pnpm lint     # oxlint
pnpm preview  # preview production build
```

## Routes

| Path | Page | Description |
| --- | --- | --- |
| `/login` | Login | JWT authentication |
| `/buildings` | Buildings list | All buildings |
| `/buildings/:buildingId` | Building detail | Info, color schemas, floors |
| `/buildings/:buildingId/floors/:floorId` | Floor editor | Konva canvas + overlay |

Unauthenticated users are redirected to `/login`.

## Project structure

```
src/
├── api/                 # RTK Query base query (JWT, 401 logout)
├── auth/                # Login API, auth slice, types
├── components/
│   ├── data-table/      # Reusable TanStack table
│   ├── layout/          # Admin sidebar layout
│   └── ui/              # Design-system primitives
├── features/            # RTK Query endpoints (injected into apiSlice)
├── lib/
│   ├── models/          # TypeScript models aligned with Go API
│   ├── building-utils.ts
│   └── config.ts
├── pages/
│   ├── buildings/       # List + detail views
│   ├── floors/          # Floor canvas, overlay, Konva renderers
│   └── login/
├── store/               # Redux store setup
└── router.tsx
```

## API integration

Endpoints are wired through RTK Query feature modules:

| Module | Endpoints | Status |
| --- | --- | --- |
| `buildingApi` | `GET buildings`, `GET buildings/:id` | Done |
| `buildingColorSchemaApi` | `GET color-schemes/:id`, batch by IDs | Done |
| `floorApi` | `GET floors/:id`, batch by IDs | Done |
| `roomApi` | `GET rooms/:id`, batch by IDs | Done |
| `serviceApi` | `GET services/:id`, batch by IDs | Done |
| `graphPointApi` | `GET graph-points/:id`, batch by IDs | Done |
| `iconApi` | `GET icons/:icon` (presigned S3 URL) | Done |
| `userApi` | — | Placeholder |

Detail pages resolve linked entities by ID arrays on the parent record and preserve order with `orderByIds()`.

## Features

### Buildings

- Searchable table of all buildings
- Building detail: metadata, icon preview (presigned URL), GPS inferred from floors
- Linked color schemas and floors fetched by ID

### Floors

- Interactive Konva canvas (`FloorRenderer`) with rooms, services, and graph points
- Non-blocking info overlay (`FloorOverlay`) — pointer events pass through to the canvas
- Building color schemas applied to room/service shapes
- Shape renderers for point, rectangle, poly, container, text, icon (door: stub)

### Auth

- Plain-text password sent to backend; Argon2 verification runs server-side
- Token stored in Redux; attached to all `admin_api` requests
- Automatic logout on HTTP 401

## Code conventions

See `.cursor/rules/code-style.mdc`:

- Components stay under **200 lines**; complex logic goes in co-located hooks (`use-building-detail.ts`, `use-floor-page-data.ts`, …)
- **Single quotes** in TypeScript
- **2-space** indentation
- Prefer **Redux / RTK Query** over prop drilling for shared server state (page-local fetch hooks are used today; migrate to slices when data is shared across distant components)

## Known gaps / next steps

- Create / edit forms for buildings, floors, color schemas, rooms, services, graph points
- `DoorShapeObj` renderer (stub only)
- Per-room `colorSchema` selection in floor renderer (currently uses first building schema)
- Remaining swagger endpoints: users, upload/delete icons, CRUD mutations
- `userApi` shell and unused `passwordHash.ts` / `hash-wasm` if client-side hashing stays removed
- Code-split Konva bundle (main chunk > 500 kB)

## Related repos

- **UrfuNavigator-api** — Go/Fiber backend; Swagger at `docs/swagger.json`
