import { useEffect, useState } from 'react';
import { Badge, EmptyState } from '../../../components/ui';
import { History } from 'lucide-react';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { getVersions, listDocuments } from '../api';
import type { DocumentVersion, ScrutinyDocument } from '../types';
import { fmtDate } from '../format';

export default function VersionControlPage() {
  const { tender } = useTender();
  const [docs, setDocs] = useState<ScrutinyDocument[]>([]);
  const [docId, setDocId] = useState('');
  const [versions, setVersions] = useState<DocumentVersion[]>([]);

  useEffect(() => {
    if (!tender) return;
    listDocuments(tender.id).then((d) => { setDocs(d); setDocId(d[0]?.id ?? ''); });
  }, [tender]);
  useEffect(() => { if (docId) getVersions(docId).then(setVersions); else setVersions([]); }, [docId]);

  return (
    <div className="space-y-5">
      <PageHeader path="versions" />
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="card p-2 space-y-1 h-fit">
          {docs.map((d) => (
            <button key={d.id} onClick={() => setDocId(d.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm ${d.id === docId ? 'bg-primary-50 text-primary-700 font-semibold' : 'hover:bg-gray-50 text-gray-700'}`}>
              {d.docType}<span className="block text-xs text-gray-400 truncate">{d.name}</span>
            </button>
          ))}
        </div>
        <div className="card p-5">
          {versions.length === 0 ? (
            <EmptyState icon={History} title="Only one version" description="Earlier versions of this document will be listed here." />
          ) : (
            <ol className="relative border-l border-gray-200 ml-2 space-y-5">
              {versions.map((v) => (
                <li key={v.id} className="ml-5">
                  <span className={`absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full ${v.isCurrent ? 'bg-success-500' : 'bg-gray-300'}`} />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">v{v.version}</span>
                    {v.isCurrent && <Badge status="In use" variant="success" />}
                  </div>
                  <p className="text-sm text-gray-700">{v.fileName}</p>
                  <p className="text-xs text-gray-500">{v.uploadedBy} · {fmtDate(v.uploadedAt)} · {v.note}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      <TodoNote items={[
        'Uploading a file with the same document type creates a new version instead of a new document.',
        "Only the version marked 'In use' goes into the merged bid; allow 'Make current' on an older one.",
        'Compare two versions side by side.',
      ]} />
    </div>
  );
}
