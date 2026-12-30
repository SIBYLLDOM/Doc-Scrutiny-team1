import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './shell/AppShell';
import { DocScrutinyRoutes } from './modules/doc-scrutiny';

// Dev-only app: no login. In the live portal the module is mounted at the SAME relative path
// (tenders/workdesk/doc-scrutiny/*) inside the logged-in dashboard - see docs/INTEGRATION.md.
export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/tenders/workdesk/doc-scrutiny" replace />} />
        <Route path="/tenders/workdesk/doc-scrutiny/*" element={<DocScrutinyRoutes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
