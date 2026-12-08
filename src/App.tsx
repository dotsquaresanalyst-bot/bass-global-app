import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { FileText, Home as HomeIcon, Plus, RotateCcw, Signal, StepForward, UserRound, Wifi, BatteryFull, MessageSquareWarning } from 'lucide-react';
import { AppProvider, useApp } from './state/store';
import { NavProvider, useNav } from './state/nav';
import type { ScreenName } from './state/nav';
import { Issued, Restore, Splash, Welcome } from './screens/Onboarding';
import { Home, Notifications } from './screens/Home';
import { Confirmation, ReportFlow } from './screens/Report';
import { Compensation, CompensationDetail, MyReports, Payment, ReportDetail, TrackReport } from './screens/Reports';
import { About, Profile, Safety } from './screens/Profile';
import { LogoMark } from './components/ui';

const SCREENS: Record<ScreenName, () => ReactElement | null> = {
  splash: Splash,
  welcome: Welcome,
  restore: Restore,
  issued: Issued,
  home: Home,
  report: ReportFlow,
  confirmation: Confirmation,
  reports: MyReports,
  detail: ReportDetail,
  track: TrackReport,
  compensation: Compensation,
  compDetail: CompensationDetail,
  payment: Payment,
  notifications: Notifications,
  profile: Profile,
  safety: Safety,
  about: About,
};

const TAB_SCREENS: ScreenName[] = ['home', 'reports', 'profile'];

function BottomNav() {
  const { current, reset, push, stack } = useNav();
  const root = stack[0].name;
  const items = [
    { id: 'home' as const, label: 'Home', icon: HomeIcon },
    { id: 'report' as const, label: 'Report', icon: Plus },
    { id: 'reports' as const, label: 'My Reports', icon: FileText },
    { id: 'profile' as const, label: 'Profile', icon: UserRound },
  ];
  if (!TAB_SCREENS.includes(current.name)) return null;
  return (
    <nav className="tabbar" aria-label="Main">
      {items.map(({ id, label, icon: Icon }) => {
        const active = id !== 'report' && root === id;
        if (id === 'report')
          return (
            <button key={id} className="tab tab-report" onClick={() => push('report')}>
              <span className="tab-report-btn" aria-hidden="true">
                <Icon size={26} strokeWidth={2.5} />
              </span>
              <span className="tab-label">Submit report</span>
            </button>
          );
        return (
          <button key={id} className={`tab ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => reset(id)}>
            <Icon size={24} aria-hidden="true" />
            <span className="tab-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function Router() {
  const { current, direction, stack } = useNav();
  const Screen = SCREENS[current.name];
  return (
    <div className={`viewport dir-${direction}`} key={`${stack.length}-${current.name}-${current.params?.ref ?? ''}`}>
      <Screen />
    </div>
  );
}

function Toast() {
  const { toast } = useApp();
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function StatusBar() {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setTime(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const { current } = useNav();
  const dark = ['splash', 'welcome', 'home'].includes(current.name);
  return (
    <div className={`statusbar ${dark ? 'on-dark' : ''}`} aria-hidden="true">
      <span>{time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
      <span className="statusbar-icons">
        <Signal size={15} />
        <Wifi size={15} />
        <BatteryFull size={19} />
      </span>
    </div>
  );
}

function Presenter() {
  const { clearSession, advanceLatest, requestInfo, showToast, userId } = useApp();
  const { reset } = useNav();
  return (
    <aside className="presenter" aria-label="Prototype presenter controls">
      <div className="presenter-brand">
        <LogoMark size={40} />
        <div>
          <p className="presenter-title">BASS Global reporting app</p>
          <p className="presenter-sub">Interactive prototype · iOS & Android</p>
        </div>
      </div>
      <p className="presenter-copy">
        Click through the phone as a reporter would. Everything runs in your browser with fictional data; nothing is
        sent anywhere.
      </p>
      <h2 className="journey-h">Suggested journey</h2>
      <ol>
        <li>Continue anonymously and get a reporter ID</li>
        <li>Submit a report: type, map pin, details, evidence</li>
        <li>Keep the report reference</li>
        <li>Open My Reports and the status history</li>
        <li>Check compensation eligibility</li>
      </ol>
      <p className="presenter-copy">
        For a full history, choose <b>Sign in with a reporter ID</b> and use the demo account.
      </p>
      <h2>Simulate the case team</h2>
      <div className="presenter-actions">
        <button disabled={!userId} onClick={() => showToast(advanceLatest())}>
          <StepForward size={18} aria-hidden="true" /> Advance latest report status
        </button>
        <button disabled={!userId} onClick={() => { requestInfo(); showToast('Notification sent'); }}>
          <MessageSquareWarning size={18} aria-hidden="true" /> Request more information
        </button>
        <button onClick={() => { clearSession(); reset('splash'); }}>
          <RotateCcw size={18} aria-hidden="true" /> Restart prototype
        </button>
      </div>
    </aside>
  );
}

function useFrameScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerHeight - 48) / 872));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return scale;
}

function Shell() {
  const scale = useFrameScale();
  return (
    <div className="stage">
      <Presenter />
      <div className="device-wrap" style={{ ['--frame-scale' as string]: scale }}>
        <div className="device">
          <div className="device-screen">
            <StatusBar />
            <div className="island" aria-hidden="true" />
            <main className="app">
              <Router />
              <BottomNav />
              <Toast />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <NavProvider start="splash">
        <Shell />
      </NavProvider>
    </AppProvider>
  );
}
