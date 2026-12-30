import type { ReactNode } from 'react';
import { CalendarClock, Building2 } from 'lucide-react';
import { useTender } from './TenderContext';
import { PAGES } from '../meta';

// Header used by every Doc Scrutiny page: number badge + title + blurb, and the tender picker.
export function PageHeader({ path, actions, showTender = true }: { path: string; actions?: ReactNode; showTender?: boolean }) {
  const page = PAGES.find((p) => p.path === path)!;
  const { tenders, tender, setTenderId } = useTender();
  return (
    <div className="card p-5 space-y-4">
      <div className="flex flex-wrap items-start gap-4">
        <div className="h-12 w-12 rounded-xl bg-primary-950 text-white flex items-center justify-center text-lg font-bold">{page.no}</div>
        <div className="flex-1 min-w-[220px]">
          <h1 className="text-xl font-bold text-gray-900">{page.title}</h1>
          <p className="text-sm text-gray-500">{page.blurb}</p>
        </div>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>
      {showTender && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
          <select className="input max-w-md" value={tender?.id ?? ''} onChange={(e) => setTenderId(e.target.value)}>
            {tenders.map((t) => <option key={t.id} value={t.id}>{t.bidNumber} - {t.title}</option>)}
          </select>
          {tender && (
            <>
              <span className="text-xs text-gray-500 inline-flex items-center gap-1"><Building2 size={13} /> {tender.buyer}</span>
              <span className="text-xs text-gray-500 inline-flex items-center gap-1">
                <CalendarClock size={13} /> Ends {new Date(tender.endDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Yellow box listing what is still to be built on a page - delete it when the page is done. */
export function TodoNote({ items }: { items: string[] }) {
  return (
    <div className="rounded-xl border border-dashed border-warning-500/60 bg-warning-50 p-4 text-sm text-warning-700">
      <p className="font-semibold mb-1">To build on this page</p>
      <ul className="list-disc pl-5 space-y-0.5">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
