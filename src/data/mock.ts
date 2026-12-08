// All data in this file is fictional and exists only to demonstrate the prototype.
import type {
  AppNotification,
  CompStatus,
  Draft,
  IncidentType,
  Report,
  ReportStatus,
  Settings,
} from './types';

export const INCIDENT_TYPES: { id: IncidentType; label: string; hint: string }[] = [
  {
    id: 'trafficking',
    label: 'Suspected human trafficking',
    hint: 'Someone being moved, held or controlled for work, sex or profit.',
  },
  {
    id: 'sexual',
    label: 'Sexual exploitation',
    hint: 'An adult being forced, pressured or sold for sex.',
  },
  {
    id: 'child',
    label: 'Child exploitation',
    hint: 'Anyone under 18 at risk of abuse, grooming or being sold.',
  },
  {
    id: 'other',
    label: 'Other slavery-related activity',
    hint: 'Forced labour, debt bondage, forced marriage or something else.',
  },
];

export const typeLabel = (t: IncidentType) =>
  INCIDENT_TYPES.find((x) => x.id === t)?.label ?? t;

export const REPORT_STATUSES: { id: ReportStatus; label: string; explain: string }[] = [
  { id: 'submitted', label: 'Submitted', explain: 'Your report reached BASS Global securely.' },
  { id: 'review', label: 'Under review', explain: 'A trained case team member is reviewing it.' },
  {
    id: 'referred',
    label: 'Referred to authorities',
    explain: 'Passed to the relevant law enforcement or child protection agency.',
  },
  {
    id: 'response',
    label: 'Response in progress',
    explain: 'Partners are acting on the information.',
  },
  { id: 'pending', label: 'Outcome pending', explain: 'Waiting for partners to confirm an outcome.' },
  { id: 'closed', label: 'Closed', explain: 'No further updates are expected on this report.' },
];

export const statusLabel = (s: ReportStatus) =>
  REPORT_STATUSES.find((x) => x.id === s)?.label ?? s;

export const COMP_STATUSES: { id: CompStatus; label: string; explain: string }[] = [
  {
    id: 'not_eligible',
    label: 'Not yet eligible',
    explain: 'Eligibility is assessed only after a report has been verified and acted on.',
  },
  {
    id: 'pending_verification',
    label: 'Pending verification',
    explain: 'BASS Global is checking whether the report meets the compensation criteria.',
  },
  {
    id: 'awaiting_approval',
    label: 'Awaiting approval',
    explain: 'Verified. Waiting for a decision by the approval panel.',
  },
  {
    id: 'approved',
    label: 'Approved',
    explain: 'Approved. Provide payment details through the secure process to continue.',
  },
  {
    id: 'processing',
    label: 'Payment processing',
    explain: 'Your payment is being prepared. This can take up to 10 working days.',
  },
  { id: 'paid', label: 'Paid', explain: 'Payment has been sent.' },
];

export const compLabel = (s: CompStatus) => COMP_STATUSES.find((x) => x.id === s)?.label ?? s;

export const COUNTRIES = [
  'Angola', 'Australia', 'Botswana', 'Brazil', 'Cambodia', 'Canada', 'Democratic Republic of the Congo',
  'Eswatini', 'Ethiopia', 'France', 'Germany', 'Ghana', 'India', 'Indonesia', 'Ireland', 'Kenya',
  'Lesotho', 'Malawi', 'Malaysia', 'Mexico', 'Mozambique', 'Namibia', 'Netherlands', 'New Zealand',
  'Nigeria', 'Philippines', 'Portugal', 'South Africa', 'Spain', 'Tanzania', 'Thailand', 'Uganda',
  'United Arab Emirates', 'United Kingdom', 'United States', 'Vietnam', 'Zambia', 'Zimbabwe',
];

/** Sample places used to suggest a country and region when a pin is dropped. */
export const SAMPLE_PLACES: { name: string; region: string; country: string; lat: number; lng: number }[] = [
  { name: 'Johannesburg', region: 'Gauteng', country: 'South Africa', lat: -26.2041, lng: 28.0473 },
  { name: 'Durban', region: 'KwaZulu-Natal', country: 'South Africa', lat: -29.8587, lng: 31.0218 },
  { name: 'Cape Town', region: 'Western Cape', country: 'South Africa', lat: -33.9249, lng: 18.4241 },
  { name: 'Maputo', region: 'Maputo Province', country: 'Mozambique', lat: -25.9692, lng: 32.5732 },
  { name: 'Windhoek', region: 'Khomas', country: 'Namibia', lat: -22.5609, lng: 17.0658 },
  { name: 'Lagos', region: 'Lagos State', country: 'Nigeria', lat: 6.5244, lng: 3.3792 },
  { name: 'Nairobi', region: 'Nairobi County', country: 'Kenya', lat: -1.2921, lng: 36.8219 },
  { name: 'London', region: 'Greater London', country: 'United Kingdom', lat: 51.5072, lng: -0.1276 },
  { name: 'Manila', region: 'Metro Manila', country: 'Philippines', lat: 14.5995, lng: 120.9842 },
  { name: 'Bangkok', region: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  { name: 'Houston', region: 'Texas', country: 'United States', lat: 29.7604, lng: -95.3698 },
  { name: 'São Paulo', region: 'São Paulo', country: 'Brazil', lat: -23.5558, lng: -46.6396 },
];

export function nearestPlace(lat: number, lng: number) {
  let best = SAMPLE_PLACES[0];
  let bestD = Infinity;
  for (const p of SAMPLE_PLACES) {
    const d = (p.lat - lat) ** 2 + (p.lng - lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  // roughly within 4 degrees
  return bestD < 16 ? best : null;
}

export const EMERGENCY_NUMBERS = [
  { place: 'South Africa', numbers: '10111 (police) · 112 (from a mobile)' },
  { place: 'European Union', numbers: '112' },
  { place: 'United Kingdom', numbers: '999 or 112' },
  { place: 'United States & Canada', numbers: '911' },
  { place: 'Australia', numbers: '000' },
];

export const DEMO_ACCOUNT = {
  id: 125,
  key: 'AMBER-RIVER-4127',
};

export const LANGUAGES = ['English', 'Afrikaans', 'isiZulu', 'Français', 'Português', 'Español'];

export const defaultSettings: Settings = {
  statusUpdates: true,
  compensationUpdates: true,
  discreet: true,
  appLock: false,
  hidePreview: true,
  approxLocation: true,
  language: 'English',
};

export const emptyDraft = (): Draft => ({
  type: null,
  lat: null,
  lng: null,
  country: '',
  region: '',
  locationNote: '',
  description: '',
  date: '',
  time: '',
  people: '',
  observations: '',
  evidence: [],
  declaration: false,
});

const d = (s: string) => new Date(s).toISOString();

/** History for the demo reporter ID (User #125). Fictional. */
export function demoReports(): Report[] {
  return [
    {
      ref: 'BASS-2026-00102',
      type: 'sexual',
      country: 'Namibia',
      region: 'Khomas region',
      submittedAt: d('2026-11-28T19:12:00'),
      status: 'review',
      history: [
        { status: 'submitted', at: d('2026-11-28T19:12:00'), note: 'Report received securely.' },
        { status: 'review', at: d('2026-11-30T09:40:00'), note: 'Assigned to a case reviewer.' },
      ],
      compensation: 'not_eligible',
      compHistory: [],
      evidenceCount: 1,
    },
    {
      ref: 'BASS-2026-00087',
      type: 'child',
      country: 'South Africa',
      region: 'Gauteng',
      submittedAt: d('2026-10-14T07:55:00'),
      status: 'referred',
      history: [
        { status: 'submitted', at: d('2026-10-14T07:55:00'), note: 'Report received securely.' },
        { status: 'review', at: d('2026-10-14T13:20:00'), note: 'Prioritised: involves a child.' },
        {
          status: 'referred',
          at: d('2026-10-16T10:05:00'),
          note: 'Referred to the relevant child protection authority.',
        },
      ],
      compensation: 'pending_verification',
      compHistory: [
        {
          status: 'pending_verification',
          at: d('2026-11-03T11:00:00'),
          note: 'Eligibility check started.',
        },
      ],
      evidenceCount: 3,
    },
    {
      ref: 'BASS-2026-00071',
      type: 'other',
      country: 'Kenya',
      region: 'Mombasa County',
      submittedAt: d('2026-08-22T16:30:00'),
      status: 'pending',
      history: [
        { status: 'submitted', at: d('2026-08-22T16:30:00'), note: 'Report received securely.' },
        { status: 'review', at: d('2026-08-24T08:15:00'), note: 'Assigned to a case reviewer.' },
        { status: 'referred', at: d('2026-08-29T12:00:00'), note: 'Referred to partner agency.' },
        { status: 'response', at: d('2026-09-10T09:00:00'), note: 'Partners are acting on it.' },
        { status: 'pending', at: d('2026-10-30T15:45:00'), note: 'Awaiting final confirmation.' },
      ],
      compensation: 'approved',
      compHistory: [
        { status: 'pending_verification', at: d('2026-10-01T10:00:00'), note: 'Eligibility check started.' },
        { status: 'awaiting_approval', at: d('2026-10-20T10:00:00'), note: 'Verified by case team.' },
        { status: 'approved', at: d('2026-11-25T14:10:00'), note: 'Approved by the panel.' },
      ],
      evidenceCount: 2,
    },
    {
      ref: 'BASS-2026-00064',
      type: 'trafficking',
      country: 'Mozambique',
      region: 'Maputo Province',
      submittedAt: d('2026-07-03T21:05:00'),
      status: 'closed',
      history: [
        { status: 'submitted', at: d('2026-07-03T21:05:00'), note: 'Report received securely.' },
        { status: 'review', at: d('2026-07-04T09:00:00'), note: 'Assigned to a case reviewer.' },
        { status: 'referred', at: d('2026-07-06T11:30:00'), note: 'Referred to partner agency.' },
        { status: 'response', at: d('2026-07-12T08:00:00'), note: 'Partners are acting on it.' },
        { status: 'pending', at: d('2026-08-18T16:00:00'), note: 'Awaiting final confirmation.' },
        { status: 'closed', at: d('2026-09-02T10:00:00'), note: 'Case closed by partners.' },
      ],
      compensation: 'paid',
      compHistory: [
        { status: 'pending_verification', at: d('2026-09-03T10:00:00'), note: 'Eligibility check started.' },
        { status: 'awaiting_approval', at: d('2026-09-15T10:00:00'), note: 'Verified by case team.' },
        { status: 'approved', at: d('2026-09-29T10:00:00'), note: 'Approved by the panel.' },
        { status: 'processing', at: d('2026-10-02T10:00:00'), note: 'Payment details confirmed.' },
        { status: 'paid', at: d('2026-10-09T10:00:00'), note: 'Payment sent.' },
      ],
      evidenceCount: 0,
      paymentRequested: true,
    },
  ];
}

export function demoNotifications(): AppNotification[] {
  return [
    {
      id: 'n1',
      kind: 'compensation',
      title: 'Compensation approved',
      body: 'BASS-2026-00071 has been approved. Provide payment details through the secure process.',
      at: d('2026-11-25T14:10:00'),
      read: false,
      ref: 'BASS-2026-00071',
    },
    {
      id: 'n2',
      kind: 'info',
      title: 'Additional information requested',
      body: 'The case team has a question about BASS-2026-00102. Answer only if it is safe to do so.',
      at: d('2026-12-01T08:30:00'),
      read: false,
      ref: 'BASS-2026-00102',
    },
    {
      id: 'n3',
      kind: 'status',
      title: 'Status updated',
      body: 'BASS-2026-00102 is now Under review.',
      at: d('2026-11-30T09:40:00'),
      read: true,
      ref: 'BASS-2026-00102',
    },
    {
      id: 'n4',
      kind: 'received',
      title: 'Report received',
      body: 'BASS-2026-00102 reached the case team.',
      at: d('2026-11-28T19:20:00'),
      read: true,
      ref: 'BASS-2026-00102',
    },
    {
      id: 'n5',
      kind: 'compensation',
      title: 'Compensation status updated',
      body: 'BASS-2026-00087 is now Pending verification.',
      at: d('2026-11-03T11:00:00'),
      read: true,
      ref: 'BASS-2026-00087',
    },
  ];
}
