
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  AlertTriangle,
  Bell,
  Mail,
} from 'lucide-react';

import { Button, Modal } from '../../../components/ui';
import { PageHeader } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import {
  decideSignOff,
  getSignOff,
  getRedFlags,
  getChecklist,
} from '../api';

import type {
  SignOffStep,
  RedFlag,
  ChecklistItem,
} from '../types';

import { fmtDate } from '../format';

export default function SignOffPage() {
  const { tender } = useTender();

  const [steps, setSteps] = useState<SignOffStep[]>([]);
  const [flags, setFlags] = useState<RedFlag[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);

  const [checksLoading, setChecksLoading] = useState(true);

  const [deciding, setDeciding] = useState<{
    step: SignOffStep;
    state: 'approved' | 'rejected';
  } | null>(null);

  const [remark, setRemark] = useState('');
  const [notification, setNotification] = useState('');

  // Load sign-off and approval requirements
  useEffect(() => {
    if (!tender) return;

    setChecksLoading(true);

    Promise.all([
      getSignOff(tender.id),
      getRedFlags(tender.id),
      getChecklist(tender.id),
    ])
      .then(([signOffData, flagData, checklistData]) => {
        setSteps(signOffData);
        setFlags(flagData);
        setChecklist(checklistData);
      })
      .finally(() => {
        setChecksLoading(false);
      });
  }, [tender]);

  // Find the first waiting approval step
  const current = steps.find((s) => s.state === 'waiting');

  // Approval blockers
  const highFlags = flags.filter(
    (f) => f.severity === 'high' && !f.resolved
  );

  const pendingMandatory = checklist.filter(
    (c) => c.mandatory && c.status !== 'verified'
  );

  const approvalBlocked =
    checksLoading ||
    highFlags.length > 0 ||
    pendingMandatory.length > 0;

  // Approve or reject
  const decide = async () => {
    if (!deciding) return;

    // Prevent approval when requirements are incomplete
    if (deciding.state === 'approved' && approvalBlocked) {
      return;
    }

    const saved = await decideSignOff(
      deciding.step.id,
      deciding.state,
      remark
    );

    setSteps((all) =>
      all.map((x) => (x.id === saved.id ? saved : x))
    );

    // Simulated next-person notification
    if (deciding.state === 'approved') {
      const nextStep = steps.find(
        (s) =>
          s.order > deciding.step.order &&
          s.state === 'waiting'
      );

      if (nextStep) {
        setNotification(
          `Approval completed. ${nextStep.role} is notified for the next step.`
        );
      } else {
        setNotification(
          'All approval steps have been completed.'
        );
      }
    } else {
      setNotification(
        'The sign-off step was sent back.'
      );
    }

    setDeciding(null);
    setRemark('');
  };

  return (
    <div className="space-y-5">
      <PageHeader path="sign-off" />

      {/* Approval requirements */}
      <div className="card p-4 space-y-3">
        <h3 className="font-semibold text-gray-900">
          Approval Requirements
        </h3>

        {checksLoading ? (
          <p className="text-sm text-gray-500">
            Checking approval requirements...
          </p>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm">
              {highFlags.length === 0 ? (
                <CheckCircle2
                  size={18}
                  className="text-success-600"
                />
              ) : (
                <AlertTriangle
                  size={18}
                  className="text-danger-600"
                />
              )}

              <span>
                {highFlags.length} open HIGH red flag(s)
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              {pendingMandatory.length === 0 ? (
                <CheckCircle2
                  size={18}
                  className="text-success-600"
                />
              ) : (
                <AlertTriangle
                  size={18}
                  className="text-danger-600"
                />
              )}

              <span>
                {pendingMandatory.length} mandatory checklist
                item(s) not verified
              </span>
            </div>
          </>
        )}

        {approvalBlocked && !checksLoading && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3">
            <p className="text-sm font-semibold text-red-700">
              Approval blocked
            </p>
            <p className="text-xs text-red-600 mt-1">
              Resolve all HIGH red flags and verify all
              mandatory checklist items before approving.
            </p>
          </div>
        )}
      </div>

      {/* Notification */}
      {notification && (
        <div className="card p-4 border border-blue-200 bg-blue-50">
          <div className="flex items-start gap-3">
            <Bell
              size={20}
              className="text-blue-600 mt-1"
            />

            <div className="flex-1">
              <p className="font-semibold text-blue-900">
                Notification
              </p>

              <p className="text-sm text-blue-800 mt-1">
                {notification}
              </p>

              <div className="flex items-center gap-2 mt-2 text-xs text-blue-700">
                <Bell size={14} />
                Portal notification simulated
                <Mail size={14} className="ml-2" />
                Email notification simulated
              </div>
            </div>

            <button
              onClick={() => setNotification('')}
              className="text-blue-600 text-sm"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Sign-off timeline */}
      <div className="card p-5">
        <h3 className="font-semibold text-gray-900 mb-4">
          Approval Workflow
        </h3>

        {steps.length === 0 ? (
          <p className="text-sm text-gray-500">
            No sign-off steps available.
          </p>
        ) : (
          <ol className="space-y-5">
            {steps.map((s) => (
              <li
                key={s.id}
                className="flex items-start gap-3"
              >
                {s.state === 'approved' ? (
                  <CheckCircle2
                    className="text-success-600"
                    size={22}
                  />
                ) : s.state === 'rejected' ? (
                  <XCircle
                    className="text-danger-600"
                    size={22}
                  />
                ) : (
                  <Clock
                    className={
                      s.id === current?.id
                        ? 'text-primary-600'
                        : 'text-gray-300'
                    }
                    size={22}
                  />
                )}

                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {s.order}. {s.role}
                  </p>

                  <p className="text-xs text-gray-500">
                    {s.state === 'waiting'
                      ? s.id === current?.id
                        ? 'Waiting for this step'
                        : 'Not reached yet'
                      : `${s.state} · ${fmtDate(s.at)}${
                          s.remark ? ` · "${s.remark}"` : ''
                        }`}
                  </p>

                  {s.id === current?.id && (
                    <p className="text-xs text-primary-700 mt-1">
                      Current approver role: {s.role}
                    </p>
                  )}
                </div>

                {s.id === current?.id && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        setDeciding({
                          step: s,
                          state: 'rejected',
                        })
                      }
                    >
                      Send back
                    </Button>

                    <Button
                      size="sm"
                      disabled={approvalBlocked}
                      onClick={() =>
                        setDeciding({
                          step: s,
                          state: 'approved',
                        })
                      }
                    >
                      Approve
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Confirmation modal */}
      <Modal
        open={!!deciding}
        onClose={() => setDeciding(null)}
        title={
          deciding?.state === 'approved'
            ? 'Approve'
            : 'Send back'
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeciding(null)}
            >
              Cancel
            </Button>

            <Button
              disabled={
                deciding?.state === 'approved' &&
                approvalBlocked
              }
              onClick={decide}
            >
              Confirm
            </Button>
          </>
        }
      >
        <label className="label">Remark</label>

        <textarea
          className="input min-h-24"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          placeholder="Optional"
        />
      </Modal>

      <p className="text-xs text-gray-500">
        Demo mode: Portal identity, role-based permissions,
        bell notifications and email delivery require
        integration with the live portal.
      </p>
    </div>
  );
}
