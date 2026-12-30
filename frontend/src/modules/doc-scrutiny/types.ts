// Shared types for the Doc Scrutiny module.
// The backend (../../../../backend) returns exactly these shapes - keep both sides in sync,
// and write any change in docs/API.md in the same pull request.

export type Portal = 'GeM' | 'CPPP' | 'State NIC' | 'Offline';

/** A tender the team is preparing a bid for. In the portal this comes from the existing tender tables. */
export interface Tender {
  /** Portal-safe id: the bid number with "/" replaced by "_" (e.g. GEM_2027_B_1000001). */
  id: string;
  bidNumber: string;
  title: string;
  buyer: string;
  portal: Portal;
  endDate: string; // ISO date-time
  emdAmount: number | null;
}

// 01 Checklist Builder ------------------------------------------------------
export type ChecklistSource = 'ATC' | 'Bid document' | 'Corrigendum' | 'Manual';
export type ChecklistStatus = 'pending' | 'uploaded' | 'verified' | 'not_applicable';

export interface ChecklistItem {
  id: string;
  tenderId: string;
  title: string;          // e.g. "Valid ISO 13485 certificate"
  clauseRef: string;      // where it came from, e.g. "ATC clause 4.2"
  source: ChecklistSource;
  mandatory: boolean;
  status: ChecklistStatus;
  documentId: string | null; // the uploaded document that satisfies it
}

// 02 Document Validator -----------------------------------------------------
export type ValidationState = 'not_checked' | 'passed' | 'warnings' | 'failed';

export interface ValidationCheck {
  rule: string;           // e.g. "File is a PDF", "Max 5 MB", "Signed & stamped"
  ok: boolean;
  message?: string;
}

export interface ScrutinyDocument {
  id: string;
  tenderId: string;
  name: string;           // file name
  docType: string;        // e.g. "ISO Certificate", "Authorization Letter"
  sizeKb: number;
  uploadedBy: string;
  uploadedAt: string;
  version: number;
  validation: ValidationState;
  checks: ValidationCheck[];
  expiresOn: string | null; // for certificates / licences
}

// 03 Eligibility Checker ----------------------------------------------------
export type EligibilityResult = 'meets' | 'does_not_meet' | 'needs_review';

export interface EligibilityCriterion {
  id: string;
  tenderId: string;
  criterion: string;      // e.g. "Average annual turnover of last 3 years"
  required: string;       // e.g. "≥ ₹50 Lakh"
  ourValue: string;       // e.g. "₹1.2 Crore (FY 24-25)"
  evidenceDocId: string | null;
  result: EligibilityResult;
}

// 04 Red-Flag Detection -----------------------------------------------------
export type Severity = 'high' | 'medium' | 'low';

export interface RedFlag {
  id: string;
  tenderId: string;
  documentId: string | null;
  severity: Severity;
  kind: 'expired' | 'expiring_soon' | 'mismatch' | 'missing' | 'unsigned' | 'other';
  message: string;        // e.g. "Drug licence expired on 12-Jan-2027, bid ends 05-Feb-2027"
  resolved: boolean;
}

// 05 Version Control --------------------------------------------------------
export interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  fileName: string;
  uploadedBy: string;
  uploadedAt: string;
  note: string;
  isCurrent: boolean;
}

// 06 Sign-off Workflow ------------------------------------------------------
export type SignOffState = 'waiting' | 'approved' | 'rejected';

export interface SignOffStep {
  id: string;
  tenderId: string;
  order: number;
  role: string;           // e.g. "Document Executive", "Tender Admin"
  person: string;
  state: SignOffState;
  remark: string;
  at: string | null;
}

// 07 Error Reports ----------------------------------------------------------
export interface ErrorReport {
  id: string;
  tenderId: string;
  bidNumber: string;
  documentName: string;
  error: string;          // what went wrong
  caughtBy: 'Doc Scrutiny' | 'Reviewer' | 'Portal rejection';
  stage: 'Before submission' | 'After submission';
  reportedAt: string;
}

// 08 Template Library -------------------------------------------------------
export interface DocTemplate {
  id: string;
  name: string;           // e.g. "Authorization Letter - standard"
  docType: string;
  description: string;
  placeholders: string[]; // e.g. ["{{tender_no}}", "{{buyer}}", "{{date}}"]
  updatedAt: string;
  updatedBy: string;
}
