import { NavLink, Outlet, Route, Routes } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { PAGES } from './meta';
import { TenderProvider } from './components/TenderContext';
import OverviewPage from './pages/OverviewPage';
import TenderChecklistPage from './pages/TenderChecklistPage';
import ChecklistBuilderPage from './pages/ChecklistBuilderPage';
import DocumentValidatorPage from './pages/DocumentValidatorPage';
import EligibilityCheckerPage from './pages/EligibilityCheckerPage';
import RedFlagsPage from './pages/RedFlagsPage';
import VersionControlPage from './pages/VersionControlPage';
import SignOffPage from './pages/SignOffPage';
import ErrorReportsPage from './pages/ErrorReportsPage';
import TemplateLibraryPage from './pages/TemplateLibraryPage';

// ENTRY POINT OF THE MODULE.
// Everything below uses relative paths.

function ModuleLayout() {
  const tab = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
      isActive
        ? 'bg-primary-950 text-white'
        : 'text-gray-600 hover:bg-gray-100'
    }`;

  return (
    <TenderProvider>
      <div className="space-y-5">
        <nav className="card p-2 flex gap-1 overflow-x-auto">
          <NavLink to="/tenders/workdesk/doc-scrutiny" end className={tab}>
            <LayoutGrid size={15} /> Overview
          </NavLink>

          {PAGES.map((p) => (
            <NavLink
              key={p.path}
              to={`/tenders/workdesk/doc-scrutiny/${p.path}`}
              className={tab}
            >
              <p.icon size={15} /> {p.title}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </div>
    </TenderProvider>
  );
}

export function DocScrutinyRoutes() {
  return (
    <Routes>
      <Route element={<ModuleLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="tender-checklist" element={<TenderChecklistPage />} />
        <Route path="checklist" element={<ChecklistBuilderPage />} />
        <Route path="validator" element={<DocumentValidatorPage />} />
        <Route path="eligibility" element={<EligibilityCheckerPage />} />
        <Route path="red-flags" element={<RedFlagsPage />} />
        <Route path="versions" element={<VersionControlPage />} />
        <Route path="sign-off" element={<SignOffPage />} />
        <Route path="error-reports" element={<ErrorReportsPage />} />
        <Route path="templates" element={<TemplateLibraryPage />} />
      </Route>
    </Routes>
  );
}