import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, EyeOff, KeyRound, Lock, MapPinOff, ShieldCheck, UserRound } from 'lucide-react';
import { Button, CaseSlip, Field, LogoMark, Notice, Sheet, TopBar, Wordmark } from '../components/ui';
import { useApp, userLabel } from '../state/store';
import { useNav } from '../state/nav';
import { DEMO_ACCOUNT } from '../data/mock';

export const TAGLINE = 'Together, We Stand Against Human Trafficking.';

export function Splash() {
  const { reset } = useNav();
  const { userId } = useApp();
  useEffect(() => {
    const t = window.setTimeout(() => reset(userId ? 'home' : 'welcome'), 2200);
    return () => window.clearTimeout(t);
  }, [reset, userId]);
  return (
    <div className="screen splash">
      <div className="splash-center">
        <div className="splash-mark">
          <LogoMark size={88} />
        </div>
        <Wordmark light />
        <p className="splash-tag">{TAGLINE}</p>
      </div>
      <div className="splash-foot">
        <div className="splash-bar" role="progressbar" aria-label="Loading">
          <span />
        </div>
        <p>Securing your connection</p>
      </div>
    </div>
  );
}

export function PrivacySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Privacy and safety">
      <ul className="bullet-list">
        <li>
          <UserRound size={20} aria-hidden="true" />
          <span>
            <b>No name, phone or email needed.</b> Reports are linked to an anonymous reporter ID that lives on
            this phone.
          </span>
        </li>
        <li>
          <Lock size={20} aria-hidden="true" />
          <span>
            <b>Encrypted end to end.</b> Reports and evidence are encrypted before they leave your device.
          </span>
        </li>
        <li>
          <MapPinOff size={20} aria-hidden="true" />
          <span>
            <b>Locations are never public.</b> Only the BASS Global case team sees the exact place you mark.
          </span>
        </li>
        <li>
          <EyeOff size={20} aria-hidden="true" />
          <span>
            <b>Discreet by design.</b> Notifications can hide report details, and you can clear the app at any
            time from Profile.
          </span>
        </li>
      </ul>
      <Notice icon={ShieldCheck} tone="alert" title="In immediate danger?">
        Call your local emergency services first. This app is not monitored around the clock.
      </Notice>
    </Sheet>
  );
}

export function Welcome() {
  const { push } = useNav();
  const { createAnonymous } = useApp();
  const [privacy, setPrivacy] = useState(false);

  return (
    <div className="screen welcome">
      <div className="welcome-hero">
        <div className="welcome-brand">
          <LogoMark size={44} />
          <Wordmark light />
        </div>
        <h1 className="welcome-title">See something wrong? Report it safely.</h1>
        <p className="welcome-lede">
          BASS Global (Bikers Against Sexual Slavery) is a South African-registered charity working worldwide
          against human trafficking and sexual exploitation, with a special focus on protecting children.
        </p>
      </div>

      <div className="welcome-actions">
        <Button
          block
          icon={ShieldCheck}
          onClick={() => {
            createAnonymous();
            push('issued', { next: 'report' });
          }}
        >
          Submit a report
        </Button>
        <Button
          block
          variant="secondary"
          onClick={() => {
            createAnonymous();
            push('issued', { next: 'home' });
          }}
        >
          Continue anonymously
        </Button>
        <button className="link-btn" onClick={() => push('restore')}>
          <KeyRound size={18} aria-hidden="true" /> Sign in with a reporter ID
        </button>

        <button className="privacy-row" onClick={() => setPrivacy(true)}>
          <Lock size={18} aria-hidden="true" />
          <span>
            You never have to give your name, phone or email. <u>How we keep you safe</u>
          </span>
        </button>
        <p className="welcome-tag">{TAGLINE}</p>
      </div>
      <PrivacySheet open={privacy} onClose={() => setPrivacy(false)} />
    </div>
  );
}

export function Issued() {
  const { current, reset, push } = useNav();
  const { userId, recoveryKey, showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const next = current.params?.next ?? 'home';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(recoveryKey);
    } catch {
      /* clipboard may be blocked in some browsers */
    }
    setCopied(true);
    showToast('Recovery key copied');
  };

  return (
    <div className="screen issued">
      <div className="scroll pad">
        <div className="issued-head">
          <span className="badge-ok">
            <Check size={28} aria-hidden="true" />
          </span>
          <h1>You're anonymous</h1>
          <p>We created a reporter ID for this phone. It links your reports together without knowing who you are.</p>
        </div>

        <CaseSlip
          tone="navy"
          top={
            <div className="slip-id">
              <span className="slip-label">Your reporter ID</span>
              <span className="slip-big">{userLabel(userId)}</span>
              <span className="slip-meta">Anonymous · created {new Date().toLocaleDateString('en-GB')}</span>
            </div>
          }
          bottom={
            <div className="slip-key">
              <div>
                <span className="slip-label">Recovery key</span>
                <span className="slip-code">{recoveryKey}</span>
              </div>
              <button className="chip-btn" onClick={copy}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          }
        />

        <Notice icon={KeyRound} tone="info" title="Keep your key somewhere private">
          Use it to see your reports on another phone. BASS Global cannot recover it for you, because we never
          know who you are.
        </Notice>
        <Notice icon={UserRound} tone="teal">
          Personal details are only ever requested separately, and only if compensation is approved for one of
          your reports.
        </Notice>
      </div>
      <div className="footer-bar">
        <Button
          block
          trailing={ArrowRight}
          onClick={() => {
            if (next === 'report') {
              reset('home');
              push('report');
            } else reset('home');
          }}
        >
          {next === 'report' ? 'Start my report' : 'Go to home'}
        </Button>
      </div>
    </div>
  );
}

export function Restore() {
  const { back, reset } = useNav();
  const { restore, showToast } = useApp();
  const [id, setId] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (!id.trim() || !key.trim()) {
      setError('Enter both your reporter ID and recovery key.');
      return;
    }
    if (restore(id, key)) {
      showToast('Welcome back');
      reset('home');
    } else {
      setError('That ID and key do not match. Check for typos and try again.');
    }
  };

  return (
    <div className="screen">
      <TopBar title="Sign in" onBack={back} />
      <div className="scroll pad">
        <p className="lede">
          Already reported with BASS Global? Enter your reporter ID and recovery key to see your reports on this
          phone.
        </p>
        <form
          className="stack-16"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <Field label="Reporter ID" hint="For example: User #125">
            {(p) => (
              <input className="input" inputMode="numeric" value={id} onChange={(e) => setId(e.target.value)} {...p} />
            )}
          </Field>
          <Field label="Recovery key" error={error || undefined}>
            {(p) => (
              <input
                className="input mono"
                autoCapitalize="characters"
                autoComplete="off"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                {...p}
              />
            )}
          </Field>
          <Button block type="submit">
            Sign in
          </Button>
        </form>
        <div className="demo-hint">
          <p>
            <b>Prototype demo account</b> with sample report history:
          </p>
          <p className="mono">
            User #{DEMO_ACCOUNT.id} · {DEMO_ACCOUNT.key}
          </p>
          <button
            className="chip-btn"
            onClick={() => {
              setId(String(DEMO_ACCOUNT.id));
              setKey(DEMO_ACCOUNT.key);
              setError('');
            }}
          >
            Fill demo details
          </button>
        </div>
      </div>
    </div>
  );
}
