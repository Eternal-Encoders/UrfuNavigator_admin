# Architecture

Admin dashboard for UrfuNavigator. Feature-Sliced Design layers live under `src/`:

| Layer | Role |
| --- | --- |
| `app` | Store, auth listener, router, global CSS |
| `pages` | Login, building list, building detail, floor editor |
| `widgets` | Admin shell, floor canvas |
| `features` | Session (`POST /api/login`, token + `expiresAt` storage) and `delete-building` |
| `entities` | Admin documents and RTK Query endpoints |
| `shared` | shadcn UI, formatting, RTK base query, floor-plan types |

Imports go downward only. Each slice is imported through its `index.ts`.

Floor drawing uses `@eternal-encoders/konva-floor-plan` (`FloorPlan` with `editor` and `showGraph`). The package does not call the API. The floor page loads storage documents, and the widget keeps a local geometry draft.

## API

- Data: `GET/PUT` under `{API_BASE}/admin_api` with `Authorization: Bearer <jwt>`.
- Sign-in: `POST {API_BASE}/api/login` with `{ login, password }`. The password is plain text; the API hashes it.
- Default base is `http://127.0.0.1:5000`. Override with `API_BASE` and `DEFAULT_API_PATH`.

Admin floor storage returns id arrays. The floor page loads rooms, services, graph points, and color schemas with `GET /admin_api/{resource}/{id}`.

## Docker image

The image is a static Vite build served by nginx. Vite inlines `import.meta.env` at build time, so container env is applied at start by `docker/env.sh`, which writes `/usr/share/nginx/html/config.js`. The app reads `window.__APP_CONFIG__` first, then `import.meta.env` (local `pnpm dev` and `.env`), then the defaults above. `config.js` is not cached. Hashed bundles stay immutable.

Optional container variables: `API_BASE`, `DEFAULT_API_PATH`, `ARGON2_ITERATIONS`, `ARGON2_MEMORY_KIB`, `ARGON2_PARALLELISM`, `ARGON2_HASH_LENGTH`, `ARGON2_SALT_LENGTH`. An empty or omitted value keeps the default.

Local build needs a GitHub token that can read `@eternal-encoders` packages (`NODE_AUTH_TOKEN`). Publish on a `v*` tag passes that token as the repository secret `PACKAGER` in `.github/workflows/publish.yml`. For the private package `@eternal-encoders/konva-floor-plan`, the token needs `read:packages` and, on a classic personal access token, `repo`. `docker/install-deps.sh` writes the token into `.npmrc` only for `pnpm install`, then restores the placeholder file.

```powershell
$env:PACKAGER = $env:NODE_AUTH_TOKEN
docker build --secret id=NODE_AUTH_TOKEN,env=PACKAGER .
docker run --rm -p 8080:80 -e API_BASE=http://127.0.0.1:5000 <image>
```
