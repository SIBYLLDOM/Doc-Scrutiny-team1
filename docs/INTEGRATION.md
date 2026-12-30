# Moving Doc Scrutiny into the live portal (for the mentor)

The module was built so this is a copy + a few lines. Steps:

## Frontend (adminApp)

1. Copy `frontend/src/modules/doc-scrutiny/` to `adminApp/src/modules/doc-scrutiny/`.
   Its imports `../../components/ui`, `../../context/ToastContext` and `../../services/api` resolve to the
   portal's own files (same names, same APIs) - nothing to rewrite.
2. In `App.tsx`, inside the logged-in dashboard routes, next to the other `tenders/workdesk/*` routes:
   ```tsx
   import { DocScrutinyRoutes } from './modules/doc-scrutiny';
   <Route path="tenders/workdesk/doc-scrutiny/*" element={<DocScrutinyRoutes />} />
   ```
3. In `DashboardShell.tsx`, under Workdesk:
   `link('tenders/workdesk/doc-scrutiny', 'Doc Scrutiny', FileSearch)`
4. Set `VITE_USE_MOCK=false` for the build (or delete the mock branch in `api.ts`).
5. Tender picker: swap `TenderContext`'s `listTenders()` for the workspace's tender (the one the user opened),
   e.g. read it from the URL / workspace context. Pages only use `useTender()`, so only that file changes.
6. Type-check (`npx tsc -b`) and build.

## Backend

1. Copy `backend/routes/docScrutinyRoutes.js`, `backend/controllers/docScrutinyController.js` and
   `backend/utils/validator.js` into the portal backend (`routes/`, `controllers/`, `utils/`).
2. Mount behind login: `app.use('/api/doc-scrutiny', protect, require('./routes/docScrutinyRoutes'))`
   (or add the routes to `tenderRoutes.js` after `router.use(protect)`).
3. Replace `utils/store.js` with MySQL: create the tables in `db/schema.sql` (`CREATE TABLE IF NOT EXISTS`),
   filter every query by the actor's org (`resolveActor` -> `partnerProfileId`), and use `req.user` / the actor
   for `uploadedBy`, sign-off approver, etc.
4. Uploads: save to the portal's uploads folder / S3 instead of memory.
5. Tenders come from the portal's tender tables (GeM / open / offline) - not from seed data.

## Checks before going live

- No mock data or `seed.json` imports left in the build.
- Every query scoped to the org.
- Works for every division (no hard-coded division names).
