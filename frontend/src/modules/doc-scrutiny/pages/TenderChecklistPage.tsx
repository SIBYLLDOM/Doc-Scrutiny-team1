import { useEffect, useMemo, useState } from 'react';
import {
  ClipboardCheck,
  Search,
  RefreshCw,
  Clock3,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { Button } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import {
  getChecklist,
  updateChecklistItem,
  addChecklistItem,
} from '../api';
import type { ChecklistItem, ChecklistStatus } from '../types';

const statusLabels: Record<ChecklistStatus, string> = {
  pending: 'Pending',
  uploaded: 'Uploaded',
  verified: 'Verified',
  not_applicable: 'Not Applicable',
};

const statusStyles: Record<ChecklistStatus, string> = {
  pending: 'bg-gray-100 text-gray-700',
  uploaded: 'bg-blue-50 text-blue-700',
  verified: 'bg-green-50 text-green-700',
  not_applicable: 'bg-gray-100 text-gray-500',
};

export default function TenderChecklistPage() {
  const { tender, loading: tenderLoading } = useTender();

  const [rows, setRows] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMandatory, setNewMandatory] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadChecklist(tenderId: string) {
    setLoading(true);
    setError('');

    try {
      const data = await getChecklist(tenderId);
      setRows(data);
    } catch {
      setError('Unable to load the tender checklist. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (tender?.id) {
      loadChecklist(tender.id);
    } else if (!tenderLoading) {
      setRows([]);
      setLoading(false);
    }
  }, [tender?.id, tenderLoading]);

  const stats = useMemo(() => {
    const mandatory = rows.filter((r) => r.mandatory);
    const ready = mandatory.filter(
      (r) => r.status === 'verified' || r.status === 'not_applicable',
    ).length;

    return {
      total: rows.length,
      mandatory: mandatory.length,
      verified: rows.filter((r) => r.status === 'verified').length,
      pending: rows.filter((r) => r.status === 'pending').length,
      ready,
      progress: mandatory.length
        ? Math.round((ready / mandatory.length) * 100)
        : 0,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const matchesSearch =
        row.title.toLowerCase().includes(search.toLowerCase()) ||
        row.clauseRef.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === 'all' ||
        (filter === 'mandatory' && row.mandatory) ||
        (filter === 'optional' && !row.mandatory) ||
        row.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [rows, search, filter]);

  async function handleStatusChange(
    item: ChecklistItem,
    status: ChecklistStatus,
  ) {
    try {
      const updated = await updateChecklistItem(item.id, { status });

      setRows((current) =>
        current.map((row) => (row.id === item.id ? updated : row)),
      );

      setNotice('Checklist status updated successfully.');
    } catch {
      setNotice('Unable to update the checklist status.');
    }
  }

  async function handleAddItem() {
    if (!tender || !newTitle.trim()) return;

    setSaving(true);

    try {
      const item = await addChecklistItem(
        tender.id,
        newTitle.trim(),
        newMandatory,
      );

      setRows((current) => [...current, item]);
      setNewTitle('');
      setNewMandatory(true);
      setShowAddForm(false);
      setNotice('New checklist requirement added.');
    } catch {
      setNotice('Unable to add the requirement.');
    } finally {
      setSaving(false);
    }
  }

  if (tenderLoading) {
    return <div className="card p-6 text-sm text-gray-500">Loading tenders...</div>;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        path="tender-checklist"
        actions={
          <>
            <Button
              variant="secondary"
              icon={RefreshCw}
              onClick={() => tender && loadChecklist(tender.id)}
            >
              Refresh
            </Button>
            <Button icon={Plus} onClick={() => setShowAddForm(!showAddForm)}>
              Add Requirement
            </Button>
          </>
        }
      />

      {notice && (
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm text-blue-700">
          {notice}
        </div>
      )}

      {showAddForm && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Add Tender Requirement</h2>

          <input
            className="input w-full"
            placeholder="Enter requirement title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />

          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={newMandatory}
              onChange={(e) => setNewMandatory(e.target.checked)}
            />
            Mandatory requirement
          </label>

          <div className="flex gap-2">
            <Button
              disabled={!newTitle.trim() || saving || !tender}
              onClick={handleAddItem}
            >
              {saving ? 'Adding...' : 'Save Requirement'}
            </Button>

            <Button variant="secondary" onClick={() => setShowAddForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Requirements</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>

        <div className="card p-4">
          <p className="text-sm text-gray-500">Mandatory</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{stats.mandatory}</p>
        </div>

        <div className="card p-4">
          <p className="text-sm text-gray-500">Verified</p>
          <p className="mt-1 text-2xl font-bold text-green-700">{stats.verified}</p>
        </div>

        <div className="card p-4">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.pending}</p>
        </div>
      </div>

      <div className="card p-5 space-y-3">
        <div className="flex justify-between items-center gap-3">
          <div>
            <h2 className="font-semibold text-gray-900">Tender Readiness</h2>
            <p className="text-xs text-gray-500">
              Mandatory requirements marked Verified or Not Applicable
            </p>
          </div>
          <span className="text-xl font-bold text-primary-700">
            {stats.progress}%
          </span>
        </div>

        <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full bg-primary-600 rounded-full transition-all"
            style={{ width: `${stats.progress}%` }}
          />
        </div>

        <p className="text-xs text-gray-500">
          {stats.ready} of {stats.mandatory} mandatory requirements ready
        </p>
      </div>

      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <ClipboardCheck size={18} />
            Requirement Checklist
          </h2>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                className="input pl-9"
                placeholder="Search requirements..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="input"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Requirements</option>
              <option value="mandatory">Mandatory</option>
              <option value="optional">Optional</option>
              <option value="pending">Pending</option>
              <option value="uploaded">Uploaded</option>
              <option value="verified">Verified</option>
              <option value="not_applicable">Not Applicable</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading checklist...
          </p>
        ) : error ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-red-600">{error}</p>
            <Button
              variant="secondary"
              onClick={() => tender && loadChecklist(tender.id)}
            >
              Try Again
            </Button>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="py-10 text-center">
            <AlertCircle className="mx-auto text-gray-400" size={28} />
            <p className="mt-2 text-sm text-gray-500">
              No matching requirements found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-gray-500">
                  <th className="py-3 pr-4">Requirement</th>
                  <th className="py-3 pr-4">Clause Reference</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredRows.map((item) => (
                  <tr key={item.id} className="border-b border-gray-100">
                    <td className="py-3 pr-4 font-medium text-gray-900">
                      {item.title}
                    </td>

                    <td className="py-3 pr-4 text-gray-500">
                      {item.clauseRef}
                    </td>

                    <td className="py-3 pr-4">
                      <span
                        className={
                          item.mandatory
                            ? 'text-xs font-medium text-red-600'
                            : 'text-xs font-medium text-gray-500'
                        }
                      >
                        {item.mandatory ? 'Mandatory' : 'Optional'}
                      </span>
                    </td>

                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[item.status]}`}
                      >
                        {statusLabels[item.status]}
                      </span>
                    </td>

                    <td className="py-3">
                      <select
                        className="input min-w-[145px]"
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(
                            item,
                            e.target.value as ChecklistStatus,
                          )
                        }
                      >
                        <option value="pending">Pending</option>
                        <option value="uploaded">Uploaded</option>
                        <option value="verified">Verified</option>
                        <option value="not_applicable">Not Applicable</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800 flex gap-2">
        <Clock3 size={18} className="shrink-0 mt-0.5" />
        <p>
          Demo mode: checklist data uses sample records. Actual tender document
          extraction and automated verification require backend integration.
        </p>
      </div>
    </div>
  );
}