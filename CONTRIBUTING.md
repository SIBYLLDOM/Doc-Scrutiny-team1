# Team rules

These keep the module easy to move into the live portal. Please follow them on every change.

## Git

1. Both of you work in **this one repo**.
2. Never push to `main`. Make a branch per task: `feature/<page>-<what>` (e.g. `feature/validator-expiry-check`).
3. Open a Pull Request into `main` and ask one teammate to review. The mentor merges.
4. Pull `main` every morning (`git pull origin main`) before you start, to avoid conflicts.
5. Small PRs (one page or one feature) are much easier to review than big ones.

Suggested split (agree between you):
- Person A: 01 Checklist Builder, 02 Document Validator, 03 Eligibility Checker, 04 Red-Flag Detection
- Person B: 05 Version Control, 06 Sign-off Workflow, 07 Error Reports, 08 Template Library
- Backend: whoever builds a page also adds its endpoint (routes + controller + `docs/API.md`).
- Shared files (`types.ts`, `api.ts`, `mock/seed.json`) are edited by both - keep those changes small and pull `main` often.

## Where code goes

- **Only** inside `frontend/src/modules/doc-scrutiny/` and `backend/` (routes, controllers, utils, db).
- Do **not** edit `components/ui/`, `context/`, `services/api.ts`, `index.css` - they are copies of the portal's,
  and the portal's own versions will be used. Need a new shared component? Put it in `modules/doc-scrutiny/components/`.
- `shell/AppShell.tsx` is only for viewing - nothing you put there reaches the portal.

## Frontend rules

- Pages call functions in `api.ts`; **never** use axios or fetch in a page.
- Every new endpoint: add it to `api.ts` (with a mock answer), `backend/routes`, and `docs/API.md` - same PR.
- Types live in `types.ts`. Don't use `any`.
- Links inside the module are **relative** (`to="validator"`, not `to="/tenders/workdesk/doc-scrutiny/validator"`).
- Get the selected tender with `useTender()` - don't add another tender picker.
- Style only with Tailwind classes and the theme colours (`primary-*`, `success-*`, `warning-*`, `danger-*`, `gray-*`)
  and the helpers `card`, `input`, `label`, `badge`, `th`, `td`. No new CSS files, no inline colour codes.
- Use the UI kit first: `Button`, `Card`, `Table`, `Modal`, `Badge`, `StatCard`, `EmptyState`, `FileUploadField`,
  `Pagination`, `Select`, `SearchableSelect`, `Skeleton`. Toasts: `useToast().show('Saved', 'success')`.
- Before every PR: `cd frontend && npm run typecheck` must show no errors.

## Backend rules

- CommonJS (`require`), Express handlers in `controllers/`, routes in `routes/docScrutinyRoutes.js`.
- Controllers use **only** `utils/store.js` for data, so only that file changes when we switch to MySQL.
- Answer errors as `res.status(4xx/500).json({ message: '...' })`.
- New table? Add it to `db/schema.sql` with the `doc_scrutiny_` prefix.

## Data

- Only made-up data. Never put real company, buyer, staff names, phone numbers, GST/PAN or real tender
  documents in this repo - it is shared.
- No passwords, API keys or `.env` files in git.
