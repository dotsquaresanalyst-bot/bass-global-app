export type IncidentType = 'trafficking' | 'sexual' | 'child' | 'other';

export type ReportStatus =
  | 'submitted'
  | 'review'
  | 'referred'
  | 'response'
  | 'pending'
  | 'closed';

export type CompStatus =
  | 'not_eligible'
  | 'pending_verification'
  | 'awaiting_approval'
  | 'approved'
  | 'processing'
  | 'paid';

export interface StatusEvent<S> {
  status: S;
  at: string; // ISO
  note: string;
}

export interface Report {
  ref: string;
  type: IncidentType;
  country: string;
  region: string;
  submittedAt: string;
  status: ReportStatus;
  history: StatusEvent<ReportStatus>[];
  compensation: CompStatus;
  compHistory: StatusEvent<CompStatus>[];
  evidenceCount: number;
  paymentRequested?: boolean;
}

export type NotificationKind = 'submitted' | 'received' | 'status' | 'info' | 'compensation';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
  ref?: string;
}

export interface Settings {
  statusUpdates: boolean;
  compensationUpdates: boolean;
  discreet: boolean;
  appLock: boolean;
  hidePreview: boolean;
  approxLocation: boolean;
  language: string;
}

export type EvidenceKind = 'photo' | 'video' | 'document';

export interface EvidenceFile {
  id: string;
  name: string;
  kind: EvidenceKind;
  size: number;
  progress: number;
  state: 'uploading' | 'done' | 'error';
  error?: string;
}

export interface Draft {
  type: IncidentType | null;
  lat: number | null;
  lng: number | null;
  country: string;
  region: string;
  locationNote: string;
  description: string;
  date: string;
  time: string;
  people: string;
  observations: string;
  evidence: EvidenceFile[];
  declaration: boolean;
}
