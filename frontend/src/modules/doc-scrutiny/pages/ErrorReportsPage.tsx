import { useEffect, useMemo, useState } from 'react';
import { Badge, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { listErrorReports } from '../api';
import type { ErrorReport } from '../types';
import { fmtDate } from '../format';

export default function ErrorReportsPage() {
  const [rows, setRows] = useState<ErrorReport[]>([]);
  const [q, setQ] = useState('');
  useEffect(() => { listErrorReports().then(setRows); }, []);

  const shown = useMemo(() => rows.filter((r) => `${r.bidNumber} ${r.documentName} ${r.error}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const columns: ColumnDef<ErrorReport>[] = [
    { header: 'Bid', accessor: (r) => <span className="font-medium text-gray-900">{r.bidNumber}</span> },
    { header: 'Document', accessor: (r) => r.documentName },
    { header: 'What went wrong', accessor: (r) => r.error },
    { header: 'Caught by', accessor: (r) => <Badge status={r.caughtBy} variant={r.caughtBy === 'Portal rejection' ? 'danger' : 'success'} /> },
    { header: 'When', accessor: (r) => <span className="text-xs text-gray-500">{r.stage}<br />{fmtDate(r.reportedAt)}</span> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader path="error-reports" showTender={false} />
      <input className="input max-w-sm" placeholder="Search bid, document or error" value={q} onChange={(e) => setQ(e.target.value)} />
      <Table columns={columns} data={shown} keyExtractor={(r) => r.id} emptyMessage="No errors recorded" />
      <TodoNote items={[
        'Every red flag that was resolved before submission is logged here as "caught by Doc Scrutiny".',
        'Allow adding a rejection reported by the buyer / portal after submission.',
        'Filters: date range, error type, person; export to Excel; a small chart of top 5 error types.',
      ]} />
    </div>
  );
}
