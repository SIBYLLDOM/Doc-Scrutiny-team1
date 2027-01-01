
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Upload,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  FileText,
} from 'lucide-react';

import {
  Badge,
  Button,
  FileUploadField,
  Modal,
  Table,
} from '../../../components/ui';

import type { ColumnDef } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import {
  listDocuments,
  uploadDocument,
  validateDocument,
} from '../api';

import type {
  ScrutinyDocument,
  ValidationState,
} from '../types';

import { fmtDate } from '../format';

const STATE: Record<
  ValidationState,
  {
    label: string;
    variant: 'gray' | 'success' | 'warning' | 'danger';
  }
> = {
  not_checked: {
    label: 'Not checked',
    variant: 'gray',
  },
  passed: {
    label: 'Passed',
    variant: 'success',
  },
  warnings: {
    label: 'Warnings',
    variant: 'warning',
  },
  failed: {
    label: 'Failed',
    variant: 'danger',
  },
};

export default function DocumentValidatorPage() {
  const { tender } = useTender();

  const [searchParams] = useSearchParams();
  const documentId = searchParams.get('documentId');

  const [docs, setDocs] = useState<ScrutinyDocument[]>([]);
  const [open, setOpen] = useState<ScrutinyDocument | null>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('');

  const [error, setError] = useState('');

  const [previewUrls, setPreviewUrls] = useState<
    Record<string, string>
  >({});

  // Keep track of every uploaded PDF preview URL.
  const previewUrlsRef = useRef<string[]>([]);

  // Load documents whenever the selected tender changes.
  useEffect(() => {
    if (tender) {
      listDocuments(tender.id).then(setDocs);
    } else {
      setDocs([]);
    }
  }, [tender]);

  // Automatically open the document selected from Red Flags.
  useEffect(() => {
    if (documentId && docs.length > 0) {
      const selectedDoc = docs.find(
        (d) => d.id === documentId
      );

      if (selectedDoc) {
        setOpen(selectedDoc);
      }
    }
  }, [documentId, docs]);

  // Revoke preview URLs only when the page is unmounted.
  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });

      previewUrlsRef.current = [];
    };
  }, []);

  // Validate selected document.
  const check = async (d: ScrutinyDocument) => {
    setError('');

    try {
      const saved = await validateDocument(d.id);

      setDocs((all) =>
        all.map((x) =>
          x.id === saved.id ? saved : x
        )
      );

      setOpen(saved);
    } catch {
      setError('Unable to validate this document.');
    }
  };

  // Upload PDF document.
  const upload = async () => {
    if (!tender || !file) return;

    setError('');

    // Only PDF files are allowed.
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF files are allowed.');
      return;
    }

    // GeM portal PDF size limit.
    if (
      tender.portal === 'GeM' &&
      file.size > 5 * 1024 * 1024
    ) {
      setError('GeM PDF file size must not exceed 5 MB.');
      return;
    }

    try {
      const d = await uploadDocument(
        tender.id,
        file,
        docType || 'Other'
      );

      // Create PDF preview URL.
      const url = URL.createObjectURL(file);

      previewUrlsRef.current.push(url);

      setPreviewUrls((all) => ({
        ...all,
        [d.id]: url,
      }));

      // Add uploaded document to the list.
      setDocs((all) => [...all, d]);

      // Close upload modal and reset form.
      setUploadOpen(false);
      setFile(null);
      setDocType('');

      // Automatically open uploaded document.
      setOpen(d);
    } catch {
      setError('Upload failed. Please try again.');
    }
  };

  // Document table columns.
  const columns: ColumnDef<ScrutinyDocument>[] = [
    {
      header: 'Document',

      accessor: (d) => (
        <div>
          <p className="font-medium text-gray-900">
            {d.name}
          </p>

          <p className="text-xs text-gray-500">
            {d.docType} · v{d.version} ·{' '}
            {(d.sizeKb / 1024).toFixed(1)} MB
          </p>
        </div>
      ),
    },

    {
      header: 'Uploaded',

      accessor: (d) => (
        <span className="text-xs text-gray-500">
          {d.uploadedBy}
          <br />
          {fmtDate(d.uploadedAt)}
        </span>
      ),
    },

    {
      header: 'Result',

      accessor: (d) => (
        <Badge
          status={STATE[d.validation].label}
          variant={STATE[d.validation].variant}
        />
      ),
    },

    {
      header: '',

      accessor: (d) => (
        <Button
          size="sm"
          variant="secondary"
          icon={ShieldCheck}
          onClick={() => check(d)}
        >
          Check
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        path="validator"
        actions={
          <Button
            icon={Upload}
            onClick={() => {
              setError('');
              setUploadOpen(true);
            }}
          >
            Upload document
          </Button>
        }
      />

      {/* Document list */}
      <Table
        columns={columns}
        data={docs}
        keyExtractor={(d) => d.id}
        onRowClick={setOpen}
        emptyMessage="No documents uploaded for this tender"
      />

      {/* Validation result and PDF preview */}
      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.name}
        size="lg"
      >
        {open && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* PDF Preview */}
            <div className="border rounded-lg p-3 min-h-[300px]">
              <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <FileText size={16} />
                PDF Preview
              </h3>

              {previewUrls[open.id] ? (
                <iframe
                  src={previewUrls[open.id]}
                  title="PDF Preview"
                  className="w-full h-[420px] border rounded"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-[250px] text-gray-500">
                  <FileText size={35} />

                  <p className="text-sm mt-2">
                    PDF preview unavailable
                  </p>

                  <p className="text-xs">
                    Preview is available for files uploaded in this session.
                  </p>
                </div>
              )}
            </div>

            {/* Validation Results */}
            <div className="border rounded-lg p-3">
              <h3 className="font-semibold text-sm mb-3">
                Validation Results
              </h3>

              {open.checks.length === 0 ? (
                <p className="text-sm text-gray-500">
                  Not checked yet. Click Check to validate.
                </p>
              ) : (
                <ul className="space-y-3">
                  {open.checks.map((c) => (
                    <li
                      key={c.rule}
                      className="flex items-start gap-2 text-sm"
                    >
                      {c.ok ? (
                        <CheckCircle2
                          size={17}
                          className="text-success-600 mt-0.5"
                        />
                      ) : (
                        <XCircle
                          size={17}
                          className="text-danger-600 mt-0.5"
                        />
                      )}

                      <span>
                        <span className="font-medium">
                          {c.rule}
                        </span>

                        {c.message && (
                          <span className="block text-gray-500">
                            {c.message}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 border-t pt-3">
                <Badge
                  status="Demo only"
                  variant="warning"
                />

                <p className="text-xs text-gray-500 mt-2">
                  Text readability, page count, password
                  protection and company name matching
                  require future backend implementation.
                  They are not verified by this demo.
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload document */}
      <Modal
        open={uploadOpen}
        onClose={() => {
          setUploadOpen(false);
          setError('');
        }}
        title="Upload document"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setUploadOpen(false);
                setError('');
              }}
            >
              Cancel
            </Button>

            <Button
              disabled={!file}
              onClick={upload}
            >
              Upload
            </Button>
          </>
        }
      >
        <div className="space-y-4">

          {/* Document type */}
          <div>
            <label className="label">
              Document type
            </label>

            <input
              className="input"
              placeholder="e.g. ISO Certificate"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            />
          </div>

          {/* PDF upload */}
          <FileUploadField
            label="PDF Document"
            file={file}
            onChange={(selectedFile) => {
              setFile(selectedFile);
              setError('');
            }}
            accept=".pdf"
            hint={
              tender?.portal === 'GeM'
                ? 'PDF only · Maximum file size: 5 MB'
                : 'PDF files only'
            }
          />

          {/* Error message */}
          {error && (
            <p className="text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
