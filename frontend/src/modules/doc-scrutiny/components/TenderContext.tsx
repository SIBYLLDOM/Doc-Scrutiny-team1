import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { listTenders } from '../api';
import type { Tender } from '../types';

// Which tender the user is scrutinising. Shared by all 8 pages so switching page keeps the tender.
// In the portal the tender will usually come from the workspace the user opened it from -
// keep pages reading it ONLY through useTender() so that change happens in one place.

interface Ctx { tenders: Tender[]; tender: Tender | null; setTenderId: (id: string) => void; loading: boolean }
const TenderCtx = createContext<Ctx | null>(null);

export function TenderProvider({ children }: { children: ReactNode }) {
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [tenderId, setTenderId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTenders()
      .then((t) => { setTenders(t); setTenderId((cur) => cur || t[0]?.id || ''); })
      .finally(() => setLoading(false));
  }, []);

  const tender = tenders.find((t) => t.id === tenderId) ?? null;
  return <TenderCtx.Provider value={{ tenders, tender, setTenderId, loading }}>{children}</TenderCtx.Provider>;
}

export function useTender() {
  const c = useContext(TenderCtx);
  if (!c) throw new Error('useTender must be used inside <TenderProvider>');
  return c;
}
