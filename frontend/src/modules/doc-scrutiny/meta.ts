import {
  ClipboardList,
  ClipboardCheck,
  FileCheck2,
  Scale,
  Siren,
  History,
  Stamp,
  Bug,
  LibraryBig,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface ScrutinyPage {
  no: string;
  path: string;
  title: string;
  blurb: string;
  icon: LucideIcon;
}

export const PAGES: ScrutinyPage[] = [
  {
    no: '01',
    path: 'tender-checklist',
    title: 'Tender Checklist',
    blurb: 'Review all tender requirements before preparing the bid',
    icon: ClipboardCheck,
  },
  {
    no: '02',
    path: 'checklist',
    title: 'Checklist Builder',
    blurb: "A checklist built from the tender's own ATC",
    icon: ClipboardList,
  },
  {
    no: '03',
    path: 'validator',
    title: 'Document Validator',
    blurb: 'Format and completeness checked automatically',
    icon: FileCheck2,
  },
  {
    no: '04',
    path: 'eligibility',
    title: 'Eligibility Checker',
    blurb: "Cross-checked against the tender's own criteria",
    icon: Scale,
  },
  {
    no: '05',
    path: 'red-flags',
    title: 'Red-Flag Detection',
    blurb: 'Expired certificates and mismatches, caught early',
    icon: Siren,
  },
  {
    no: '06',
    path: 'versions',
    title: 'Version Control',
    blurb: "The latest version, always the one that's used",
    icon: History,
  },
  {
    no: '07',
    path: 'sign-off',
    title: 'Sign-off Workflow',
    blurb: 'A final check before anything is submitted',
    icon: Stamp,
  },
  {
    no: '08',
    path: 'error-reports',
    title: 'Error Reports',
    blurb: 'What went wrong, and on which bid',
    icon: Bug,
  },
  {
    no: '09',
    path: 'templates',
    title: 'Template Library',
    blurb: 'Reusable templates for every document type',
    icon: LibraryBig,
  },
];