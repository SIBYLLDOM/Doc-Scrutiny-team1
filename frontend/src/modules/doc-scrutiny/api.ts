
import api from '../../services/api';
import seed from './mock/seed.json';
import type {
  ChecklistItem,
  DocTemplate,
  DocumentVersion,
  EligibilityCriterion,
  ErrorReport,
  RedFlag,
  ScrutinyDocument,
  SignOffStep,
  Tender,
} from './types';

// THE ONLY FILE THAT TALKS TO THE SERVER.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const BASE = '/doc-scrutiny';

const db = structuredClone(seed) as unknown as {
  tenders: Tender[];
  checklist: ChecklistItem[];
  documents: ScrutinyDocument[];
  eligibility: EligibilityCriterion[];
  redFlags: RedFlag[];
  versions: DocumentVersion[];
  signOff: SignOffStep[];
  errorReports: ErrorReport[];
  templates: DocTemplate[];
};

// ---- Error Report Local Storage --------------------------------------------

const ERROR_REPORT_STORAGE = 'doc-scrutiny-error-reports';

if (USE_MOCK && typeof window !== 'undefined') {
  const savedReports = localStorage.getItem(ERROR_REPORT_STORAGE);

  if (savedReports) {
    try {
      db.errorReports = JSON.parse(savedReports) as ErrorReport[];
    } catch {
      localStorage.removeItem(ERROR_REPORT_STORAGE);
    }
  }
}

function saveErrorReports() {
  if (USE_MOCK && typeof window !== 'undefined') {
    localStorage.setItem(
      ERROR_REPORT_STORAGE,
      JSON.stringify(db.errorReports)
    );
  }
}

const wait = <T,>(v: T) =>
  new Promise<T>((resolve) =>
    setTimeout(() => resolve(structuredClone(v)), 250)
  );

const uid = () => Math.random().toString(36).slice(2, 10);

// ---- Tenders ---------------------------------------------------------------

export async function listTenders(): Promise<Tender[]> {
  if (USE_MOCK) return wait(db.tenders);
  return (await api.get(`${BASE}/tenders`)).data;
}

// ---- 01 Checklist Builder --------------------------------------------------

export async function getChecklist(
  tenderId: string
): Promise<ChecklistItem[]> {
  if (USE_MOCK) {
    return wait(db.checklist.filter((c) => c.tenderId === tenderId));
  }

  return (await api.get(`${BASE}/tenders/${tenderId}/checklist`)).data;
}

export async function generateChecklist(
  tenderId: string
): Promise<ChecklistItem[]> {
  if (USE_MOCK) return getChecklist(tenderId);

  return (
    await api.post(`${BASE}/tenders/${tenderId}/checklist/generate`)
  ).data;
}

export async function updateChecklistItem(
  id: string,
  patch: Partial<ChecklistItem>
): Promise<ChecklistItem> {
  if (USE_MOCK) {
    const row = db.checklist.find((c) => c.id === id);

    if (!row) throw new Error('Checklist item not found');

    Object.assign(row, patch);
    return wait(row);
  }

  return (await api.put(`${BASE}/checklist/${id}`, patch)).data;
}

export async function addChecklistItem(
  tenderId: string,
  title: string,
  mandatory: boolean
): Promise<ChecklistItem> {
  const item: ChecklistItem = {
    id: uid(),
    tenderId,
    title,
    clauseRef: 'Added by user',
    source: 'Manual',
    mandatory,
    status: 'pending',
    documentId: null,
  };

  if (USE_MOCK) {
    db.checklist.push(item);
    return wait(item);
  }

  return (
    await api.post(`${BASE}/tenders/${tenderId}/checklist`, {
      title,
      mandatory,
    })
  ).data;
}

// ---- 02 Document Validator -------------------------------------------------

export async function listDocuments(
  tenderId: string
): Promise<ScrutinyDocument[]> {
  if (USE_MOCK) {
    return wait(db.documents.filter((d) => d.tenderId === tenderId));
  }

  return (await api.get(`${BASE}/tenders/${tenderId}/documents`)).data;
}

export async function uploadDocument(
  tenderId: string,
  file: File,
  docType: string
): Promise<ScrutinyDocument> {
  if (USE_MOCK) {
    const doc: ScrutinyDocument = {
      id: uid(),
      tenderId,
      name: file.name,
      docType,
      sizeKb: Math.ceil(file.size / 1024),
      uploadedBy: 'Demo user',
      uploadedAt: new Date().toISOString(),
      version: 1,
      validation: 'not_checked',
      checks: [],
      expiresOn: null,
    };

    db.documents.push(doc);
    return wait(doc);
  }

  const form = new FormData();
  form.append('file', file);
  form.append('docType', docType);

  return (
    await api.post(`${BASE}/tenders/${tenderId}/documents`, form)
  ).data;
}

export async function validateDocument(
  documentId: string
): Promise<ScrutinyDocument> {
  if (USE_MOCK) {
    const d = db.documents.find((x) => x.id === documentId);

    if (!d) {
      throw new Error('Document not found');
    }

    const tender = db.tenders.find((x) => x.id === d.tenderId);

    const isPdf = /\.pdf$/i.test(d.name);

    const isWithinLimit =
      tender?.portal !== 'GeM' || d.sizeKb <= 5120;

    d.checks = [
      {
        rule: 'File is PDF',
        ok: isPdf,
        message: isPdf
          ? 'PDF format detected'
          : 'Only PDF files are allowed',
      },
      {
        rule:
          tender?.portal === 'GeM'
            ? 'File size under 5 MB'
            : 'File size check',
        ok: isWithinLimit,
        message: isWithinLimit
          ? 'File size is within the allowed limit'
          : 'File exceeds 5 MB',
      },
    ];

    d.validation = d.checks.every((c) => c.ok)
      ? 'passed'
      : 'failed';

    return wait(d);
  }

  return (
    await api.post(`${BASE}/documents/${documentId}/validate`)
  ).data;
}

// ---- 03 Eligibility Checker ------------------------------------------------

export async function getEligibility(
  tenderId: string
): Promise<EligibilityCriterion[]> {
  if (USE_MOCK) {
    return wait(db.eligibility.filter((e) => e.tenderId === tenderId));
  }

  return (
    await api.get(`${BASE}/tenders/${tenderId}/eligibility`)
  ).data;
}

// ---- 04 Red-Flag Detection -------------------------------------------------

export async function getRedFlags(
  tenderId: string
): Promise<RedFlag[]> {
  if (USE_MOCK) {
    return wait(db.redFlags.filter((r) => r.tenderId === tenderId));
  }

  return (
    await api.get(`${BASE}/tenders/${tenderId}/red-flags`)
  ).data;
}

export async function resolveRedFlag(
  id: string,
  resolved: boolean
): Promise<RedFlag> {
  if (USE_MOCK) {
    const r = db.redFlags.find((x) => x.id === id);

    if (!r) throw new Error('Red flag not found');

    const wasResolved = r.resolved;
    r.resolved = resolved;

    // Log resolved red flags as caught by Doc Scrutiny.
    if (resolved && !wasResolved) {
      const exists = db.errorReports.some(
        (report) => report.id === `redflag-${r.id}`
      );

      if (!exists) {
        const tender = db.tenders.find(
          (t) => t.id === r.tenderId
        );

        const document = db.documents.find(
          (d) => d.id === r.documentId
        );

        db.errorReports.push({
          id: `redflag-${r.id}`,
          tenderId: r.tenderId,
          bidNumber: tender?.bidNumber ?? r.tenderId,
          documentName: document?.name ?? 'No linked document',
          error: r.message,
          caughtBy: 'Doc Scrutiny',
          stage: 'Before submission',
          reportedAt: new Date().toISOString(),
        });

        saveErrorReports();
      }
    }

    return wait(r);
  }

  return (
    await api.put(`${BASE}/red-flags/${id}`, { resolved })
  ).data;
}

// ---- 05 Version Control ----------------------------------------------------

export async function getVersions(
  documentId: string
): Promise<DocumentVersion[]> {
  if (USE_MOCK) {
    return wait(
      db.versions
        .filter((v) => v.documentId === documentId)
        .sort((a, b) => b.version - a.version)
    );
  }

  return (
    await api.get(`${BASE}/documents/${documentId}/versions`)
  ).data;
}

// ---- 06 Sign-off Workflow --------------------------------------------------

export async function getSignOff(
  tenderId: string
): Promise<SignOffStep[]> {
  if (USE_MOCK) {
    return wait(
      db.signOff
        .filter((s) => s.tenderId === tenderId)
        .sort((a, b) => a.order - b.order)
    );
  }

  return (
    await api.get(`${BASE}/tenders/${tenderId}/sign-off`)
  ).data;
}

export async function decideSignOff(
  stepId: string,
  state: 'approved' | 'rejected',
  remark: string
): Promise<SignOffStep> {
  if (USE_MOCK) {
    const s = db.signOff.find((x) => x.id === stepId);

    if (!s) throw new Error('Step not found');

    Object.assign(s, {
      state,
      remark,
      at: new Date().toISOString(),
    });

    return wait(s);
  }

  return (
    await api.post(`${BASE}/sign-off/${stepId}/decide`, {
      state,
      remark,
    })
  ).data;
}

// ---- 07 Error Reports ------------------------------------------------------

export async function listErrorReports(): Promise<ErrorReport[]> {
  if (USE_MOCK) return wait(db.errorReports);

  return (await api.get(`${BASE}/error-reports`)).data;
}

// Add a buyer / portal rejection after submission.
export async function addPortalRejection(
  tenderId: string,
  documentName: string,
  error: string,
  person: string
): Promise<ErrorReport> {
  if (USE_MOCK) {
    const tender = db.tenders.find((t) => t.id === tenderId);

    const report = {
      id: uid(),
      tenderId,
      bidNumber: tender?.bidNumber ?? tenderId,
      documentName,
      error,
      caughtBy: 'Portal rejection' as const,
      stage: 'After submission' as const,
      reportedAt: new Date().toISOString(),
      person,
    } as ErrorReport & { person?: string };

    db.errorReports.push(report);
    saveErrorReports();

    return wait(report);
  }

  throw new Error(
    'Portal rejection creation requires backend API support.'
  );
}

// ---- 08 Template Library ---------------------------------------------------

export async function listTemplates(): Promise<DocTemplate[]> {
  if (USE_MOCK) return wait(db.templates);

  return (await api.get(`${BASE}/templates`)).data;
}
