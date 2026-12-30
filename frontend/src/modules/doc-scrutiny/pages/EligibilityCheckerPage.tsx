import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import { Badge, StatCard, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { getEligibility } from '../api';
import type { EligibilityCriterion, EligibilityResult } from '../types';

const RESULT: Record<EligibilityResult, { label: string; variant: 'success' | 'danger' | 'warning' }> = {
  meets: { label: 'Meets', variant: 'success' },
  does_not_meet: { label: 'Does not meet', variant: 'danger' },
  needs_review: { label: 'Needs review', variant: 'warning' },
};

export default function EligibilityCheckerPage() {
  const { tender } = useTender();
  const [rows, setRows] = useState<EligibilityCriterion[]>([]);
  useEffect(() => { if (tender) getEligibility(tender.id).then(setRows); }, [tender]);

  const count = (r: EligibilityResult) => rows.filter((x) => x.result === r).length;
  const columns: ColumnDef<EligibilityCriterion>[] = [
    { header: 'Criterion', accessor: (r) => <span className="font-medium text-gray-900">{r.criterion}</span> },
    { header: 'Tender asks', accessor: (r) => r.required },
    { header: 'We have', accessor: (r) => r.ourValue },
    { header: 'Result', accessor: (r) => <Badge status={RESULT[r.result].label} variant={RESULT[r.result].variant} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader path="eligibility" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Meets" value={count('meets')} icon={CheckCircle2} accent="teal" />
        <StatCard label="Does not meet" value={count('does_not_meet')} icon={XCircle} accent="rose" />
        <StatCard label="Needs review" value={count('needs_review')} icon={HelpCircle} accent="amber" />
      </div>
      <Table columns={columns} data={rows} keyExtractor={(r) => r.id} emptyMessage="No eligibility criteria found for this tender" />
      <TodoNote items={[
        "Backend: pull the eligibility criteria (turnover, experience, MSE, OEM, past orders) out of the bid document.",
        "Fill 'We have' from the company profile; allow attaching the evidence document.",
        'Give a single verdict at the top: Eligible / Not eligible / Check these N items.',
      ]} />
    </div>
  );
}
