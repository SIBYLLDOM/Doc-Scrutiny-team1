import api from '../../services/api';
import seed from './mock/seed.json';
import type {
  ChecklistItem, DocTemplate, DocumentVersion, EligibilityCriterion, ErrorReport,
  RedFlag, ScrutinyDocument, SignOffStep, Tender,
} from './types';

// THE ONLY FILE THAT TALKS TO THE SERVER.
// Pages call these functions and never call axios/fetch themselves - that keeps the move into the
// live portal to "copy the folder, set USE_MOCK = false".
//
// VITE_USE_MOCK=true (default): answers come from mock/seed.json, kept in memory (lost on refresh).
// VITE_USE_MOCK=false:          answers come from the backend at /api/doc-scrutiny (see docs/API.md).
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const BASE = '/doc-scrutiny';
const db = structuredClone(seed) as unknown as {
  tenders: Tender[]; checklist: ChecklistItem[]; documents: ScrutinyDocument[];
  eligibility: EligibilityCriterion[]; redFlags: RedFlag[]; versions: DocumentVersion[];
  signOff: SignOffStep[]; errorReports: ErrorReport[]; templates: DocTemplate[];
};
const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 250));
const uid = () => Math.random().toString(36).slice(2, 10);

// ---- Tenders ---------------------------------------------------------------
export async function listTenders(): Promise<Tender[]> {
  if (USE_MOCK) return wait(db.tenders);
  return (await api.get(`${BASE}/tenders`)).data;
}

// ---- 01 Checklist Builder --------------------------------------------------
export async function getChecklist(tenderId: string): Promise<ChecklistItem[]> {
  if (USE_MOCK) return wait(db.checklist.filter((c) => c.tenderId === tenderId));
  return (await api.get(`${BASE}/tenders/${tenderId}/checklist`)).data;
}

/** Re-build the checklist from the tender's ATC / bid document. In mock mode it just returns the seed rows. */
export async function generateChecklist(tenderId: string): Promise<ChecklistItem[]> {
  if (USE_MOCK) return getChecklist(tenderId);
  return (await api.post(`${BASE}/tenders/${tenderId}/checklist/generate`)).data;
}

export async function updateChecklistItem(id: string, patch: Partial<ChecklistItem>): Promise<ChecklistItem> {
  if (USE_MOCK) {
    const row = db.checklist.find((c) => c.id === id);
    if (!row) throw new Error('Checklist item not found');
    Object.assign(row, patch);
    return wait(row);
  }
  return (await api.put(`${BASE}/checklist/${id}`, patch)).data;
}

export async function addChecklistItem(tenderId: string, title: string, mandatory: boolean): Promise<ChecklistItem> {
  const item: ChecklistItem = { id: uid(), tenderId, title, clauseRef: 'Added by user', source: 'Manual', mandatory, status: 'pending', documentId: null };
  if (USE_MOCK) { db.checklist.push(item); return wait(item); }
  return (await api.post(`${BASE}/tenders/${tenderId}/checklist`, { title, mandatory })).data;
}

// ---- 02 Document Validator -------------------------------------------------
export async function listDocuments(tenderId: string): Promise<ScrutinyDocument[]> {
  if (USE_MOCK) return wait(db.documents.filter((d) => d.tenderId === tenderId));
  return (await api.get(`${BASE}/tenders/${tenderId}/documents`)).data;
}

export async function uploadDocument(tenderId: string, file: File, docType: string): Promise<ScrutinyDocument> {
  if (USE_MOCK) {
    const doc: ScrutinyDocument = {
      id: uid(), tenderId, name: file.name, docType, sizeKb: Math.round(file.size / 1024),
      uploadedBy: 'Demo user', uploadedAt: new Date().toISOString(), version: 1,
      validation: 'not_checked', checks: [], expiresOn: null,
    };
    db.documents.push(doc);
    return wait(doc);
  }
  const form = new FormData();
  form.append('file', file);
  form.append('docType', docType);
  return (await api.post(`${BASE}/tenders/${tenderId}/documents`, form)).data;
}

export async function validateDocument(documentId: string): Promise<ScrutinyDocument> {
  if (USE_MOCK) {
    const d = db.documents.find((x) => x.id === documentId);
    if (!d) throw new Error('Document not found');
    // Mock rules only - the real checks live in the backend.
    d.checks = [
      { rule: 'File is PDF', ok: /\.pdf$/i.test(d.name) },
      { rule: 'Size under 5 MB', ok: d.sizeKb <= 5120, message: d.sizeKb > 5120 ? `${(d.sizeKb / 1024).toFixed(1)} MB` : undefined },
    ];
    d.validation = d.checks.every((c) => c.ok) ? 'passed' : 'warnings';
    return wait(d);
  }
  return (await api.post(`${BASE}/documents/${documentId}/validate`)).data;
}

// ---- 03 Eligibility Checker ------------------------------------------------
export async function getEligibility(tenderId: string): Promise<EligibilityCriterion[]> {
  if (USE_MOCK) return wait(db.eligibility.filter((e) => e.tenderId === tenderId));
  return (await api.get(`${BASE}/tenders/${tenderId}/eligibility`)).data;
}

// ---- 04 Red-Flag Detection -------------------------------------------------
export async function getRedFlags(tenderId: string): Promise<RedFlag[]> {
  if (USE_MOCK) return wait(db.redFlags.filter((r) => r.tenderId === tenderId));
  return (await api.get(`${BASE}/tenders/${tenderId}/red-flags`)).data;
}

export async function resolveRedFlag(id: string, resolved: boolean): Promise<RedFlag> {
  if (USE_MOCK) {
    const r = db.redFlags.find((x) => x.id === id);
    if (!r) throw new Error('Red flag not found');
    r.resolved = resolved;
    return wait(r);
  }
  return (await api.put(`${BASE}/red-flags/${id}`, { resolved })).data;
}

// ---- 05 Version Control ----------------------------------------------------
export async function getVersions(documentId: string): Promise<DocumentVersion[]> {
  if (USE_MOCK) return wait(db.versions.filter((v) => v.documentId === documentId).sort((a, b) => b.version - a.version));
  return (await api.get(`${BASE}/documents/${documentId}/versions`)).data;
}

// ---- 06 Sign-off Workflow --------------------------------------------------
export async function getSignOff(tenderId: string): Promise<SignOffStep[]> {
  if (USE_MOCK) return wait(db.signOff.filter((s) => s.tenderId === tenderId).sort((a, b) => a.order - b.order));
  return (await api.get(`${BASE}/tenders/${tenderId}/sign-off`)).data;
}

export async function decideSignOff(stepId: string, state: 'approved' | 'rejected', remark: string): Promise<SignOffStep> {
  if (USE_MOCK) {
    const s = db.signOff.find((x) => x.id === stepId);
    if (!s) throw new Error('Step not found');
    Object.assign(s, { state, remark, at: new Date().toISOString() });
    return wait(s);
  }
  return (await api.post(`${BASE}/sign-off/${stepId}/decide`, { state, remark })).data;
}

// ---- 07 Error Reports ------------------------------------------------------
export async function listErrorReports(): Promise<ErrorReport[]> {
  if (USE_MOCK) return wait(db.errorReports);
  return (await api.get(`${BASE}/error-reports`)).data;
}

// ---- 08 Template Library ---------------------------------------------------
export async function listTemplates(): Promise<DocTemplate[]> {
  if (USE_MOCK) return wait(db.templates);
  return (await api.get(`${BASE}/templates`)).data;
}
