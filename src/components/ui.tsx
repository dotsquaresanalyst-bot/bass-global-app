import { useEffect, useId, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CompStatus, ReportStatus } from '../data/types';
import { compLabel, statusLabel } from '../data/mock';

/* ---------- Brand ---------- */

/** Placeholder mark. Replace with BASS Global's official logo before release. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="logo-mark">
      <rect width="64" height="64" rx="18" fill="var(--navy-900)" />
      <path
        d="M32 11 49 17.5v13.2c0 11-7.2 19.4-17 22.3-9.8-2.9-17-11.3-17-22.3V17.5z"
        fill="none"
        stroke="var(--teal-400)"
        strokeWidth="3.6"
        strokeLinejoin="round"
      />
      <path d="M24.5 32.5 30 38l10-10.5" fill="none" stroke="#fff" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className={`wordmark ${light ? 'is-light' : ''}`}>
      BASS <b>Global</b>
    </span>
  );
}

/* ---------- Top bar ---------- */

export function TopBar({
  title,
  onBack,
  onClose,
  right,
  tone = 'light',
}: {
  title?: string;
  onBack?: () => void;
  onClose?: () => void;
  right?: ReactNode;
  tone?: 'light' | 'navy';
}) {
  return (
    <header className={`topbar tone-${tone}`}>
      <div className="topbar-side">
        {onBack && (
          <button className="icon-btn" onClick={onBack} aria-label="Back">
            <ChevronLeft size={26} aria-hidden="true" />
          </button>
        )}
        {onClose && (
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={24} aria-hidden="true" />
          </button>
        )}
      </div>
      {title && <h1 className="topbar-title">{title}</h1>}
      <div className="topbar-side right">{right}</div>
    </header>
  );
}

/* ---------- Buttons ---------- */

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'navy';
  icon?: LucideIcon;
  trailing?: LucideIcon;
  block?: boolean;
  loading?: boolean;
};

export function Button({ variant = 'primary', icon: Icon, trailing: Trail, block, loading, children, className = '', ...rest }: BtnProps) {
  return (
    <button
      className={`btn btn-${variant} ${block ? 'btn-block' : ''} ${className}`}
      aria-busy={loading || undefined}
      {...rest}
      disabled={rest.disabled || loading}
    >
      {loading ? <span className="spinner" aria-hidden="true" /> : Icon && <Icon size={20} aria-hidden="true" />}
      <span>{children}</span>
      {Trail && !loading && <Trail size={20} aria-hidden="true" />}
    </button>
  );
}

/* ---------- Status pills ---------- */

const STATUS_TONE: Record<ReportStatus, string> = {
  submitted: 'neutral',
  review: 'info',
  referred: 'teal',
  response: 'teal',
  pending: 'amber',
  closed: 'muted',
};

export function StatusPill({ status }: { status: ReportStatus }) {
  return (
    <span className={`pill tone-${STATUS_TONE[status]}`}>
      <span className="pill-dot" aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}

const COMP_TONE: Record<CompStatus, string> = {
  not_eligible: 'muted',
  pending_verification: 'info',
  awaiting_approval: 'amber',
  approved: 'teal',
  processing: 'info',
  paid: 'success',
};

export function CompPill({ status }: { status: CompStatus }) {
  return (
    <span className={`pill tone-${COMP_TONE[status]}`}>
      <span className="pill-dot" aria-hidden="true" />
      {compLabel(status)}
    </span>
  );
}

/* ---------- Case slip (signature) ---------- */

export function CaseSlip({ top, bottom, tone = 'paper' }: { top: ReactNode; bottom?: ReactNode; tone?: 'paper' | 'navy' }) {
  return (
    <div className={`slip slip-${tone}`}>
      <div className="slip-top">{top}</div>
      {bottom && (
        <>
          <div className="slip-perf" aria-hidden="true" />
          <div className="slip-bottom">{bottom}</div>
        </>
      )}
    </div>
  );
}

/* ---------- Lists ---------- */

export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="list-group">
      {title && <h2 className="list-title">{title}</h2>}
      <div className="list-card">{children}</div>
    </section>
  );
}

export function ListRow({
  icon: Icon,
  title,
  subtitle,
  onClick,
  right,
  tone,
  chevron = true,
}: {
  icon?: LucideIcon;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  right?: ReactNode;
  tone?: 'danger' | 'teal';
  chevron?: boolean;
}) {
  const content = (
    <>
      {Icon && (
        <span className={`row-icon ${tone ? `tone-${tone}` : ''}`}>
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <span className="row-text">
        <span className={`row-title ${tone === 'danger' ? 'is-danger' : ''}`}>{title}</span>
        {subtitle && <span className="row-sub">{subtitle}</span>}
      </span>
      {right}
      {onClick && chevron && <ChevronRight className="row-chev" size={20} aria-hidden="true" />}
    </>
  );
  return onClick ? (
    <button className="list-row" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="list-row">{content}</div>
  );
}

/* ---------- Form ---------- */

export function Field({
  label,
  hint,
  error,
  optional,
  children,
  id,
}: {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode;
  id?: string;
}) {
  const auto = useId();
  const fid = id ?? auto;
  const hid = hint ? `${fid}-hint` : undefined;
  const eid = error ? `${fid}-err` : undefined;
  const describedBy = [hid, eid].filter(Boolean).join(' ') || undefined;
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={fid} className="field-label">
        {label}
        {optional && <span className="field-opt">Optional</span>}
      </label>
      {hint && (
        <p className="field-hint" id={hid}>
          {hint}
        </p>
      )}
      {children({ id: fid, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error && (
        <p className="field-error" id={eid} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`toggle ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-knob" />
    </button>
  );
}

/* ---------- Sheet ---------- */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-layer">
      <div className="sheet-scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <div className="sheet-grab" aria-hidden="true" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

/* ---------- Misc ---------- */

export function Notice({
  icon: Icon,
  tone = 'info',
  title,
  children,
}: {
  icon: LucideIcon;
  tone?: 'info' | 'alert' | 'teal';
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={`notice notice-${tone}`}>
      <Icon size={20} aria-hidden="true" className="notice-icon" />
      <div>
        {title && <p className="notice-title">{title}</p>}
        <div className="notice-body">{children}</div>
      </div>
    </div>
  );
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function relTime(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} d ago`;
  return fmtDate(iso);
}
