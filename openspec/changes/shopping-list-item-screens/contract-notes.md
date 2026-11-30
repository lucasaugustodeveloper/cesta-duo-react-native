# Contract inspection

- `src/app/list/[id].tsx` delegates to `src/features/lists/list-detail-screen.tsx`, which currently fetches `['list', id]` and renders a minimal read-only view. Home fetches `['lists']`.
- The API already exposes `POST /lists/:id/items`, `PATCH /lists/:id/items/:itemId`, `DELETE /lists/:id/items/:itemId`, and `POST /lists/:id/finalize`; no server endpoint is needed.
- The mobile `ListDetail` parser currently drops item category, notes, list ID, and timestamps. The server provides these fields. Extend the client parser before grouping and editing.
- `src/api/lists.ts` currently exposes only list, get, and create. Add the existing item and finalize operations there.
- Category IDs and ordering exist in `../cesta-duo/src/domain/categories.ts` but not in the mobile project. Introduce one mobile category definition shared by the list and form.
- The mobile app has no persisted snapshot or item mutation outbox yet. The offline behavior in `docs/PRD.md` therefore needs explicit client persistence work under task 3.2.
