import { useEffect, useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import { Button } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { listTemplates } from '../api';
import type { DocTemplate } from '../types';
import { fmtDay } from '../format';

export default function TemplateLibraryPage() {
  const [rows, setRows] = useState<DocTemplate[]>([]);
  useEffect(() => { listTemplates().then(setRows); }, []);

  return (
    <div className="space-y-5">
      <PageHeader path="templates" showTender={false} actions={<Button icon={Plus} disabled>New template</Button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((t) => (
          <div key={t.id} className="card p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center"><FileText size={18} /></div>
              <div>
                <p className="font-semibold text-gray-900">{t.name}</p>
                <p className="text-xs text-gray-500">{t.docType}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600">{t.description}</p>
            <div className="flex flex-wrap gap-1">{t.placeholders.map((p) => <code key={p} className="text-[11px] bg-gray-100 rounded px-1.5 py-0.5">{p}</code>)}</div>
            <p className="text-xs text-gray-400">Updated {fmtDay(t.updatedAt)} by {t.updatedBy}</p>
          </div>
        ))}
      </div>
      <TodoNote items={[
        'Create / edit a template (rich text) with {{placeholders}}.',
        'Fill a template for the selected tender and save the result as a document (it then goes through the Validator).',
        'Template per document type; mark one as default.',
      ]} />
    </div>
  );
}
