
import { useEffect, useMemo, useState } from 'react';
import { FileText, Search, RefreshCw, Layers } from 'lucide-react';

import { Button } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { listTemplates } from '../api';
import type { DocTemplate } from '../types';
import { fmtDay } from '../format';

export default function TemplateLibraryPage() {
  const [rows, setRows] = useState<DocTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    listTemplates()
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setError('Unable to load templates. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retry]);

  const documentTypes = useMemo(
    () => [...new Set(rows.map((template) => template.docType))].sort(),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((template) => {
      const matchesSearch =
        !query ||
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.docType.toLowerCase().includes(query);

      const matchesType =
        selectedType === 'all' || template.docType === selectedType;

      return matchesSearch && matchesType;
    });
  }, [rows, search, selectedType]);

  return (
    <div className="space-y-5">
      <PageHeader path="templates" showTender={false} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
            <Layers size={19} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Available templates</p>
            <p className="text-xl font-semibold text-gray-900">
              {rows.length}
            </p>
          </div>
        </div>

        <div className="card p-4 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
            <FileText size={19} />
          </div>
          <div>
            <p className="text-xs text-gray-500">Document types</p>
            <p className="text-xl font-semibold text-gray-900">
              {documentTypes.length}
            </p>
          </div>
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              className="input w-full pl-9"
              placeholder="Search templates..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            className="input w-full"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
          >
            <option value="all">All document types</option>
            {documentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Showing {filteredRows.length} of {rows.length} templates
          </p>

          {(search || selectedType !== 'all') && (
            <button
              type="button"
              className="text-xs font-medium text-primary-600 hover:underline"
              onClick={() => {
                setSearch('');
                setSelectedType('all');
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-sm text-gray-500">
          Loading templates...
        </div>
      ) : error ? (
        <div className="card p-8 text-center space-y-3">
          <p className="text-sm text-red-600">{error}</p>
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => setRetry((value) => value + 1)}
          >
            Try again
          </Button>
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="card p-10 text-center">
          <FileText size={30} className="mx-auto text-gray-300" />
          <p className="mt-3 font-medium text-gray-700">
            No templates found
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Try another search term or clear the filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRows.map((template) => (
            <div
              key={template.id}
              className="card p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                  <FileText size={18} />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold text-gray-900">
                    {template.name}
                  </p>
                  <p className="mt-1 text-xs text-primary-600">
                    {template.docType}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-gray-600">
                {template.description}
              </p>

              <div>
                <p className="mb-2 text-xs font-semibold text-gray-500">
                  Available placeholders ({template.placeholders.length})
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {template.placeholders.map((placeholder) => (
                    <code
                      key={placeholder}
                      className="rounded bg-gray-100 px-2 py-1 text-[11px] text-gray-700"
                    >
                      {placeholder}
                    </code>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-400">
                  Updated {fmtDay(template.updatedAt)} by {template.updatedBy}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-400">
        Demo note: Templates are displayed from sample data. Creating,
        editing and generating documents from templates require further
        backend integration.
      </p>
    </div>
  );
}
