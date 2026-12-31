import { useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  Table,
  Modal,
  Input,
  Select,
} from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import {
  addChecklistItem,
  generateChecklist,
  getChecklist,
  updateChecklistItem,
} from '../api';
import type { ChecklistItem, ChecklistStatus } from '../types';
import { useToast } from '../../../context/ToastContext';

const STATUS: Record<
  ChecklistStatus,
  { label: string; variant: 'gray' | 'primary' | 'success' | 'warning' }
> = {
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
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [mandatory, setMandatory] = useState('true');
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState('');

  useEffect(() => {
    if (!tender) {
      setRows([]);
      return;
    }

    let active = true;
    setLoading(true);

    getChecklist(tender.id)
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) toast.show('Unable to load checklist', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tender, toast]);

  const rebuild = async () => {
    if (!tender) return;

    setBusy(true);

    try {
      const data = await generateChecklist(tender.id);
      setRows(data);
      toast.show(
        'Checklist refreshed. ATC extraction is simulated in demo mode.',
        'success'
      );
    } catch {
      toast.show('Unable to rebuild checklist', 'error');
    } finally {
      setBusy(false);
    }
  };

  const openAddModal = () => {
    setTitle('');
    setMandatory('true');
    setTitleError('');
    setModalOpen(true);
  };

  const add = async () => {
    if (!title.trim()) {
      setTitleError('Please enter a document requirement');
      return;
    }

    if (!tender) return;

    setSaving(true);

    try {
      const row = await addChecklistItem(
        tender.id,
        title.trim(),
        mandatory === 'true'
      );

      setRows((current) => [...current, row]);
      setModalOpen(false);
      toast.show('Checklist item added successfully', 'success');
    } catch {
      toast.show('Unable to add checklist item', 'error');
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (
    row: ChecklistItem,
    status: ChecklistStatus
  ) => {
    try {
      const saved = await updateChecklistItem(row.id, { status });

      setRows((current) =>
        current.map((item) => (item.id === saved.id ? saved : item))
      );

      toast.show('Checklist status updated', 'success');
    } catch {
      toast.show('Unable to update checklist status', 'error');
    }
  };

  const done = rows.filter(
    (row) =>
      row.status === 'verified' || row.status === 'not_applicable'
  ).length;

  const progress = rows.length ? (done / rows.length) * 100 : 0;

  const columns: ColumnDef<ChecklistItem>[] = [
    {
      header: 'Document required',
      accessor: (row) => (
        <span className="font-medium text-gray-900">
          {row.title}
          {row.mandatory && (
            <span className="text-danger-600"> *</span>
          )}
        </span>
      ),
    },
    {
      header: 'From',
      accessor: (row) => (
        <span className="text-xs text-gray-500">
          {row.source} · {row.clauseRef}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge
          status={STATUS[row.status].label}
          variant={STATUS[row.status].variant}
        />
      ),
    },
    {
      header: 'Mark as',
      accessor: (row) => (
        <select
          className="input py-1 text-xs"
          value={row.status}
          onChange={(event) =>
            setStatus(row, event.target.value as ChecklistStatus)
          }
        >
          {Object.entries(STATUS).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        path="checklist"
        actions={
          <>
            <Button
              variant="secondary"
              icon={Plus}
              onClick={openAddModal}
            >
              Add item
            </Button>

            <Button
              icon={RefreshCw}
              loading={busy}
              disabled={!tender || busy}
              onClick={rebuild}
            >
              Rebuild from ATC
            </Button>
          </>
        }
      />

      <div className="card p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm font-semibold text-gray-700">
            Checklist progress
          </span>

          <span className="text-sm font-semibold text-gray-900">
            {done} of {rows.length} ready
          </span>
        </div>

        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full bg-success-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-gray-400">
          Verified and not-applicable items count as ready.
        </p>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-gray-500">
          Loading checklist...
        </div>
      ) : (
        <Table
          columns={columns}
          data={rows}
          keyExtractor={(row) => row.id}
          emptyMessage="No checklist items found for this tender."
        />
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title="Add checklist item"
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setModalOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button onClick={add} loading={saving}>
              Add item
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Document requirement"
            placeholder="e.g. Valid ISO 13485 certificate"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleError('');
            }}
            error={titleError}
            autoFocus
          />

          <Select
            label="Requirement type"
            value={mandatory}
            onChange={(event) => setMandatory(event.target.value)}
            options={[
              { value: 'true', label: 'Mandatory' },
              { value: 'false', label: 'Optional' },
            ]}
          />

          <p className="text-xs text-gray-400">
            Manually added items are marked as Pending until their status
            is updated.
          </p>
        </div>
      </Modal>
    </div>
  );
}