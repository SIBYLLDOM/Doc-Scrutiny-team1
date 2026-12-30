# Doc Scrutiny - PoAIgo Workdesk module (Sprint 2 · 28 Jan - 10 Feb 2027)

> Catches a disqualifying document error before GeM does.

This repo is a **starter** for the Doc Scrutiny module. It has the PoAIgo portal's own look
(same colours, fonts, buttons, tables, pop-ups), a Workdesk frame to see it in, and the 8 pages
with made-up data - so you can build each part here and it can be dropped into the live portal later.

There is **no login** and **no real company data** here. Everything in `mock/seed.json` is invented.

## Run it

You need Node.js 20 or newer.

```bash
# 1. the pages (http://localhost:5173)
cd frontend
npm install
npm run dev
```

That's enough to start: by default the pages use the made-up data, no backend needed.

To use the backend instead:

```bash
# 2. the API (http://localhost:5050/api/doc-scrutiny)
cd backend
npm install
npm run dev

# 3. tell the pages to use it
cd ../frontend
cp .env.example .env        # then set VITE_USE_MOCK=false
npm run dev
```

## What's where

```
frontend/
  src/
    modules/doc-scrutiny/      <- YOUR WORK GOES HERE (this folder is copied into the portal)
      index.tsx                   routes of the module + the tab bar
      meta.ts                     the 8 pages: number, path, title, icon
      types.ts                    data shapes - shared with the backend
      api.ts                      the ONLY file that calls the server (mock or real)
      mock/seed.json              made-up data (also used by the backend)
      components/                 PageHeader, tender picker (TenderContext)
      pages/                      one file per page
    components/ui/              portal UI kit - Button, Card, Table, Modal, Badge, StatCard... (do not edit)
    context/ToastContext.tsx    toast messages - useToast().show('Saved', 'success') (do not edit)
    services/api.ts             axios instance (do not edit)
    shell/AppShell.tsx          fake portal sidebar, dev only (not copied to the portal)
    index.css                   portal theme (do not edit)
backend/
  routes/docScrutinyRoutes.js   every endpoint
  controllers/                  request handlers
  utils/store.js                in-memory data (becomes MySQL in the portal)
  utils/validator.js            document checks - put the real rules here
  db/schema.sql                 proposed MySQL tables
docs/
  API.md                        every endpoint, request and response
  INTEGRATION.md                how the mentor moves this into the portal
CONTRIBUTING.md                 team rules - READ THIS FIRST
```

## The 8 pages

| # | Page | File | Status |
|---|------|------|--------|
| 01 | Checklist Builder - a checklist built from the tender's own ATC | `pages/ChecklistBuilderPage.tsx` | starter |
| 02 | Document Validator - format and completeness checked automatically | `pages/DocumentValidatorPage.tsx` | starter |
| 03 | Eligibility Checker - cross-checked against the tender's own criteria | `pages/EligibilityCheckerPage.tsx` | starter |
| 04 | Red-Flag Detection - expired certificates and mismatches, caught early | `pages/RedFlagsPage.tsx` | starter |
| 05 | Version Control - the latest version, always the one that's used | `pages/VersionControlPage.tsx` | starter |
| 06 | Sign-off Workflow - a final check before anything is submitted | `pages/SignOffPage.tsx` | starter |
| 07 | Error Reports - what went wrong, and on which bid | `pages/ErrorReportsPage.tsx` | starter |
| 08 | Template Library - reusable templates for every document type | `pages/TemplateLibraryPage.tsx` | starter |

Each page already shows its data and has a yellow **"To build on this page"** box listing what's left.
Delete that box when the page is done.

## Tech stack (same as the live portal - don't add others without asking)

- **Frontend:** React 19 + TypeScript, Vite, Tailwind CSS v4, react-router-dom 7, lucide-react icons, axios.
- **Backend:** Node.js + Express 4 (CommonJS), multer for uploads. MySQL 8 in the portal.
