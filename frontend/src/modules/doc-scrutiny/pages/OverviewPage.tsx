import { Link } from 'react-router-dom';
import { PAGES } from '../meta';
import { USE_MOCK } from '../api';

// Module home - the same 8 cards as the Sprint 2 plan.
export default function OverviewPage() {
  return (
    <div className="space-y-5">
      <div className="card p-6">
        <span className="badge bg-primary-50 text-primary-700">NATIVE BUILD</span>
        <h1 className="mt-2 text-2xl font-bold text-gray-900">Doc Scrutiny</h1>
        <p className="text-gray-500">Catches a disqualifying document error before GeM does.</p>
        <p className="mt-3 text-xs text-gray-400">
          Data source: {USE_MOCK ? 'made-up demo data (VITE_USE_MOCK=true)' : 'backend /api/doc-scrutiny'}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {PAGES.map((p) => (
          <Link key={p.path} to={p.path} className="card p-5 border-l-4 border-l-primary-600 hover:shadow-md transition-shadow flex gap-4">
            <p.icon className="text-primary-600 shrink-0" size={22} />
            <div>
              <p className="font-semibold text-gray-900"><span className="text-primary-600 text-sm mr-2">{p.no}</span>{p.title}</p>
              <p className="text-sm text-gray-500">{p.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
