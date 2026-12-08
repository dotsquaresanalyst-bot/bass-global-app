import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { AppNotification, CompStatus, Draft, Report, ReportStatus, Settings } from '../data/types';
import {
  DEMO_ACCOUNT,
  compLabel,
  defaultSettings,
  demoNotifications,
  demoReports,
  emptyDraft,
  statusLabel,
} from '../data/mock';

const KEY = 'bass-prototype-v1';

export interface PersistedState {
  userId: number | null;
  recoveryKey: string;
  reports: Report[];
  notifications: AppNotification[];
  settings: Settings;
  nextRef: number;
  draft: Draft;
}

const initial = (): PersistedState => ({
  userId: null,
  recoveryKey: '',
  reports: [],
  notifications: [],
  settings: defaultSettings,
  nextRef: 125,
  draft: emptyDraft(),
});

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...initial(), ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return initial();
}

const WORDS = ['AMBER', 'CEDAR', 'HARBOR', 'MAPLE', 'RIVER', 'SAGE', 'STONE', 'TIDE', 'WILLOW', 'ORBIT'];
const pick = () => WORDS[Math.floor(Math.random() * WORDS.length)];
const makeKey = () => `${pick()}-${pick()}-${1000 + Math.floor(Math.random() * 9000)}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

export const formatRef = (n: number) => `BASS-${new Date().getFullYear()}-${String(n).padStart(5, '0')}`;

const ORDER: ReportStatus[] = ['submitted', 'review', 'referred', 'response', 'pending', 'closed'];
const COMP_ORDER: CompStatus[] = [
  'not_eligible',
  'pending_verification',
  'awaiting_approval',
  'approved',
  'processing',
  'paid',
];

interface Ctx extends PersistedState {
  toast: string | null;
  showToast: (m: string) => void;
  createAnonymous: () => void;
  restore: (id: string, key: string) => boolean;
  updateDraft: (patch: Partial<Draft>) => void;
  resetDraft: () => void;
  submitDraft: () => Report;
  markRead: (id?: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  requestPayment: (ref: string) => void;
  clearSession: () => void;
  advanceLatest: () => string;
  requestInfo: () => void;
}

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const notify = useCallback((n: Omit<AppNotification, 'id' | 'at' | 'read'>) => {
    setState((s) => ({
      ...s,
      notifications: [{ ...n, id: uid(), at: now(), read: false }, ...s.notifications],
    }));
  }, []);

  const createAnonymous = useCallback(() => {
    setState((s) => ({
      ...initial(),
      settings: s.settings,
      userId: 1000 + Math.floor(Math.random() * 9000),
      recoveryKey: makeKey(),
    }));
  }, []);

  const restore = useCallback((id: string, key: string) => {
    const cleanId = id.replace(/[^0-9]/g, '');
    if (Number(cleanId) !== DEMO_ACCOUNT.id || key.trim().toUpperCase() !== DEMO_ACCOUNT.key) return false;
    setState((s) => ({
      ...initial(),
      settings: s.settings,
      userId: DEMO_ACCOUNT.id,
      recoveryKey: DEMO_ACCOUNT.key,
      reports: demoReports(),
      notifications: demoNotifications(),
      nextRef: 125,
    }));
    return true;
  }, []);

  const updateDraft = useCallback((patch: Partial<Draft>) => {
    setState((s) => ({ ...s, draft: { ...s.draft, ...patch } }));
  }, []);

  const resetDraft = useCallback(() => setState((s) => ({ ...s, draft: emptyDraft() })), []);

  const stateRef = useRef(state);
  stateRef.current = state;

  const submitDraft = useCallback(() => {
    const s = stateRef.current;
    const at = now();
    const report: Report = {
      ref: formatRef(s.nextRef),
      type: s.draft.type ?? 'other',
      country: s.draft.country || 'Not specified',
      region: s.draft.region || 'General area withheld',
      submittedAt: at,
      status: 'submitted',
      history: [{ status: 'submitted', at, note: 'Report received securely.' }],
      compensation: 'not_eligible',
      compHistory: [],
      evidenceCount: s.draft.evidence.filter((e) => e.state === 'done').length,
    };
    setState((p) => ({
      ...p,
      reports: [report, ...p.reports],
      nextRef: p.nextRef + 1,
      draft: emptyDraft(),
      notifications: [
        {
          id: uid(),
          kind: 'submitted',
          title: 'Report successfully submitted',
          body: `${report.ref} was encrypted and sent. Keep this reference safe.`,
          at,
          read: false,
          ref: report.ref,
        },
        ...p.notifications,
      ],
    }));
    // Simulated backend acknowledgement a few seconds later
    window.setTimeout(() => {
      notify({
        kind: 'received',
        title: 'Report received',
        body: `${report.ref} reached the BASS Global case team.`,
        ref: report.ref,
      });
    }, 7000);
    return report;
  }, [notify]);

  const markRead = useCallback((id?: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (!id || n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const requestPayment = useCallback(
    (ref: string) => {
      const at = now();
      setState((s) => ({
        ...s,
        reports: s.reports.map((r) =>
          r.ref === ref
            ? {
                ...r,
                paymentRequested: true,
                compensation: 'processing',
                compHistory: [
                  ...r.compHistory,
                  { status: 'processing', at, note: 'Secure payment details request sent.' },
                ],
              }
            : r,
        ),
      }));
      notify({
        kind: 'compensation',
        title: 'Compensation status updated',
        body: `${ref} is now Payment processing.`,
        ref,
      });
    },
    [notify],
  );

  const clearSession = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(initial());
  }, []);

  /** Presenter control: move the most recent open report one step forward. */
  const advanceLatest = useCallback(() => {
    const s = stateRef.current;
    const target = s.reports.find((r) => r.status !== 'closed');
    if (!target) return 'No open reports to advance.';
    const next = ORDER[ORDER.indexOf(target.status) + 1];
    const at = now();
    let compNext: CompStatus | null = null;
    if (next === 'response' && target.compensation === 'not_eligible') compNext = 'pending_verification';
    else if (next === 'pending' && target.compensation === 'pending_verification') compNext = 'awaiting_approval';
    else if (next === 'closed' && COMP_ORDER.indexOf(target.compensation) < 3) compNext = 'approved';
    setState((p) => ({
      ...p,
      reports: p.reports.map((r) =>
        r.ref === target.ref
          ? {
              ...r,
              status: next,
              history: [...r.history, { status: next, at, note: 'Updated by the case team.' }],
              ...(compNext
                ? {
                    compensation: compNext,
                    compHistory: [...r.compHistory, { status: compNext, at, note: 'Updated by the case team.' }],
                  }
                : {}),
            }
          : r,
      ),
    }));
    notify({
      kind: 'status',
      title: 'Status updated',
      body: `${target.ref} is now ${statusLabel(next)}.`,
      ref: target.ref,
    });
    if (compNext) {
      notify({
        kind: 'compensation',
        title: 'Compensation status updated',
        body: `${target.ref} is now ${compLabel(compNext)}.`,
        ref: target.ref,
      });
    }
    return `${target.ref} moved to ${statusLabel(next)}.`;
  }, [notify]);

  const requestInfo = useCallback(() => {
    const target = stateRef.current.reports[0];
    notify({
      kind: 'info',
      title: 'Additional information requested',
      body: target
        ? `The case team has a question about ${target.ref}. Answer only if it is safe to do so.`
        : 'The case team has a question. Answer only if it is safe to do so.',
      ref: target?.ref,
    });
  }, [notify]);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      toast,
      showToast,
      createAnonymous,
      restore,
      updateDraft,
      resetDraft,
      submitDraft,
      markRead,
      updateSettings,
      requestPayment,
      clearSession,
      advanceLatest,
      requestInfo,
    }),
    [state, toast, showToast, createAnonymous, restore, updateDraft, resetDraft, submitDraft, markRead, updateSettings, requestPayment, clearSession, advanceLatest, requestInfo],
  );

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const c = useContext(AppCtx);
  if (!c) throw new Error('useApp outside provider');
  return c;
}

export const userLabel = (id: number | null) => (id == null ? 'User' : `User #${id}`);
