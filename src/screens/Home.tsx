import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  FileText,
  HandCoins,
  Info,
  PhoneCall,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { TopBar, CaseSlip, ListGroup, ListRow, LogoMark, Sheet, StatusPill, Wordmark, relTime } from '../components/ui';
import { useApp, userLabel } from '../state/store';
import { useNav } from '../state/nav';
import { EMERGENCY_NUMBERS, typeLabel } from '../data/mock';

export function EmergencySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Get help now">
      <p className="sheet-lede">
        If someone is in immediate danger, call the police or emergency services where you are. Do not try to
        intervene yourself.
      </p>
      <ul className="emergency-list">
        {EMERGENCY_NUMBERS.map((e) => (
          <li key={e.place}>
            <span>{e.place}</span>
            <b>{e.numbers}</b>
          </li>
        ))}
      </ul>
      <p className="fine">Elsewhere, use your local emergency number. When you are safe, you can report here.</p>
    </Sheet>
  );
}

export function Home() {
  const { push } = useNav();
  const { userId, reports, notifications } = useApp();
  const [sos, setSos] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  const latest = reports[0];

  return (
    <div className="screen has-tabs">
      <div className="scroll">
        <header className="home-head">
          <div className="home-brand">
            <LogoMark size={36} />
            <Wordmark light />
          </div>
          <button
            className="icon-btn on-navy bell"
            onClick={() => push('notifications')}
            aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          >
            <Bell size={24} aria-hidden="true" />
            {unread > 0 && <span className="bell-badge">{unread}</span>}
          </button>
        </header>

        <div className="home-pass">
          <CaseSlip
            tone="navy"
            top={
              <div className="pass-row">
                <div>
                  <span className="slip-label">Reporter ID</span>
                  <span className="slip-mid">{userLabel(userId)}</span>
                </div>
                <span className="anon-tag">
                  <ShieldCheck size={16} aria-hidden="true" /> Anonymous
                </span>
              </div>
            }
          />
        </div>

        <div className="pad home-body">
          <button className="report-cta" onClick={() => push('report')}>
            <span className="report-cta-text">
              <span className="report-cta-title">Submit a new report</span>
              <span className="report-cta-sub">About 5 minutes. Anonymous by default.</span>
            </span>
            <span className="report-cta-go" aria-hidden="true">
              <ArrowRight size={24} />
            </span>
          </button>

          <button className="sos-strip" onClick={() => setSos(true)}>
            <PhoneCall size={20} aria-hidden="true" />
            <span>
              <b>Someone in danger right now?</b> Call local emergency services
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>

          {latest && (
            <section className="latest">
              <div className="section-head">
                <h2>Latest update</h2>
                <button className="text-btn" onClick={() => push('reports')}>
                  All reports
                </button>
              </div>
              <button className="latest-card" onClick={() => push('detail', { ref: latest.ref })}>
                <span className="latest-top">
                  <span className="ref">{latest.ref}</span>
                  <StatusPill status={latest.status} />
                </span>
                <span className="latest-sub">
                  {typeLabel(latest.type)} · {latest.country}
                </span>
                <span className="latest-time">
                  Updated {relTime(latest.history[latest.history.length - 1].at)}
                </span>
              </button>
            </section>
          )}

          <ListGroup title="Your reports">
            <ListRow icon={FileText} title="My reports" subtitle={`${reports.length} linked to your ID`} onClick={() => push('reports')} />
            <ListRow icon={Search} title="Track a report" subtitle="Look up a reference number" onClick={() => push('track')} />
            <ListRow icon={HandCoins} title="Compensation information" subtitle="Eligibility and payment status" onClick={() => push('compensation')} />
          </ListGroup>

          <ListGroup title="Stay safe">
            <ListRow icon={ShieldAlert} title="Safety guidelines" subtitle="What to do, and what not to do" onClick={() => push('safety')} />
            <ListRow icon={BookOpen} title="About BASS Global" subtitle="Who we are and how reports are handled" onClick={() => push('about')} />
          </ListGroup>
        </div>
      </div>
      <EmergencySheet open={sos} onClose={() => setSos(false)} />
    </div>
  );
}

export function Notifications() {
  const { back, push } = useNav();
  const { notifications, markRead, settings } = useApp();
  const ICON = { submitted: ShieldCheck, received: Info, status: FileText, info: ShieldAlert, compensation: HandCoins } as const;
  const today = notifications.filter((n) => Date.now() - new Date(n.at).getTime() < 86400000);
  const earlier = notifications.filter((n) => Date.now() - new Date(n.at).getTime() >= 86400000);

  const Group = ({ title, items }: { title: string; items: typeof notifications }) =>
    items.length ? (
      <section className="notif-group">
        <h2 className="list-title">{title}</h2>
        <ul className="notif-list">
          {items.map((n) => {
            const Icon = ICON[n.kind];
            return (
              <li key={n.id}>
                <button
                  className={`notif ${n.read ? '' : 'is-unread'} kind-${n.kind}`}
                  onClick={() => {
                    markRead(n.id);
                    if (n.ref) push('detail', { ref: n.ref });
                  }}
                >
                  <span className="notif-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="notif-text">
                    <span className="notif-title">
                      {n.title}
                      {!n.read && <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className="notif-body">{n.body}</span>
                    <span className="notif-time">{relTime(n.at)}</span>
                  </span>
                  {!n.read && <span className="unread-dot" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    ) : null;

  return (
    <div className="screen">
      <TopBarWithMark onBack={back} onMarkAll={() => markRead()} canMark={notifications.some((n) => !n.read)} />
      <div className="scroll pad">
        {settings.discreet && (
          <p className="fine center">Discreet mode is on: lock-screen alerts say only “You have an update”.</p>
        )}
        {notifications.length === 0 ? (
          <div className="empty">
            <Bell size={32} aria-hidden="true" />
            <h2>No notifications yet</h2>
            <p>Updates about your reports and compensation will appear here.</p>
          </div>
        ) : (
          <>
            <Group title="Today" items={today} />
            <Group title="Earlier" items={earlier} />
          </>
        )}
      </div>
    </div>
  );
}

function TopBarWithMark({ onBack, onMarkAll, canMark }: { onBack: () => void; onMarkAll: () => void; canMark: boolean }) {
  return (
    <TopBar
      title="Notifications"
      onBack={onBack}
      right={
        canMark ? (
          <button className="text-btn" onClick={onMarkAll}>
            Mark all read
          </button>
        ) : null
      }
    />
  );
}
