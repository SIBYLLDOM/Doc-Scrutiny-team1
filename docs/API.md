# Doc Scrutiny API

Base path: `/api/doc-scrutiny`. All answers are JSON in the shapes of `frontend/src/modules/doc-scrutiny/types.ts`.
Errors: `{ "message": "..." }` with status 400 / 404 / 500.
`:tenderId` is the bid number with `/` replaced by `_` (e.g. `GEM_2027_B_1000001`).

| Method | Path | Body | Returns |
|---|---|---|---|
| GET | `/tenders` | - | `Tender[]` |
| GET | `/tenders/:tenderId/checklist` | - | `ChecklistItem[]` |
| POST | `/tenders/:tenderId/checklist` | `{ title, mandatory }` | `ChecklistItem` |
| POST | `/tenders/:tenderId/checklist/generate` | - | `ChecklistItem[]` (re-built from ATC) |
| PUT | `/checklist/:id` | `{ status?, documentId?, mandatory?, title? }` | `ChecklistItem` |
| GET | `/tenders/:tenderId/documents` | - | `ScrutinyDocument[]` |
| POST | `/tenders/:tenderId/documents` | multipart: `file`, `docType` | `ScrutinyDocument` |
| POST | `/documents/:id/validate` | - | `ScrutinyDocument` (with `checks`) |
| GET | `/documents/:id/versions` | - | `DocumentVersion[]` (newest first) |
| GET | `/tenders/:tenderId/eligibility` | - | `EligibilityCriterion[]` |
| GET | `/tenders/:tenderId/red-flags` | - | `RedFlag[]` |
| PUT | `/red-flags/:id` | `{ resolved }` | `RedFlag` |
| GET | `/tenders/:tenderId/sign-off` | - | `SignOffStep[]` (in order) |
| POST | `/sign-off/:id/decide` | `{ state: "approved" \| "rejected", remark }` | `SignOffStep` |
| GET | `/error-reports` | - | `ErrorReport[]` |
| GET | `/templates` | - | `DocTemplate[]` |

Add every new endpoint here in the same PR that adds it.
