import { useEffect, useState } from 'react';
import { Upload, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { Badge, Button, FileUploadField, Modal, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { listDocuments, uploadDocument, validateDocument } from '../api';
import type { ScrutinyDocument, ValidationState } from '../types';
import { fmtDate } from '../format';

const STATE: Record<ValidationState, { label: string; variant: 'gray' | 'success' | 'warning' | 'danger' }> = {
  not_checked: { label: 'Not checked', variant: 'gray' },
  passed: { label: 'Passed', variant: 'success' },
  warnings: { label: 'Warnings', variant: 'warning' },
  failed: { label: 'Failed', variant: 'danger' },
};

export default function DocumentValidatorPage() {
  const { tender } = useTender();
  const [docs, setDocs] = useState<ScrutinyDocument[]>([]);
  const [open, setOpen] = useState<ScrutinyDocument | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('');

  useEffect(() => { if (tender) listDocuments(tender.id).then(setDocs); }, [tender]);

  const check = async (d: ScrutinyDocument) => {
    const saved = await validateDocument(d.id);
    setDocs((all) => all.map((x) => (x.id === saved.id ? saved : x)));
    setOpen(saved);
  };
  const upload = async () => {
    if (!tender || !file) return;
    const d = await uploadDocument(tender.id, file, docType || 'Other');
    setDocs((all) => [...all, d]);
    setUploadOpen(false); setFile(null); setDocType('');
  };

  const columns: ColumnDef<ScrutinyDocument>[] = [
    { header: 'Document', accessor: (d) => <div><p className="font-medium text-gray-900">{d.name}</p><p className="text-xs text-gray-500">{d.docType} · v{d.version} · {(d.sizeKb / 1024).toFixed(1)} MB</p></div> },
    { header: 'Uploaded', accessor: (d) => <span className="text-xs text-gray-500">{d.uploadedBy}<br />{fmtDate(d.uploadedAt)}</span> },
    { header: 'Result', accessor: (d) => <Badge status={STATE[d.validation].label} variant={STATE[d.validation].variant} /> },
    { header: '', accessor: (d) => <Button size="sm" variant="secondary" icon={ShieldCheck} onClick={() => check(d)}>Check</Button> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader path="validator" actions={<Button icon={Upload} onClick={() => setUploadOpen(true)}>Upload document</Button>} />
      <Table columns={columns} data={docs} keyExtractor={(d) => d.id} onRowClick={setOpen} emptyMessage="No documents uploaded for this tender" />
      <TodoNote items={[
        'Backend rules: PDF only, size limit per portal (GeM 5 MB), readable text (not a blank scan), page count, password-protected files.',
        'Read the tender number / company name inside the PDF and compare with the tender and the company profile.',
        'Show the PDF next to the check results (split view).',
      ]} />

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.name} size="lg">
        {open && (
          <ul className="space-y-2">
            {open.checks.length === 0 && <li className="text-sm text-gray-500">Not checked yet - click Check.</li>}
            {open.checks.map((c) => (
              <li key={c.rule} className="flex items-start gap-2 text-sm">
                {c.ok ? <CheckCircle2 size={16} className="text-success-600 mt-0.5" /> : <XCircle size={16} className="text-danger-600 mt-0.5" />}
                <span><span className="font-medium">{c.rule}</span>{c.message && <span className="text-gray-500"> - {c.message}</span>}</span>
              </li>
            ))}
          </ul>
        )}
      </Modal>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload document"
        footer={<><Button variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button><Button disabled={!file} onClick={upload}>Upload</Button></>}>
        <div className="space-y-4">
          <div>
            <label className="label">Document type</label>
            <input className="input" placeholder="e.g. ISO Certificate" value={docType} onChange={(e) => setDocType(e.target.value)} />
          </div>
          <FileUploadField label="File" file={file} onChange={setFile} accept=".pdf,.doc,.docx,.jpg,.png" hint="PDF preferred" />
        </div>
      </Modal>
    </div>
  );
}
