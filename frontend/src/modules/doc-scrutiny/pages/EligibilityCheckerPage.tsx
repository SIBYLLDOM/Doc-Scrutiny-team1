
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
  AlertTriangle,
  ShieldX,
  FileCheck2,
  FileX2,
} from 'lucide-react';

import { Badge, StatCard, Table } from '../../../components/ui';
import type { ColumnDef } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { getEligibility } from '../api';
import type {
  EligibilityCriterion,
  EligibilityResult,
} from '../types';

const RESULT: Record<
  EligibilityResult,
  {
    label: string;
    variant: 'success' | 'danger' | 'warning';
  }
> = {
  meets: { label: 'Meets', variant: 'success' },
  does_not_meet: { label: 'Does not meet', variant: 'danger' },
  needs_review: { label: 'Needs review', variant: 'warning' },
};

export default function EligibilityCheckerPage() {
  const { tender } = useTender();

  const [rows, setRows] = useState<EligibilityCriterion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!tender) {
      setRows([]);
      return;
    }

    let active = true;

    setLoading(true);
    setError('');

    getEligibility(tender.id)
      .then((data) => {
        if (active) setRows(data);
      })
      .catch(() => {
        if (active) setError('Unable to load eligibility criteria.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tender]);

  const count = (result: EligibilityResult) =>
    rows.filter((row) => row.result === result).length;

  const meets = count('meets');
  const doesNotMeet = count('does_not_meet');
  const needsReview = count('needs_review');

  const getVerdict = () => {
    if (loading) {
      return {
        title: 'Checking eligibility...',
        description: 'Loading the tender eligibility criteria.',
        icon: HelpCircle,
        style: 'bg-gray-50 border-gray-200 text-gray-700',
      };
    }

    if (error) {
      return {
        title: 'Unable to determine eligibility',
        description: 'Please try loading the page again.',
        icon: AlertTriangle,
        style: 'bg-amber-50 border-amber-200 text-amber-800',
      };
    }

    if (rows.length === 0) {
      return {
        title: 'No criteria available',
        description: 'No eligibility criteria were found for this tender.',
        icon: HelpCircle,
        style: 'bg-gray-50 border-gray-200 text-gray-700',
      };
    }

    if (doesNotMeet > 0) {
      return {
        title: 'Not eligible',
        description: `${doesNotMeet} criterion requires attention because it does not meet the tender requirement.`,
        icon: ShieldX,
        style: 'bg-red-50 border-red-200 text-red-800',
      };
    }

    if (needsReview > 0) {
      return {
        title: 'Review required',
        description: `${needsReview} criterion needs further verification before eligibility can be confirmed.`,
        icon: AlertTriangle,
        style: 'bg-amber-50 border-amber-200 text-amber-800',
      };
    }

    return {
      title: 'All criteria met',
      description: 'All listed eligibility criteria currently show a Meets result.',
      icon: ShieldCheck,
      style: 'bg-green-50 border-green-200 text-green-800',
    };
  };

  const verdict = getVerdict();
  const VerdictIcon = verdict.icon;

  const columns: ColumnDef<EligibilityCriterion>[] = [
    {
      header: 'Criterion',
      accessor: (row) => (
        <span className="font-medium text-gray-900">
          {row.criterion}
        </span>
      ),
    },
    {
      header: 'Tender requirement',
      accessor: (row) => (
        <span className="text-sm text-gray-600">
          {row.required}
        </span>
      ),
    },
    {
      header: 'Company information',
      accessor: (row) => (
        <span className="text-sm text-gray-700">
          {row.ourValue}
        </span>
      ),
    },
    {
      header: 'Evidence',
      accessor: (row) =>
        row.evidenceDocId ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
            <FileCheck2 size={14} />
            Attached
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
            <FileX2 size={14} />
            Not attached
          </span>
        ),
    },
    {
      header: 'Result',
      accessor: (row) => (
        <Badge
          status={RESULT[row.result].label}
          variant={RESULT[row.result].variant}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader path="eligibility" />

      <div className={`card border p-5 ${verdict.style}`}>
        <div className="flex items-start gap-3">
          <VerdictIcon size={25} className="mt-0.5 shrink-0" />

          <div>
            <h2 className="text-lg font-semibold">
              {verdict.title}
            </h2>

            <p className="mt-1 text-sm opacity-90">
              {verdict.description}
            </p>

            {!loading && !error && rows.length > 0 && (
              <p className="mt-2 text-xs opacity-75">
                Based on {rows.length} listed eligibility criteria.
                Final eligibility requires verification of the supporting documents.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Meets"
          value={meets}
          icon={CheckCircle2}
          accent="teal"
        />

        <StatCard
          label="Does not meet"
          value={doesNotMeet}
          icon={XCircle}
          accent="rose"
        />

        <StatCard
          label="Needs review"
          value={needsReview}
          icon={HelpCircle}
          accent="amber"
        />
      </div>

      <div className="card p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-gray-900">
            Eligibility criteria
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Compare tender requirements with the available company information.
          </p>
        </div>

        {error ? (
          <div className="py-8 text-center text-sm text-red-600">
            {error}
          </div>
        ) : loading ? (
          <div className="py-8 text-center text-sm text-gray-500">
            Loading eligibility criteria...
          </div>
        ) : (
          <Table
            columns={columns}
            data={rows}
            keyExtractor={(row) => row.id}
            emptyMessage="No eligibility criteria found for this tender."
          />
        )}
      </div>

      <p className="text-xs text-gray-400">
        Demo note: Eligibility results and evidence references use sample
        data. Actual document verification and eligibility assessment
        require backend integration.
      </p>
    </div>
  );
}
