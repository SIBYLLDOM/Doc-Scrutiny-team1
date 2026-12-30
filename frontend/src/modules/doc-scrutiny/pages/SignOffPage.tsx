import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Button, Modal } from '../../../components/ui';
import { PageHeader, TodoNote } from '../components/PageHeader';
import { useTender } from '../components/TenderContext';
import { decideSignOff, getSignOff } from '../api';
import type { SignOffStep } from '../types';
import { fmtDate } from '../format';

export default function SignOffPage() {
  const { tender } = useTender();
  const [steps, setSteps] = useState<SignOffStep[]>([]);
  const [deciding, setDeciding] = useState<{ step: SignOffStep; state: 'approved' | 'rejected' } | null>(null);
  const [remark, setRemark] = useState('');
  useEffect(() => { if (tender) getSignOff(tender.id).then(setSteps); }, [tender]);

  // Only the first step still waiting can act.
  const current = steps.find((s) => s.state === 'waiting');
  const decide = async () => {
    if (!deciding) return;
    const saved = await decideSignOff(deciding.step.id, deciding.state, remark);
    setSteps((all) => all.map((x) => (x.id === saved.id ? saved : x)));
    setDeciding(null); setRemark('');
  };

  return (
    <div className="space-y-5">
      <PageHeader path="sign-off" />
      <div className="card p-5">
        <ol className="space-y-4">
          {steps.map((s) => (
            <li key={s.id} className="flex items-start gap-3">
              {s.state === 'approved' ? <CheckCircle2 className="text-success-600" size={22} />
                : s.state === 'rejected' ? <XCircle className="text-danger-600" size={22} />
                : <Clock className={s.id === current?.id ? 'text-primary-600' : 'text-gray-300'} size={22} />}
              <div className="flex-1">
                <p className="font-semibold text-gray-900">{s.order}. {s.role} <span className="font-normal text-gray-500">- {s.person}</span></p>
                <p className="text-xs text-gray-500">{s.state === 'waiting' ? (s.id === current?.id ? 'Waiting for this step' : 'Not reached yet') : `${s.state} · ${fmtDate(s.at)}${s.remark ? ` · "${s.remark}"` : ''}`}</p>
              </div>
              {s.id === current?.id && (
                <div className="flex gap-2">
                  <Button size="sm" variant="danger" onClick={() => setDeciding({ step: s, state: 'rejected' })}>Send back</Button>
                  <Button size="sm" onClick={() => setDeciding({ step: s, state: 'approved' })}>Approve</Button>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
      <TodoNote items={[
        'Block Approve while there are open HIGH red flags or mandatory checklist items not verified.',
        'In the portal, the approver is the logged-in user - use the portal role, not a free-text name.',
        'Notify the next person (bell + mail) when a step is approved.',
      ]} />
      <Modal open={!!deciding} onClose={() => setDeciding(null)} title={deciding?.state === 'approved' ? 'Approve' : 'Send back'}
        footer={<><Button variant="secondary" onClick={() => setDeciding(null)}>Cancel</Button><Button onClick={decide}>Confirm</Button></>}>
        <label className="label">Remark</label>
        <textarea className="input min-h-24" value={remark} onChange={(e) => setRemark(e.target.value)} placeholder="Optional" />
      </Modal>
    </div>
  );
}
