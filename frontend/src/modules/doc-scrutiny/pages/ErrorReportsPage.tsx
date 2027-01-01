
import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';

import { Badge, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';

import { PageHeader } from '../components/PageHeader';
import {
  addPortalRejection,
  listErrorReports,
  listTenders,
} from '../api';

import type { ErrorReport, Tender } from '../types';
import { fmtDate } from '../format';

type ReportWithPerson = ErrorReport & {
  person?: string;
};

function getErrorType(error: string) {
  const value = error.toLowerCase();

  if (value.includes('missing')) return 'Missing Document';
  if (value.includes('expir')) return 'Expired Document';
  if (value.includes('mismatch')) return 'Mismatch';
  if (value.includes('format') || value.includes('pdf')) {
    return 'Invalid Format';
  }

  return 'Other';
}

export default function ErrorReportsPage() {
  const [rows, setRows] = useState<ReportWithPerson[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);

  const [q, setQ] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [errorType, setErrorType] = useState('All');
  const [person, setPerson] = useState('All');

  const [showForm, setShowForm] = useState(false);
  const [tenderId, setTenderId] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [errorCategory, setErrorCategory] = useState('Missing Document');
  const [errorDetails, setErrorDetails] = useState('');
  const [reportedPerson, setReportedPerson] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([listErrorReports(), listTenders()])
      .then(([reports, tenderList]) => {
        setRows(reports as ReportWithPerson[]);
        setTenders(tenderList);

        if (tenderList.length > 0) {
          setTenderId(tenderList[0].id);
        }
      })
      .catch(() => {
        setMessage('Unable to load error reports.');
      });
  }, []);

  const people = useMemo(() => {
    return [
      ...new Set(
        rows
          .map((r) => r.person)
          .filter((p): p is string => Boolean(p))
      ),
    ];
  }, [rows]);

  const shown = useMemo(() => {
    return rows.filter((r) => {
      const searchText =
        `${r.bidNumber} ${r.documentName} ${r.error} ${r.person ?? ''}`
          .toLowerCase();

      const matchesSearch = searchText.includes(q.toLowerCase());

      const reportDate = r.reportedAt.slice(0, 10);

      const matchesFrom = !fromDate || reportDate >= fromDate;
      const matchesTo = !toDate || reportDate <= toDate;

      const matchesType =
        errorType === 'All' || getErrorType(r.error) === errorType;

      const matchesPerson =
        person === 'All' || r.person === person;

      return (
        matchesSearch &&
        matchesFrom &&
        matchesTo &&
        matchesType &&
        matchesPerson
      );
    });
  }, [rows, q, fromDate, toDate, errorType, person]);

  const topErrors = useMemo(() => {
    const counts: Record<string, number> = {};

    shown.forEach((r) => {
      const type = getErrorType(r.error);
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [shown]);

  const maxCount = Math.max(
    1,
    ...topErrors.map((item) => item[1])
  );

  const columns: ColumnDef<ReportWithPerson>[] = [
    {
      header: 'Bid',
      accessor: (r) => (
        <span className="font-medium text-gray-900">
          {r.bidNumber}
        </span>
      ),
    },
    {
      header: 'Document',
      accessor: (r) => r.documentName,
    },
    {
      header: 'What went wrong',
      accessor: (r) => (
        <div>
          <div>{r.error}</div>
          <span className="text-xs text-gray-500">
            {getErrorType(r.error)}
          </span>
        </div>
      ),
    },
    {
      header: 'Caught by',
      accessor: (r) => (
        <Badge
          status={r.caughtBy}
          variant={
            r.caughtBy === 'Portal rejection'
              ? 'danger'
              : 'success'
          }
        />
      ),
    },
    {
      header: 'Person',
      accessor: (r) => r.person || '—',
    },
    {
      header: 'When',
      accessor: (r) => (
        <span className="text-xs text-gray-500">
          {r.stage}
          <br />
          {fmtDate(r.reportedAt)}
        </span>
      ),
    },
  ];

  async function handleAddRejection() {
    if (
      !tenderId ||
      !documentName.trim() ||
      !errorDetails.trim() ||
      !reportedPerson.trim()
    ) {
      setMessage('Please fill all the fields.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const report = await addPortalRejection(
        tenderId,
        documentName.trim(),
        `${errorCategory}: ${errorDetails.trim()}`,
        reportedPerson.trim()
      );

      setRows((current) => [
        report as ReportWithPerson,
        ...current,
      ]);

      setShowForm(false);
      setDocumentName('');
      setErrorDetails('');
      setReportedPerson('');
      setMessage('Portal rejection added successfully.');
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to add rejection.'
      );
    } finally {
      setSaving(false);
    }
  }

  function exportExcel() {
    const exportRows = shown.map((r) => ({
      'Bid Number': r.bidNumber,
      'Document': r.documentName,
      'Error Type': getErrorType(r.error),
      'Error Details': r.error,
      'Caught By': r.caughtBy,
      'Stage': r.stage,
      'Person': r.person || 'Not specified',
      'Reported Date': fmtDate(r.reportedAt),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      'Error Reports'
    );

    XLSX.writeFile(workbook, 'Doc_Scrutiny_Error_Reports.xlsx');
  }

  return (
    <div className="space-y-5">
      <PageHeader path="error-reports" showTender={false} />

      {message && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
          {message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Error Reports
          </h2>
          <p className="text-sm text-gray-500">
            Track errors caught before and after submission.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            className="btn btn-secondary"
            onClick={exportExcel}
            disabled={shown.length === 0}
          >
            Export Excel
          </button>

          <button
            className="btn btn-primary"
            onClick={() => {
              setMessage('');
              setShowForm(true);
            }}
          >
            + Add Portal Rejection
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Total Reports</p>
          <p className="mt-1 text-2xl font-semibold">
            {rows.length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">
            Caught by Doc Scrutiny
          </p>
          <p className="mt-1 text-2xl font-semibold text-green-600">
            {rows.filter((r) => r.caughtBy === 'Doc Scrutiny').length}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">Portal Rejections</p>
          <p className="mt-1 text-2xl font-semibold text-red-600">
            {rows.filter((r) => r.caughtBy === 'Portal rejection').length}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              Add Buyer / Portal Rejection
            </h3>

            <button
              className="text-sm text-gray-500"
              onClick={() => setShowForm(false)}
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium">Tender</span>
              <select
                className="input w-full"
                value={tenderId}
                onChange={(e) => setTenderId(e.target.value)}
              >
                {tenders.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.bidNumber} - {t.id}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Document Name</span>
              <input
                className="input w-full"
                value={documentName}
                onChange={(e) => setDocumentName(e.target.value)}
                placeholder="Enter document name"
              />
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">Error Type</span>
              <select
                className="input w-full"
                value={errorCategory}
                onChange={(e) => setErrorCategory(e.target.value)}
              >
                <option>Missing Document</option>
                <option>Expired Document</option>
                <option>Mismatch</option>
                <option>Invalid Format</option>
                <option>Other</option>
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="font-medium">
                Reported By / Person
              </span>
              <input
                className="input w-full"
                value={reportedPerson}
                onChange={(e) => setReportedPerson(e.target.value)}
                placeholder="Enter person name"
              />
            </label>

            <label className="space-y-1 text-sm md:col-span-2">
              <span className="font-medium">Rejection Details</span>
              <textarea
                className="input min-h-24 w-full"
                value={errorDetails}
                onChange={(e) => setErrorDetails(e.target.value)}
                placeholder="Enter the rejection reason..."
              />
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>

            <button
              className="btn btn-primary"
              onClick={handleAddRejection}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Rejection'}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-3 font-semibold text-gray-900">
          Filters
        </h3>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            className="input"
            placeholder="Search reports..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />

          <label className="space-y-1 text-xs text-gray-500">
            From Date
            <input
              type="date"
              className="input w-full"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </label>

          <label className="space-y-1 text-xs text-gray-500">
            To Date
            <input
              type="date"
              className="input w-full"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </label>

          <select
            className="input"
            value={errorType}
            onChange={(e) => setErrorType(e.target.value)}
          >
            <option value="All">All Error Types</option>
            <option value="Missing Document">Missing Document</option>
            <option value="Expired Document">Expired Document</option>
            <option value="Mismatch">Mismatch</option>
            <option value="Invalid Format">Invalid Format</option>
            <option value="Other">Other</option>
          </select>

          <select
            className="input"
            value={person}
            onChange={(e) => setPerson(e.target.value)}
          >
            <option value="All">All Persons</option>
            {people.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h3 className="mb-4 font-semibold text-gray-900">
          Top 5 Error Types
        </h3>

        {topErrors.length === 0 ? (
          <p className="text-sm text-gray-500">
            No error data available.
          </p>
        ) : (
          <div className="space-y-4">
            {topErrors.map(([name, count]) => (
              <div key={name}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{name}</span>
                  <span className="font-medium">{count}</span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">
            Error Report History
          </h3>

          <span className="text-sm text-gray-500">
            {shown.length} records
          </span>
        </div>

        <Table
          columns={columns}
          data={shown}
          keyExtractor={(r) => r.id}
          emptyMessage="No errors recorded"
        />
      </div>
    </div>
  );
}
