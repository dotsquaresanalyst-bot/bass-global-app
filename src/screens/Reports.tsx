import { useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  EyeOff,
  FileText,
  Globe2,
  HandCoins,
  Lock,
  Paperclip,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { Button, CompPill, Field, Notice, StatusPill, TopBar, fmtDate, fmtDateTime, relTime } from '../components/ui';
import { useApp, userLabel } from '../state/store';
import { useNav } from '../state/nav';
import { REPORT_STATUSES, compLabel, typeLabel } from '../data/mock';
import type { Report } from '../data/types';

export function ReportCard({ r, onClick }: { r: Report; onClick: () => void }) {
  return (
    <button className="report-card" onClick={onClick}>
      <span className="rc-top">
        <span className="ref">{r.ref}</span>
        <StatusPill status={r.status} />
      </span>
      <span className="rc-type">{typeLabel(r.type)}</span>
      <span className="rc-meta">
        <span><Globe2 size={14} aria-hidden="true" /> {r.country}</span>
        <span><CalendarDays size={14} aria-hidden="true" /> {fmtDate(r.submittedAt)}</span>
      </span>
      <ChevronRight className="rc-chev" size={20} aria-hidden="true" />
    </button>
  );
}

export function MyReports() {
  const { push } = useNav();
  const { reports } = useApp();
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');
  const list = reports.filter((r) => (filter === 'all' ? true : filter === 'open' ? r.status !== 'closed' : r.status === 'closed'));

  return (
    <div className="screen has-tabs">
      <TopBar
        title="My reports"
        right={
          <button className="icon-btn" aria-label="Track a report" onClick={() => push('track')}>
            <Search size={22} aria-hidden="true" />
          </button>
        }
      />
      <div className="scroll pad">
        <div className="segmented" role="tablist" aria-label="Filter reports">
          {(['all', 'open', 'closed'] as const).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'is-on' : ''} onClick={() => setFilter(f)}>
              {f === 'all' ? `All (${reports.length})` : f === 'open' ? 'In progress' : 'Closed'}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="empty">
            <FileText size={32} aria-hidden="true" />
            <h2>{reports.length ? 'Nothing here' : 'No reports yet'}</h2>
            <p>
              {reports.length
                ? 'No reports match this filter.'
                : 'Reports you submit are listed here, with their status. Only you can see this list.'}
            </p>
            {!reports.length && (
              <Button icon={Plus} onClick={() => push('report')}>
                Submit a report
              </Button>
            )}
          </div>
        ) : (
          <div className="stack-12">
            {list.map((r) => (
              <ReportCard key={r.ref} r={r} onClick={() => push('detail', { ref: r.ref })} />
            ))}
          </div>
        )}
        <p className="fine center mt-16">
          <Lock size={14} aria-hidden="true" /> Linked to your anonymous ID only.
        </p>
      </div>
    </div>
  );
}

export function ReportDetail() {
  const { current, back, push } = useNav();
  const { reports, notifications } = useApp();
  const r = reports.find((x) => x.ref === current.params?.ref);

  if (!r)
    return (
      <div className="screen">
        <TopBar title="Report" onBack={back} />
        <div className="empty">
          <h2>Report not found</h2>
          <p>It may belong to a different reporter ID.</p>
        </div>
      </div>
    );

  const reached = new Map(r.history.map((h) => [h.status, h]));
  const currentIdx = REPORT_STATUSES.findIndex((s) => s.id === r.status);
  const related = notifications.filter((n) => n.ref === r.ref).slice(0, 4);

  return (
    <div className="screen">
      <TopBar title="Report details" onBack={back} />
      <div className="scroll pad">
        <section className="detail-head">
          <span className="ref big">{r.ref}</span>
          <StatusPill status={r.status} />
          <p className="detail-explain">{REPORT_STATUSES[currentIdx].explain}</p>
        </section>

        <dl className="facts">
          <div><dt>Category</dt><dd>{typeLabel(r.type)}</dd></div>
          <div><dt>General location</dt><dd>{r.region}, {r.country}</dd></div>
          <div><dt>Submitted</dt><dd>{fmtDateTime(r.submittedAt)}</dd></div>
          <div><dt>Evidence</dt><dd><Paperclip size={14} aria-hidden="true" /> {r.evidenceCount} file{r.evidenceCount === 1 ? '' : 's'}</dd></div>
        </dl>

        <section className="timeline-sec">
          <h2 className="list-title">Status history</h2>
          <ol className="stopline">
            {REPORT_STATUSES.map((s, i) => {
              const h = reached.get(s.id);
              const state = i < currentIdx ? 'past' : i === currentIdx ? 'now' : 'future';
              return (
                <li key={s.id} className={`stop is-${state}`} aria-current={state === 'now' ? 'step' : undefined}>
                  <span className="stop-dot" aria-hidden="true" />
                  <div className="stop-text">
                    <span className="stop-title">{s.label}</span>
                    {h ? (
                      <span className="stop-meta">{fmtDateTime(h.at)} · {h.note}</span>
                    ) : (
                      <span className="stop-meta">Not reached yet</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <button className="comp-link" onClick={() => push('compDetail', { ref: r.ref })}>
          <HandCoins size={22} aria-hidden="true" />
          <span>
            <span className="cl-title">Compensation</span>
            <span className="cl-sub">{compLabel(r.compensation)}</span>
          </span>
          <ChevronRight size={20} aria-hidden="true" />
        </button>

        {related.length > 0 && (
          <section>
            <h2 className="list-title">Notifications</h2>
            <ul className="mini-notifs">
              {related.map((n) => (
                <li key={n.id}>
                  <Bell size={16} aria-hidden="true" />
                  <span>
                    <b>{n.title}</b> · {relTime(n.at)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Notice icon={EyeOff} tone="info" title="Why some details are hidden">
          To protect the people involved, investigation details, exact locations and the identities of anyone
          affected are never shown in the app.
        </Notice>
      </div>
    </div>
  );
}

export function TrackReport() {
  const { back, push } = useNav();
  const { reports } = useApp();
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const find = () => {
    const v = q.trim().toUpperCase();
    if (!/^BASS-\d{4}-\d{5}$/.test(v)) {
      setError('Use the format BASS-2026-00125.');
      return;
    }
    const r = reports.find((x) => x.ref === v);
    if (!r) {
      setError('No report with that reference is linked to your reporter ID.');
      return;
    }
    setError('');
    push('detail', { ref: r.ref });
  };

  return (
    <div className="screen">
      <TopBar title="Track a report" onBack={back} />
      <div className="scroll pad">
        <p className="lede">Enter the reference you received after submitting. You can only track reports linked to your reporter ID.</p>
        <form className="stack-16" onSubmit={(e) => { e.preventDefault(); find(); }}>
          <Field label="Report reference" error={error || undefined}>
            {(p) => (
              <input
                className="input mono"
                placeholder="BASS-2026-00125"
                autoCapitalize="characters"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                {...p}
              />
            )}
          </Field>
          <Button block icon={Search} type="submit">Find report</Button>
        </form>
        {reports.length > 0 && (
          <section className="mt-24">
            <h2 className="list-title">Your recent references</h2>
            <div className="chips-row">
              {reports.slice(0, 4).map((r) => (
                <button key={r.ref} className="chip mono" onClick={() => { setQ(r.ref); setError(''); }}>{r.ref}</button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

const COMP_STEPS = [
  { key: 'eligibility', label: 'Eligibility' },
  { key: 'verification', label: 'Verification' },
  { key: 'approval', label: 'Approval' },
  { key: 'payment', label: 'Payment' },
];

function compStages(r: Report) {
  const c = r.compensation;
  const map: Record<string, [string, string, string, string]> = {
    not_eligible: ['Not yet eligible', 'Not started', 'Not started', 'Not started'],
    pending_verification: ['Eligible for review', 'Pending verification', 'Not started', 'Not started'],
    awaiting_approval: ['Eligible for review', 'Verified', 'Awaiting approval', 'Not started'],
    approved: ['Eligible', 'Verified', 'Approved', 'Payment details needed'],
    processing: ['Eligible', 'Verified', 'Approved', 'Payment processing'],
    paid: ['Eligible', 'Verified', 'Approved', 'Paid'],
  };
  const doneCount = { not_eligible: 0, pending_verification: 1, awaiting_approval: 2, approved: 3, processing: 3, paid: 4 }[c];
  return map[c].map((v, i) => ({ ...COMP_STEPS[i], value: v, state: i < doneCount ? 'done' : i === doneCount ? 'now' : 'future' }));
}

export function Compensation() {
  const { back, push } = useNav();
  const { reports } = useApp();
  return (
    <div className="screen">
      <TopBar title="Compensation" onBack={back} />
      <div className="scroll pad">
        <Notice icon={ShieldCheck} tone="teal" title="Compensation is not automatic">
          Submitting a report does not guarantee compensation. Each report is assessed against BASS Global's
          verification and approval criteria, and only some qualify.
        </Notice>

        <h2 className="list-title mt-24">Your reports</h2>
        {reports.length === 0 ? (
          <div className="empty small">
            <HandCoins size={28} aria-hidden="true" />
            <p>You have no reports yet. Compensation status will show here once a report has been reviewed.</p>
          </div>
        ) : (
          <div className="stack-12">
            {reports.map((r) => (
              <button key={r.ref} className="comp-card" onClick={() => push('compDetail', { ref: r.ref })}>
                <span className="rc-top">
                  <span className="ref">{r.ref}</span>
                  <CompPill status={r.compensation} />
                </span>
                <span className="rc-type">{typeLabel(r.type)}</span>
                <span className="comp-track" aria-hidden="true">
                  {compStages(r).map((s) => (
                    <span key={s.key} className={`ct is-${s.state}`} />
                  ))}
                </span>
                {r.compensation === 'approved' && !r.paymentRequested && (
                  <span className="comp-cta">Action needed: provide payment details</span>
                )}
              </button>
            ))}
          </div>
        )}

        <section className="mt-24">
          <h2 className="list-title">How it works</h2>
          <ol className="mini-steps">
            <li><b>Not yet eligible.</b> The report is still being handled.</li>
            <li><b>Pending verification.</b> The case team checks the report against the criteria.</li>
            <li><b>Awaiting approval.</b> An approval panel makes the decision.</li>
            <li><b>Approved.</b> You'll be asked for payment details through a separate, secure process.</li>
            <li><b>Payment processing, then Paid.</b></li>
          </ol>
        </section>
      </div>
    </div>
  );
}

export function CompensationDetail() {
  const { current, back, push } = useNav();
  const { reports } = useApp();
  const r = reports.find((x) => x.ref === current.params?.ref);
  if (!r) return null;
  const stages = compStages(r);
  return (
    <div className="screen">
      <TopBar title="Compensation status" onBack={back} />
      <div className="scroll pad">
        <section className="detail-head">
          <span className="ref big">{r.ref}</span>
          <CompPill status={r.compensation} />
        </section>

        <dl className="facts">
          {stages.map((s) => (
            <div key={s.key} className={`stage is-${s.state}`}>
              <dt>{s.label}</dt>
              <dd>
                {s.state === 'done' && <Check size={16} aria-hidden="true" />}
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        {r.compensation === 'approved' && !r.paymentRequested && (
          <div className="action-card">
            <h2>Provide payment details</h2>
            <p>Your compensation was approved. To protect you, payment details are collected through a separate secure process, not in this report.</p>
            <Button block icon={Lock} onClick={() => push('payment', { ref: r.ref })}>Start secure process</Button>
          </div>
        )}

        {r.compHistory.length > 0 && (
          <section className="mt-24">
            <h2 className="list-title">History</h2>
            <ul className="mini-notifs">
              {[...r.compHistory].reverse().map((h, i) => (
                <li key={i}>
                  <HandCoins size={16} aria-hidden="true" />
                  <span><b>{compLabel(h.status)}</b> · {fmtDate(h.at)} · {h.note}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="fine mt-24">Decisions follow BASS Global's verification and approval criteria. Questions? Contact support from your Profile.</p>
      </div>
    </div>
  );
}

export function Payment() {
  const { current, back, reset, push } = useNav();
  const { requestPayment, userId } = useApp();
  const ref = current.params?.ref ?? '';
  const [method, setMethod] = useState<'bank' | 'mobile'>('bank');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  if (sent)
    return (
      <div className="screen confirm">
        <div className="scroll pad">
          <div className="confirm-head">
            <span className="badge-ok big"><ShieldCheck size={34} aria-hidden="true" /></span>
            <h1>Secure request sent</h1>
            <p>A BASS Global case officer will send a one-time secure link to this app within 2 working days. Enter your details only through that link.</p>
          </div>
          <Notice icon={Lock} tone="alert" title="Stay alert to scams">
            BASS Global will never ask for payment details by SMS, email, social media or phone call.
          </Notice>
        </div>
        <div className="footer-bar stack">
          <Button block onClick={() => { reset('home'); push('compensation'); }}>Back to compensation</Button>
        </div>
      </div>
    );

  return (
    <div className="screen">
      <TopBar title="Secure payment details" onBack={back} />
      <div className="scroll pad">
        <span className="proto-flag">Prototype placeholder · no real payments</span>
        <p className="lede mt-16">For {ref}. Payment details are kept separate from your report, so your report stays anonymous.</p>

        <ol className="mini-steps">
          <li><b>Choose how you'd like to be paid.</b></li>
          <li><b>Confirm your identity</b> with a case officer. This is the only time personal details are needed.</li>
          <li><b>Enter details through a one-time secure link.</b> They are encrypted and deleted after payment.</li>
        </ol>

        <h2 className="list-title mt-24">Payment method</h2>
        <div className="choice-list" role="radiogroup" aria-label="Payment method">
          {[
            { id: 'bank' as const, title: 'Bank transfer', hint: 'To an account in your name.' },
            { id: 'mobile' as const, title: 'Mobile money', hint: 'Where available in your country.' },
          ].map((m) => (
            <button key={m.id} role="radio" aria-checked={method === m.id} className={`choice ${method === m.id ? 'is-on' : ''}`} onClick={() => setMethod(m.id)}>
              <span className="choice-text">
                <span className="choice-title">{m.title}</span>
                <span className="choice-hint">{m.hint}</span>
              </span>
              <span className="radio" aria-hidden="true">{method === m.id && <ShieldCheck size={16} />}</span>
            </button>
          ))}
        </div>
        <p className="fine mt-16">Request linked to {userLabel(userId)}. Nothing you enter here is sent anywhere in this prototype.</p>
      </div>
      <div className="footer-bar">
        <Button
          block
          icon={Lock}
          loading={loading}
          onClick={() => {
            setLoading(true);
            window.setTimeout(() => {
              requestPayment(ref);
              setLoading(false);
              setSent(true);
            }, 1100);
          }}
        >
          Request secure link
        </Button>
      </div>
    </div>
  );
}
