
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { Badge, Button, EmptyState } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { getRedFlags, resolveRedFlag } from '../api';
import type { RedFlag, Severity } from '../types';

const SEV: Record<Severity, { variant: 'danger' | 'warning' | 'gray'; border: string }> = {
  high: { variant: 'danger', border: 'border-l-danger-600' },
  medium: { variant: 'warning', border: 'border-l-warning-500' },
  low: { variant: 'gray', border: 'border-l-gray-300' },
};

export default function RedFlagsPage() {
  const { tender } = useTender();
  const navigate = useNavigate();

  const [flags, setFlags] = useState<RedFlag[]>([]);
  const [showResolved, setShowResolved] = useState(false);

  useEffect(() => {
    if (tender) getRedFlags(tender.id).then(setFlags);
  }, [tender]);

  const toggle = async (f: RedFlag) => {
    const saved = await resolveRedFlag(f.id, !f.resolved);
    setFlags((all) => all.map((x) => (x.id === saved.id ? saved : x)));
  };

  const openDocument = (documentId: string) => {
    navigate(`../validator?documentId=${encodeURIComponent(documentId)}`);
  };

  const visible = flags.filter((f) => showResolved || !f.resolved);

  return (
    <div className="space-y-5">
      <PageHeader
        path="red-flags"
        actions={
          <label className="text-sm text-gray-600 inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
            />
            Show resolved
          </label>
        }
      />

      {visible.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No open red flags"
          description="Nothing found that would disqualify this bid."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((f) => (
            <div
              key={f.id}
              className={`card p-4 border-l-4 ${SEV[f.severity].border} flex items-start gap-3 ${f.resolved ? 'opacity-60' : ''}`}
            >
              <AlertTriangle size={18} className="text-danger-600 mt-0.5 shrink-0" />

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    status={f.severity.toUpperCase()}
                    variant={SEV[f.severity].variant}
                  />
                  <span className="text-xs uppercase tracking-wide text-gray-400">
                    {f.kind.replace('_', ' ')}
                  </span>
                </div>

                <p className="mt-1 text-sm text-gray-800">{f.message}</p>

                {f.documentId ? (
                  <button
                    type="button"
                    onClick={() => openDocument(f.documentId!)}
                    className="mt-2 inline-flex items-center gap-1.5 text-sm text-primary-700 hover:underline"
                  >
                    <FileText size={15} />
                    Open related document
                  </button>
                ) : (
                  <p className="mt-2 text-xs text-gray-500">
                    No document linked to this flag.
                  </p>
                )}
              </div>

              <Button size="sm" variant="secondary" onClick={() => toggle(f)}>
                {f.resolved ? 'Re-open' : 'Mark resolved'}
              </Button>
            </div>
          ))}
        </div>
      )}

      <TodoNote items={[
        'Backend: run after every upload - expiry dates vs bid end date, name/GSTIN/PAN mismatches vs company profile, missing mandatory items, unsigned pages.',
        'HIGH flag count badge is displayed in the module navigation.',
      ]} />
    </div>
  );
}
