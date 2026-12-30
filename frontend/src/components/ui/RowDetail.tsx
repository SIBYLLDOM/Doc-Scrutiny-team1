import { useState, type MouseEvent } from 'react';
import { Modal } from './Modal';

interface Detail { title: string; fields: { label: string; value: string }[] }

// Click-a-row detail popup for wide tables: reads the clicked row's cells and
// the table's header labels from the DOM, so every column is shown in one
// readable list without scrolling sideways. Put `onClick={onRowClick}` on the
// <tbody>; buttons/links/inputs inside a row keep their own behaviour.
export function useRowDetail(titleColumn = 0) {
  const [detail, setDetail] = useState<Detail | null>(null);

  const onRowClick = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea, label')) return;
    const tr = target.closest('tr');
    const table = target.closest('table');
    if (!tr || !table) return;
    const cells = Array.from(tr.children) as HTMLTableCellElement[];
    if (cells.some((c) => c.colSpan > 1)) return; // expanded-detail row
    const heads = Array.from(table.querySelectorAll('thead th')).map((h) => (h.textContent || '').trim());
    if (heads.length !== cells.length) return;
    const clean = (s: string) => s.replace(/\s*\n\s*/g, ' · ').replace(/\s+/g, ' ').trim();
    const fields = cells
      .map((c, i) => ({ label: heads[i], value: clean(c.innerText || c.textContent || '') }))
      .filter((f) => f.label && f.label.toLowerCase() !== 'actions');
    setDetail({ title: fields[titleColumn]?.value || 'Details', fields });
  };

  const modal = detail && (
    <Modal open onClose={() => setDetail(null)} title={detail.title} size="2xl">
      <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-3">
        {detail.fields.map((f, i) => (
          <div key={i} className="min-w-0">
            <dt className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{f.label}</dt>
            <dd className="text-sm text-gray-800 break-words">{f.value || '-'}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );

  return { onRowClick, modal };
}
