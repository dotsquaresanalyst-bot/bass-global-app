import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { ChangeEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Baby,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  HandCoins,
  Link2,
  Lock,
  MapPin,
  MapPinOff,
  Navigation,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
  Video,
  Waypoints,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button, CaseSlip, Field, Notice, Sheet, TopBar, fmtDate, fmtDateTime } from '../components/ui';
import { useApp, userLabel } from '../state/store';
import { useNav } from '../state/nav';
import { COUNTRIES, INCIDENT_TYPES, SAMPLE_PLACES, nearestPlace, typeLabel } from '../data/mock';
import type { EvidenceFile, EvidenceKind, IncidentType } from '../data/types';

const MapPicker = lazy(() => import('../components/MapPicker'));

const STEPS = ['Incident type', 'Location', 'What happened', 'Evidence', 'Your identity', 'Review'];

const TYPE_ICON: Record<IncidentType, LucideIcon> = {
  trafficking: Waypoints,
  sexual: AlertTriangle,
  child: Baby,
  other: Link2,
};

type Errors = Record<string, string>;

export function ReportFlow() {
  const { back, reset, push } = useNav();
  const app = useApp();
  const { draft, resetDraft } = app;
  const [step, setStep] = useState(0);
  const [returnToReview, setReturnToReview] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [discard, setDiscard] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const validate = (s: number): Errors => {
    const e: Errors = {};
    if (s === 0 && !draft.type) e.type = 'Choose the option that fits best. You can pick “Other” if unsure.';
    if (s === 1) {
      if (!draft.country) e.country = 'Select the country where this happened.';
    }
    if (s === 2) {
      if (draft.description.trim().length < 20)
        e.description = 'Describe what you saw in at least 20 characters.';
      if (draft.date && new Date(draft.date) > new Date()) e.date = 'The date cannot be in the future.';
      if (draft.people && (!/^\d+$/.test(draft.people) || Number(draft.people) > 999))
        e.people = 'Enter a whole number, or leave it blank.';
    }
    if (s === 3 && draft.evidence.some((f) => f.state === 'uploading'))
      e.evidence = 'Wait for uploads to finish, or remove them.';
    if (s === 5 && !draft.declaration) e.declaration = 'Please confirm the declaration to submit.';
    return e;
  };

  const revealError = () =>
    window.setTimeout(() => {
      scrollRef.current?.querySelector('.field-error')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 30);

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return revealError();
    if (returnToReview && step < 5) {
      setReturnToReview(false);
      setStep(5);
      return;
    }
    setStep((s) => Math.min(s + 1, 5));
  };

  const prev = () => {
    setErrors({});
    if (step === 0) {
      if (isDirty()) setDiscard(true);
      else back();
    } else setStep((s) => s - 1);
  };

  const isDirty = () =>
    !!(draft.type || draft.country || draft.description || draft.evidence.length || draft.lat != null);

  const edit = (s: number) => {
    setReturnToReview(true);
    setErrors({});
    setStep(s);
  };

  const submit = () => {
    const e = validate(5);
    setErrors(e);
    if (Object.keys(e).length) return revealError();
    setSubmitting(true);
    window.setTimeout(() => {
      const report = app.submitDraft();
      setSubmitting(false);
      reset('home');
      push('confirmation', { ref: report.ref, at: report.submittedAt });
    }, 1400);
  };

  return (
    <div className="screen wizard">
      <TopBar
        title="New report"
        onClose={() => (isDirty() ? setDiscard(true) : back())}
        right={<span className="step-count">{step + 1} of 6</span>}
      />
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={step + 1} aria-label={`Step ${step + 1} of 6: ${STEPS[step]}`}>
        {STEPS.map((s, i) => (
          <span key={s} className={i <= step ? 'is-done' : ''} />
        ))}
      </div>

      <div className="scroll pad" ref={scrollRef} key={step}>
        <div className="step-anim">
          {step === 0 && <StepType errors={errors} />}
          {step === 1 && <StepLocation errors={errors} />}
          {step === 2 && <StepDetails errors={errors} />}
          {step === 3 && <StepEvidence errors={errors} />}
          {step === 4 && <StepIdentity />}
          {step === 5 && <StepReview errors={errors} onEdit={edit} />}
        </div>
      </div>

      <div className="footer-bar two">
        {step > 0 && (
          <Button variant="secondary" icon={ArrowLeft} onClick={prev} aria-label="Previous step">
            Back
          </Button>
        )}
        {step < 5 ? (
          <Button block trailing={ArrowRight} onClick={next}>
            {returnToReview ? 'Save and review' : step === 3 && draft.evidence.length === 0 ? 'Skip for now' : 'Continue'}
          </Button>
        ) : (
          <Button block icon={Lock} onClick={submit} loading={submitting}>
            {submitting ? 'Encrypting…' : 'Submit securely'}
          </Button>
        )}
      </div>

      <Sheet open={discard} onClose={() => setDiscard(false)} title="Leave this report?">
        <p className="sheet-lede">Your draft is saved on this phone only. You can come back and finish it later, or delete it now.</p>
        <div className="stack-12">
          <Button block variant="secondary" onClick={() => { setDiscard(false); back(); }}>
            Keep draft and leave
          </Button>
          <Button block variant="danger" icon={Trash2} onClick={() => { resetDraft(); setDiscard(false); back(); }}>
            Delete draft
          </Button>
        </div>
      </Sheet>
    </div>
  );
}

function StepHead({ title, lede }: { title: string; lede?: string }) {
  return (
    <div className="step-head">
      <h2>{title}</h2>
      {lede && <p>{lede}</p>}
    </div>
  );
}

function StepType({ errors }: { errors: Errors }) {
  const { draft, updateDraft } = useApp();
  return (
    <>
      <StepHead title="What did you see?" lede="Pick the closest match. The case team can change it later." />
      <div className="choice-list" role="radiogroup" aria-label="Incident type" aria-describedby={errors.type ? 'type-err' : undefined}>
        {INCIDENT_TYPES.map((t) => {
          const Icon = TYPE_ICON[t.id];
          const on = draft.type === t.id;
          return (
            <button
              key={t.id}
              role="radio"
              aria-checked={on}
              className={`choice ${on ? 'is-on' : ''} ${t.id === 'child' ? 'is-child' : ''}`}
              onClick={() => updateDraft({ type: t.id })}
            >
              <span className="choice-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span className="choice-text">
                <span className="choice-title">{t.label}</span>
                <span className="choice-hint">{t.hint}</span>
              </span>
              <span className="radio" aria-hidden="true">
                {on && <Check size={16} />}
              </span>
            </button>
          );
        })}
      </div>
      {errors.type && <p className="field-error" id="type-err" role="alert">{errors.type}</p>}
      {draft.type === 'child' && (
        <Notice icon={ShieldCheck} tone="teal">
          Reports involving children are prioritised by the case team.
        </Notice>
      )}
    </>
  );
}

function StepLocation({ errors }: { errors: Errors }) {
  const { draft, updateDraft, settings } = useApp();
  const [consent, setConsent] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoMsg, setGeoMsg] = useState('');

  const pick = (lat: number, lng: number) => {
    const near = nearestPlace(lat, lng);
    updateDraft({
      lat,
      lng,
      ...(near ? { country: near.country, region: near.region } : {}),
    });
  };

  const useDevice = () => {
    setConsent(false);
    setGeoMsg('');
    if (!('geolocation' in navigator)) {
      setGeoMsg('Location is not available on this device. Drop a pin on the map instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        pick(pos.coords.latitude, pos.coords.longitude);
        setGeoMsg('Location added. Check the country and region below.');
      },
      () => {
        setLocating(false);
        setGeoMsg('We could not get your location. Drop a pin on the map instead.');
      },
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  return (
    <>
      <StepHead title="Where did it happen?" lede="Tap the map to drop a pin, or choose a country below. Drag the pin to adjust it." />
      <div className="map-wrap">
        <Suspense fallback={<div className="map map-loading">Loading map…</div>}>
          <MapPicker lat={draft.lat} lng={draft.lng} onPick={pick} />
        </Suspense>
        {draft.lat != null && (
          <button className="map-clear" onClick={() => updateDraft({ lat: null, lng: null })}>
            <RotateCcw size={16} aria-hidden="true" /> Clear pin
          </button>
        )}
      </div>
      <p className="map-privacy">
        <MapPinOff size={16} aria-hidden="true" /> The exact pin is encrypted and never shown publicly.
      </p>

      <Button variant="secondary" block icon={Navigation} loading={locating} onClick={() => setConsent(true)}>
        Use my current location
      </Button>
      {geoMsg && <p className="field-hint center" role="status">{geoMsg}</p>}

      <div className="chips-row" aria-label="Sample locations">
        <span className="chips-label">Sample places:</span>
        {SAMPLE_PLACES.slice(0, 6).map((p) => (
          <button key={p.name} className="chip" onClick={() => pick(p.lat, p.lng)}>
            {p.name}
          </button>
        ))}
      </div>

      <div className="stack-16">
        <Field label="Country" error={errors.country}>
          {(p) => (
            <select className="input" value={draft.country} onChange={(e) => updateDraft({ country: e.target.value })} {...p}>
              <option value="">Select a country</option>
              {COUNTRIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="City or region" optional>
          {(p) => (
            <input className="input" value={draft.region} placeholder="e.g. Gauteng" onChange={(e) => updateDraft({ region: e.target.value })} {...p} />
          )}
        </Field>
        <Field label="Describe the place" optional hint="A landmark, type of building or street, if you know it.">
          {(p) => (
            <textarea className="input" rows={2} value={draft.locationNote} onChange={(e) => updateDraft({ locationNote: e.target.value })} {...p} />
          )}
        </Field>
      </div>

      <Sheet open={consent} onClose={() => setConsent(false)} title="Share your location?">
        <p className="sheet-lede">
          BASS Global will ask your phone for its current location once, to place the pin. It is only used for
          this report{settings.approxLocation ? ' and is rounded to the nearest neighbourhood' : ''}.
        </p>
        <Notice icon={AlertTriangle} tone="alert">
          Only use this if you are no longer near the people involved, or it is safe to do so.
        </Notice>
        <div className="stack-12 mt-16">
          <Button block icon={Navigation} onClick={useDevice}>Allow once</Button>
          <Button block variant="secondary" onClick={() => setConsent(false)}>Not now</Button>
        </div>
      </Sheet>
    </>
  );
}

function StepDetails({ errors }: { errors: Errors }) {
  const { draft, updateDraft } = useApp();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <StepHead title="What happened?" lede="Write what you saw or heard, in your own words. Short is fine." />
      <Notice icon={ShieldCheck} tone="teal">
        Do not go back to look for more information. What you already know is enough.
      </Notice>
      <div className="stack-16 mt-16">
        <Field label="Description" error={errors.description} hint="Who was there, what was happening, anything that worried you.">
          {(p) => (
            <>
              <textarea
                className="input"
                rows={5}
                value={draft.description}
                maxLength={2000}
                onChange={(e) => updateDraft({ description: e.target.value })}
                {...p}
              />
              <span className="counter">{draft.description.length} / 2000</span>
            </>
          )}
        </Field>
        <div className="row-2">
          <Field label="Date" optional error={errors.date}>
            {(p) => <input type="date" className="input" max={today} value={draft.date} onChange={(e) => updateDraft({ date: e.target.value })} {...p} />}
          </Field>
          <Field label="Approx. time" optional>
            {(p) => <input type="time" className="input" value={draft.time} onChange={(e) => updateDraft({ time: e.target.value })} {...p} />}
          </Field>
        </div>
        <Field label="People who may be affected" optional error={errors.people} hint="Your best guess. Leave blank if you don't know.">
          {(p) => (
            <div className="stepper">
              <button type="button" aria-label="Fewer" onClick={() => updateDraft({ people: String(Math.max(0, (Number(draft.people) || 0) - 1)) })}>−</button>
              <input inputMode="numeric" className="input" value={draft.people} onChange={(e) => updateDraft({ people: e.target.value })} {...p} />
              <button type="button" aria-label="More" onClick={() => updateDraft({ people: String((Number(draft.people) || 0) + 1) })}>+</button>
            </div>
          )}
        </Field>
        <Field label="Anything else you noticed" optional hint="Vehicles, languages spoken, signs of fear or control.">
          {(p) => <textarea className="input" rows={3} value={draft.observations} onChange={(e) => updateDraft({ observations: e.target.value })} {...p} />}
        </Field>
      </div>
    </>
  );
}

const RULES: Record<EvidenceKind, { accept: string; max: number; label: string; exts: string[] }> = {
  photo: { accept: 'image/*', max: 20, label: 'JPG, PNG or HEIC up to 20 MB', exts: ['jpg', 'jpeg', 'png', 'heic', 'webp'] },
  video: { accept: 'video/*', max: 100, label: 'MP4 or MOV up to 100 MB', exts: ['mp4', 'mov', 'm4v', 'webm'] },
  document: { accept: '.pdf,.doc,.docx,.txt', max: 20, label: 'PDF, Word or text up to 20 MB', exts: ['pdf', 'doc', 'docx', 'txt'] },
};
const MAX_FILES = 6;

const fmtSize = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

function StepEvidence({ errors }: { errors: Errors }) {
  const { draft, updateDraft } = useApp();
  const inputs = useRef<Record<EvidenceKind, HTMLInputElement | null>>({ photo: null, video: null, document: null });
  const evRef = useRef(draft.evidence);
  evRef.current = draft.evidence;
  const [limitMsg, setLimitMsg] = useState('');

  const setEvidence = (fn: (e: EvidenceFile[]) => EvidenceFile[]) => {
    const nextList = fn(evRef.current);
    evRef.current = nextList;
    updateDraft({ evidence: nextList });
  };

  const simulate = (id: string) => {
    const tick = () => {
      setEvidence((list) =>
        list.map((f) => (f.id === id && f.state === 'uploading' ? { ...f, progress: Math.min(100, f.progress + 8 + Math.random() * 18) } : f)),
      );
      const f = evRef.current.find((x) => x.id === id);
      if (!f) return;
      if (f.progress >= 100) setEvidence((list) => list.map((x) => (x.id === id ? { ...x, progress: 100, state: 'done' } : x)));
      else window.setTimeout(tick, 220);
    };
    window.setTimeout(tick, 200);
  };

  const add = (kind: EvidenceKind, name: string, size: number) => {
    if (evRef.current.length >= MAX_FILES) {
      setLimitMsg(`You can add up to ${MAX_FILES} files.`);
      return;
    }
    setLimitMsg('');
    const rule = RULES[kind];
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    const id = Math.random().toString(36).slice(2);
    let error: string | undefined;
    if (!rule.exts.includes(ext)) error = `This file type isn't supported. Use ${rule.label.split(' up')[0]}.`;
    else if (size > rule.max * 1e6) error = `Too large (${fmtSize(size)}). The limit is ${rule.max} MB.`;
    const f: EvidenceFile = { id, name, kind, size, progress: 0, state: error ? 'error' : 'uploading', error };
    setEvidence((list) => [...list, f]);
    if (!error) simulate(id);
  };

  const onFiles = (kind: EvidenceKind) => (e: ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files ?? []).forEach((file) => add(kind, file.name, file.size));
    e.target.value = '';
  };

  const addSamples = () => {
    add('photo', 'IMG_2041.jpg', 3_400_000);
    add('document', 'vehicle-notes.pdf', 240_000);
    add('video', 'street-clip.mov', 148_000_000);
  };

  const KINDS: { kind: EvidenceKind; icon: LucideIcon; title: string }[] = [
    { kind: 'photo', icon: Camera, title: 'Photo' },
    { kind: 'video', icon: Video, title: 'Video' },
    { kind: 'document', icon: FileText, title: 'Document' },
  ];

  return (
    <>
      <StepHead title="Add evidence" lede="Optional. Photos, videos or documents you already have can help the case team." />
      <Notice icon={AlertTriangle} tone="alert" title="Never put yourself at risk">
        Do not take new photos or videos if anyone could notice. Location data is removed from files before upload.
      </Notice>
      <div className="upload-grid mt-16">
        {KINDS.map(({ kind, icon: Icon, title }) => (
          <button key={kind} className="upload-tile" onClick={() => inputs.current[kind]?.click()}>
            <Icon size={24} aria-hidden="true" />
            <span>{title}</span>
            <input
              ref={(el) => { inputs.current[kind] = el; }}
              type="file"
              accept={RULES[kind].accept}
              multiple
              hidden
              onChange={onFiles(kind)}
              aria-label={`Add ${title.toLowerCase()}`}
            />
          </button>
        ))}
      </div>
      <p className="field-hint center">Up to {MAX_FILES} files · photos 20 MB · videos 100 MB · documents 20 MB</p>
      <button className="link-btn small" onClick={addSamples}>Add sample files (demo)</button>
      {limitMsg && <p className="field-error" role="alert">{limitMsg}</p>}
      {errors.evidence && <p className="field-error" role="alert">{errors.evidence}</p>}

      {draft.evidence.length > 0 && (
        <ul className="file-list" aria-live="polite">
          {draft.evidence.map((f) => {
            const Icon = f.kind === 'photo' ? Camera : f.kind === 'video' ? Video : FileText;
            return (
              <li key={f.id} className={`file state-${f.state}`}>
                <span className="file-icon"><Icon size={20} aria-hidden="true" /></span>
                <span className="file-main">
                  <span className="file-name">{f.name}</span>
                  {f.state === 'error' ? (
                    <span className="file-err">{f.error}</span>
                  ) : (
                    <>
                      <span className="file-meta">
                        {fmtSize(f.size)} · {f.state === 'done' ? 'Encrypted and uploaded' : `Uploading ${Math.round(f.progress)}%`}
                      </span>
                      <span className="file-bar" role="progressbar" aria-valuenow={Math.round(f.progress)} aria-valuemin={0} aria-valuemax={100} aria-label={`${f.name} upload`}>
                        <span style={{ transform: `scaleX(${f.progress / 100})` }} />
                      </span>
                    </>
                  )}
                </span>
                {f.state === 'done' && <CheckCircle2 className="file-ok" size={20} aria-label="Uploaded" />}
                <button className="icon-btn small" aria-label={`Remove ${f.name}`} onClick={() => setEvidence((l) => l.filter((x) => x.id !== f.id))}>
                  <Trash2 size={18} aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function StepIdentity() {
  const { userId } = useApp();
  return (
    <>
      <StepHead title="Who's reporting?" lede="You stay anonymous. We don't need your name, phone number or email." />
      <div className="identity-card is-on" role="radio" aria-checked="true" tabIndex={0}>
        <span className="choice-icon"><ShieldCheck size={22} aria-hidden="true" /></span>
        <span className="choice-text">
          <span className="choice-title">Submit anonymously</span>
          <span className="choice-hint">Linked only to {userLabel(userId)} on this phone.</span>
        </span>
        <span className="radio" aria-hidden="true"><Check size={16} /></span>
      </div>

      <section className="explain">
        <h3><HandCoins size={20} aria-hidden="true" /> If compensation is ever approved</h3>
        <p>Some verified reports may qualify for compensation under BASS Global's criteria. It is never automatic and is not promised for submitting a report.</p>
        <ol className="mini-steps">
          <li><b>Verification.</b> The case team checks the report and its outcome.</li>
          <li><b>Approval.</b> An approval panel decides on eligibility.</li>
          <li><b>Secure details.</b> Only then are you asked, separately and securely, for payment details.</li>
        </ol>
      </section>
    </>
  );
}

function Summary({ title, step, onEdit, children }: { title: string; step: number; onEdit: (s: number) => void; children: ReactNode }) {
  return (
    <section className="summary">
      <div className="summary-head">
        <h3>{title}</h3>
        <button className="text-btn" onClick={() => onEdit(step)} aria-label={`Edit ${title.toLowerCase()}`}>
          <Pencil size={16} aria-hidden="true" /> Edit
        </button>
      </div>
      <div className="summary-body">{children}</div>
    </section>
  );
}

function StepReview({ errors, onEdit }: { errors: Errors; onEdit: (s: number) => void }) {
  const { draft, updateDraft, userId } = useApp();
  const done = draft.evidence.filter((f) => f.state === 'done');
  return (
    <>
      <StepHead title="Check and submit" lede="Make sure everything is right. You can edit any section." />
      <Summary title="Incident type" step={0} onEdit={onEdit}>
        <p>{draft.type ? typeLabel(draft.type) : 'Not selected'}</p>
      </Summary>
      <Summary title="Location" step={1} onEdit={onEdit}>
        <p>{[draft.region, draft.country].filter(Boolean).join(', ') || 'Not specified'}</p>
        <p className="muted">
          <MapPin size={14} aria-hidden="true" /> {draft.lat != null ? 'Pin placed on map (encrypted)' : 'No map pin'}
        </p>
        {draft.locationNote && <p className="muted">{draft.locationNote}</p>}
      </Summary>
      <Summary title="What happened" step={2} onEdit={onEdit}>
        <p className="clamp">{draft.description}</p>
        <dl className="kv">
          <div><dt>When</dt><dd>{draft.date ? `${fmtDate(draft.date)}${draft.time ? `, ${draft.time}` : ''}` : 'Not known'}</dd></div>
          <div><dt>People affected</dt><dd>{draft.people || 'Not known'}</dd></div>
        </dl>
        {draft.observations && <p className="muted clamp">{draft.observations}</p>}
      </Summary>
      <Summary title="Evidence" step={3} onEdit={onEdit}>
        <p>{done.length ? `${done.length} file${done.length > 1 ? 's' : ''} attached` : 'No files attached'}</p>
      </Summary>
      <Summary title="Your identity" step={4} onEdit={onEdit}>
        <p><Users size={14} aria-hidden="true" /> Anonymous · {userLabel(userId)}</p>
      </Summary>

      <label className={`declaration ${errors.declaration ? 'has-error' : ''}`}>
        <input
          type="checkbox"
          checked={draft.declaration}
          onChange={(e) => updateDraft({ declaration: e.target.checked })}
          aria-describedby={errors.declaration ? 'decl-err' : undefined}
        />
        <span className="box" aria-hidden="true"><Check size={16} /></span>
        <span>
          I confirm this report is true to the best of my knowledge. I understand I should not approach anyone
          involved or try to investigate, and that I should call local emergency services if someone is in
          immediate danger.
        </span>
      </label>
      {errors.declaration && <p className="field-error" id="decl-err" role="alert">{errors.declaration}</p>}
    </>
  );
}

export function Confirmation() {
  const { current, reset, push } = useNav();
  const { userId, showToast } = useApp();
  const ref = current.params?.ref ?? '';
  const at = current.params?.at ?? new Date().toISOString();
  return (
    <div className="screen confirm">
      <div className="scroll pad">
        <div className="confirm-head">
          <span className="badge-ok big"><Check size={36} aria-hidden="true" /></span>
          <h1>Report submitted</h1>
          <p>Thank you. Your report was encrypted and sent to the BASS Global case team. It will be reviewed by trained staff.</p>
        </div>
        <CaseSlip
          top={
            <div className="slip-id">
              <span className="slip-label">Report reference</span>
              <span className="slip-big ref">{ref}</span>
              <button
                className="chip-btn"
                onClick={async () => {
                  try { await navigator.clipboard.writeText(ref); } catch { /* ignore */ }
                  showToast('Reference copied');
                }}
              >
                <Copy size={16} aria-hidden="true" /> Copy reference
              </button>
            </div>
          }
          bottom={
            <dl className="kv slip-kv">
              <div><dt>Reporter ID</dt><dd>{userLabel(userId)}</dd></div>
              <div><dt>Submitted</dt><dd>{fmtDateTime(at)}</dd></div>
              <div><dt>Status</dt><dd>Submitted</dd></div>
            </dl>
          }
        />
        <section className="next-steps">
          <h2>What happens next</h2>
          <ol className="mini-steps">
            <li>The case team reviews your report, usually within 48 hours.</li>
            <li>If needed, it is referred to the right authorities.</li>
            <li>You'll get status updates here. We will never share your identity.</li>
          </ol>
        </section>
      </div>
      <div className="footer-bar stack">
        <Button block onClick={() => { reset('reports'); push('detail', { ref }); }}>View report status</Button>
        <Button block variant="ghost" onClick={() => reset('home')}>Back to home</Button>
      </div>
    </div>
  );
}
