# Pages

| Route | Slice | What it shows |
| --- | --- | --- |
| `/login` | `pages/login` | Public sign-in. Success stores the JWT and opens `/buildings`. |
| `/buildings` | `pages/buildings` | Building table from `GET /admin_api/buildings`. |
| `/buildings/:buildingId` | `pages/building` | Building fields, linked color schemas, linked floors. |
| `/buildings/:buildingId/floors/:floorId` | `pages/floor` | Floor editor canvas plus a summary overlay. |

Unsigned visitors are sent to `/login`. A signed-in visit to `/login` goes to `/buildings`.

## Connections

- Building row → `/buildings/:buildingId`
- Floor row → `/buildings/:buildingId/floors/:floorId`
- Floor overlay “Back to building” → `/buildings/:buildingId`
- Header “Sign out” clears the token and cached admin queries
