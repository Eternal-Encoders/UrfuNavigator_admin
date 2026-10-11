# Pages

| Route | Slice | What it shows |
| --- | --- | --- |
| `/login` | `pages/login` | Public sign-in. Success stores the JWT and opens `/buildings`. |
| `/buildings` | `pages/buildings` | Building table from `GET /admin_api/buildings`. |
| `/buildings/:buildingId` | `pages/building` | Building fields, linked color schemas, linked floors. |
| `/buildings/:buildingId/floors/:floorId` | `pages/floor` | Floor editor canvas. The left overlay lists rooms, services, and graph points and can hide them for display only. The right panel edits the selected object's fields and children, including a door's wall, and can delete it from the local draft. Save is disabled. Nothing is written to the API. |

Unsigned visitors are sent to `/login`. A signed-in visit to `/login` goes to `/buildings`.

## Connections

- Building row → `/buildings/:buildingId`
- Floor row → `/buildings/:buildingId/floors/:floorId`
- Floor overlay “Back to building” → `/buildings/:buildingId`
- Header “Sign out” clears the token and cached admin queries
