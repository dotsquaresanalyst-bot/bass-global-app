import { useState } from 'react';
import {
  Bell,
  BellOff,
  BookOpen,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LifeBuoy,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Check,
  X,
} from 'lucide-react';
import { Button, CaseSlip, ListGroup, ListRow, Notice, Sheet, Toggle, TopBar } from '../components/ui';
import { useApp, userLabel } from '../state/store';
import { useNav } from '../state/nav';
import { LANGUAGES } from '../data/mock';
import { TAGLINE } from './Onboarding';

export function Profile() {
  const { push, reset } = useNav();
  const { userId, recoveryKey, settings, updateSettings, clearSession, reports, showToast } = useApp();
  const [reveal, setReveal] = useState(false);
  const [lang, setLang] = useState(false);
  const [clear, setClear] = useState(false);
  const [support, setSupport] = useState(false);

  return (
    <div className="screen has-tabs">
      <TopBar title="Profile" />
      <div className="scroll pad">
        <CaseSlip
          tone="navy"
          top={
            <div className="slip-id">
              <span className="slip-label">Unique user ID</span>
              <span className="slip-big">{userLabel(userId)}</span>
              <span className="slip-meta">
                <ShieldCheck size={14} aria-hidden="true" /> Anonymous · {reports.length} report{reports.length === 1 ? '' : 's'}
              </span>
            </div>
          }
          bottom={
            <div className="slip-key">
              <div>
                <span className="slip-label">Recovery key</span>
                <span className="slip-code">{reveal ? recoveryKey : '••••••-••••••-••••'}</span>
              </div>
              <button className="chip-btn" onClick={() => setReveal((v) => !v)} aria-pressed={reveal}>
                {reveal ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                {reveal ? 'Hide' : 'Show'}
              </button>
            </div>
          }
        />

        <ListGroup title="Notifications">
          <ListRow icon={Bell} title="Report status updates" right={<Toggle label="Report status updates" checked={settings.statusUpdates} onChange={(v) => updateSettings({ statusUpdates: v })} />} />
          <ListRow icon={Bell} title="Compensation updates" right={<Toggle label="Compensation updates" checked={settings.compensationUpdates} onChange={(v) => updateSettings({ compensationUpdates: v })} />} />
          <ListRow icon={BellOff} title="Discreet notifications" subtitle="Lock screen shows only “You have an update”" right={<Toggle label="Discreet notifications" checked={settings.discreet} onChange={(v) => updateSettings({ discreet: v })} />} />
        </ListGroup>

        <ListGroup title="Privacy">
          <ListRow icon={Lock} title="App lock" subtitle="Require Face ID, fingerprint or PIN" right={<Toggle label="App lock" checked={settings.appLock} onChange={(v) => { updateSettings({ appLock: v }); showToast(v ? 'App lock on (simulated)' : 'App lock off'); }} />} />
          <ListRow icon={Smartphone} title="Hide in app switcher" subtitle="Blur the app when switching apps" right={<Toggle label="Hide in app switcher" checked={settings.hidePreview} onChange={(v) => updateSettings({ hidePreview: v })} />} />
          <ListRow icon={MapPin} title="Approximate location" subtitle="Round device location to the neighbourhood" right={<Toggle label="Approximate location" checked={settings.approxLocation} onChange={(v) => updateSettings({ approxLocation: v })} />} />
        </ListGroup>

        <ListGroup title="Preferences">
          <ListRow icon={Globe} title="Language" right={<span className="row-value">{settings.language}</span>} onClick={() => setLang(true)} />
        </ListGroup>

        <ListGroup title="Help and support">
          <ListRow icon={ShieldAlert} title="Safety guidelines" onClick={() => push('safety')} />
          <ListRow icon={BookOpen} title="About BASS Global" onClick={() => push('about')} />
          <ListRow icon={LifeBuoy} title="Contact support" subtitle="Message the team, anonymously" onClick={() => setSupport(true)} />
        </ListGroup>

        <ListGroup>
          <ListRow icon={LogOut} tone="danger" title="Clear this phone" subtitle="Removes your ID and reports from this device" onClick={() => setClear(true)} />
        </ListGroup>

        <p className="fine center">Prototype v1.0 · Fictional data · {TAGLINE}</p>
      </div>

      <Sheet open={lang} onClose={() => setLang(false)} title="Language">
        <div className="choice-list" role="radiogroup" aria-label="Language">
          {LANGUAGES.map((l) => (
            <button key={l} role="radio" aria-checked={settings.language === l} className={`choice compact ${settings.language === l ? 'is-on' : ''}`} onClick={() => { updateSettings({ language: l }); setLang(false); if (l !== 'English') showToast('Translations are planned. The prototype shows English.'); }}>
              <span className="choice-text"><span className="choice-title">{l}</span></span>
              <span className="radio" aria-hidden="true">{settings.language === l && <Check size={16} />}</span>
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={support} onClose={() => setSupport(false)} title="Contact support">
        <p className="sheet-lede">Send a message to the BASS Global support team. It's linked to your reporter ID, not your name.</p>
        <textarea className="input" rows={4} aria-label="Message" placeholder="How can we help?" />
        <div className="stack-12 mt-16">
          <Button block icon={MessageSquare} onClick={() => { setSupport(false); showToast('Message sent (simulated)'); }}>Send message</Button>
        </div>
        <Notice icon={ShieldAlert} tone="alert">For emergencies, call local emergency services.</Notice>
      </Sheet>

      <Sheet open={clear} onClose={() => setClear(false)} title="Clear this phone?">
        <p className="sheet-lede">
          Your reporter ID, reports and notifications will be removed from this device. Your reports stay with
          BASS Global. You'll need your recovery key to see them again.
        </p>
        <div className="stack-12">
          <Button block variant="danger" icon={LogOut} onClick={() => { clearSession(); setClear(false); reset('welcome'); }}>Clear and sign out</Button>
          <Button block variant="secondary" icon={X} onClick={() => setClear(false)}>Cancel</Button>
        </div>
        <p className="fine mt-16"><KeyRound size={14} aria-hidden="true" /> Make sure you've saved your recovery key first.</p>
      </Sheet>
    </div>
  );
}

export function Safety() {
  const { back } = useNav();
  return (
    <div className="screen">
      <TopBar title="Safety guidelines" onBack={back} />
      <div className="scroll pad">
        <Notice icon={ShieldAlert} tone="alert" title="If someone is in immediate danger">
          Call the police or local emergency services now. Do not wait to use this app.
        </Notice>

        <section className="guide">
          <h2 className="guide-h do"><Check size={20} aria-hidden="true" /> Do</h2>
          <ul>
            <li>Keep yourself safe first, always.</li>
            <li>Remember what you can from a distance: time, place, vehicles, descriptions.</li>
            <li>Report as soon as you are somewhere safe.</li>
            <li>Use discreet notifications and app lock if others use your phone.</li>
          </ul>
        </section>

        <section className="guide">
          <h2 className="guide-h dont"><X size={20} aria-hidden="true" /> Don't</h2>
          <ul>
            <li>Approach, confront or follow anyone you suspect.</li>
            <li>Try to investigate or gather more evidence.</li>
            <li>Attempt a rescue yourself.</li>
            <li>Take photos or videos if anyone could notice.</li>
            <li>Post about it on social media. It can put people at risk.</li>
          </ul>
        </section>

        <section className="guide">
          <h2 className="guide-h">Signs that may point to trafficking</h2>
          <ul>
            <li>Someone seems controlled by another person and is not allowed to speak for themselves.</li>
            <li>They have no access to their ID documents or money.</li>
            <li>They appear fearful, anxious or show signs of injury.</li>
            <li>A child is with an adult who does not seem related, and is kept from talking to others.</li>
            <li>People are living at their workplace or are moved around at night.</li>
          </ul>
          <p className="fine">One sign alone does not prove anything. If something feels wrong, report it and let trained people decide.</p>
        </section>
      </div>
    </div>
  );
}

export function About() {
  const { back, push } = useNav();
  return (
    <div className="screen">
      <TopBar title="About BASS Global" onBack={back} />
      <div className="scroll pad">
        <section className="about-hero">
          <p className="about-tag">{TAGLINE}</p>
          <p>
            BASS Global (Bikers Against Sexual Slavery) is a South African-registered global charity working to combat
            human trafficking and sexual exploitation, with a particular focus on protecting children.
          </p>
        </section>

        <section>
          <h2 className="list-title">How your report is handled</h2>
          <ol className="mini-steps">
            <li><b>Received securely.</b> Your report is encrypted on your phone before it is sent.</li>
            <li><b>Reviewed by trained staff.</b> Reports involving children are prioritised.</li>
            <li><b>Referred when needed.</b> Information goes to the right authorities and partners.</li>
            <li><b>You see the status.</b> Never the investigation details, to keep everyone safe.</li>
          </ol>
        </section>

        <section className="mt-24">
          <h2 className="list-title">Our promise to reporters</h2>
          <ul className="bullet-list plain">
            <li><ShieldCheck size={20} aria-hidden="true" /><span>You can always report anonymously.</span></li>
            <li><Lock size={20} aria-hidden="true" /><span>We collect only what is needed to act.</span></li>
            <li><EyeOff size={20} aria-hidden="true" /><span>Incident locations and the people involved are never made public.</span></li>
          </ul>
        </section>

        <div className="stack-12 mt-24">
          <Button block onClick={() => push('report')}>Submit a report</Button>
        </div>
        <p className="fine center mt-16">Registration details, website and contact information to be supplied by BASS Global.</p>
      </div>
    </div>
  );
}
