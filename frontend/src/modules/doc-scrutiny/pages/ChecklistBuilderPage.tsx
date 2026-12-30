import { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { Badge, Button, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { addChecklistItem, generateChecklist, getChecklist, updateChecklistItem } from '../api';
import type { ChecklistItem, ChecklistStatus } from '../types';
import { useToast } from '../../../context/ToastContext';

const STATUS: Record<ChecklistStatus, { label: string; variant: 'gray' | 'primary' | 'success' | 'warning' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  uploaded: { label: 'Uploaded', variant: 'primary' },
  verified: { label: 'Verified', variant: 'success' },
  not_applicable: { label: 'N/A', variant: 'gray' },
};

export default function ChecklistBuilderPage() {
  const { tender } = useTender();
  const toast = useToast();
  const [rows, setRows] = useState<ChecklistItem[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (tender) getChecklist(tender.id).then(setRows); }, [tender]);

  const rebuild = async () => {
    if (!tender) return;
    setBusy(true);
    try { setRows(await generateChecklist(tender.id)); toast.show('Checklist rebuilt from the ATC', 'success'); }
    finally { setBusy(false); }
  };
  const add = async () => {
    const title = window.prompt('Checklist item');
    if (!title || !tender) return;
    const row = await addChecklistItem(tender.id, title, true);
    setRows((r) => [...r, row]);
  };
  const setStatus = async (row: ChecklistItem, status: ChecklistStatus) => {
    const saved = await updateChecklistItem(row.id, { status });
    setRows((r) => r.map((x) => (x.id === saved.id ? saved : x)));
  };

  const done = rows.filter((r) => r.status === 'verified' || r.status === 'not_applicable').length;
  const columns: ColumnDef<ChecklistItem>[] = [
    { header: 'Document required', accessor: (r) => <span className="font-medium text-gray-900">{r.title}{r.mandatory && <span className="text-danger-600"> *</span>}</span> },
    { header: 'From', accessor: (r) => <span className="text-xs text-gray-500">{r.source} · {r.clauseRef}</span> },
    { header: 'Status', accessor: (r) => <Badge status={STATUS[r.status].label} variant={STATUS[r.status].variant} /> },
    {
      header: 'Mark as', accessor: (r) => (
        <select className="input py-1 text-xs" value={r.status} onChange={(e) => setStatus(r, e.target.value as ChecklistStatus)}>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        path="checklist"
        actions={<>
          <Button variant="secondary" icon={Plus} onClick={add}>Add item</Button>
          <Button icon={RefreshCw} loading={busy} onClick={rebuild}>Rebuild from ATC</Button>
        </>}
      />
      <div className="card p-4 flex items-center gap-4">
        <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
          <div className="h-full bg-success-500" style={{ width: `${rows.length ? (done / rows.length) * 100 : 0}%` }} />
        </div>
        <span className="text-sm text-gray-600">{done} of {rows.length} ready</span>
      </div>
      <Table columns={columns} data={rows} keyExtractor={(r) => r.id} emptyMessage="No checklist yet - click Rebuild from ATC" />
      <TodoNote items={[
        'Backend: read the ATC / bid document text and turn each required document into a checklist row (POST /checklist/generate).',
        'Link a row to an uploaded document (documentId) - pick from the Document Validator list.',
        'Group rows by source (ATC / Bid document / Corrigendum) and allow drag to re-order.',
      ]} />
    </div>
  );
}
