export type ActivityId =
  | 'preschool'
  | 'lower-elementary'
  | 'upper-elementary'
  | 'kindergarten'
  | 'free-time';

export type TeachBoard = 'coverage' | 'request';

export type ClaimStatus = 'confirmed' | 'pending' | 'denied';

export type LessonSource = 'hub' | 'bring';

export interface ActivityConfig {
  id: ActivityId;
  label: string;
  description: string;
  board: TeachBoard;
  /** Confirmed signups per half hour. Null means the director decides. */
  spots: number | null;
  starts: string[];
  needsLesson: boolean;
}

export interface Claim {
  id: string;
  activity: ActivityId;
  date: string;
  start: string;
  name: string;
  email: string;
  family: string;
  lessonSource: LessonSource | null;
  lessonTitle: string;
  status: ClaimStatus;
  cancelToken: string;
  createdAt: string;
  reviewedAt: string | null;
  denyReason: string;
}

export interface WeekDoc {
  weekStart: string;
  claims: Claim[];
}

export interface SignupSlot {
  date: string;
  start: string;
}

export interface SignupInput {
  name: string;
  email: string;
  family: string;
  activity: ActivityId;
  lessonSource: LessonSource | null;
  lessonTitle: string;
  slots: SignupSlot[];
}

export interface SlotCell {
  date: string;
  start: string;
  filled: number;
  spots: number | null;
  mine: ClaimStatus | null;
  selectable: boolean;
}

export interface ActivityBoardView {
  id: ActivityId;
  label: string;
  description: string;
  board: TeachBoard;
  needsLesson: boolean;
  spots: number | null;
  starts: string[];
  cells: SlotCell[];
}

export interface MineClaim {
  id: string;
  activity: ActivityId;
  date: string;
  start: string;
  status: ClaimStatus;
  denyReason: string;
  lessonTitle: string;
  weekStart: string;
}

export interface MineSummary {
  confirmedHours: number;
  pendingHours: number;
  claims: MineClaim[];
}

export interface LeaderboardEntry {
  family: string;
  hours: number;
}

export interface BoardView {
  weekStart: string;
  days: string[];
  prevWeek: string | null;
  nextWeek: string | null;
  coverage: ActivityBoardView[];
  requests: ActivityBoardView[];
  leaderboard: LeaderboardEntry[];
  mine: MineSummary | null;
}

export interface ReviewClaim {
  id: string;
  weekStart: string;
  activity: ActivityId;
  date: string;
  start: string;
  name: string;
  email: string;
  family: string;
  lessonSource: LessonSource | null;
  lessonTitle: string;
  status: ClaimStatus;
  denyReason: string;
  createdAt: string;
  past: boolean;
}

export interface StorageReport {
  bytes: number;
  objects: number;
  largest: number;
  budgetBytes: number;
  percent: number;
  measuredAt: string;
  limits: {
    maxObjectBytes: number;
    maxMetadataBytes: number;
    functionTmpBytes: number;
    perObjectLabel: string;
    metadataLabel: string;
    functionTmpLabel: string;
    budgetLabel: string;
    quotaNote: string;
  };
}

export interface CreatedClaim {
  id: string;
  cancelToken: string;
  activity: ActivityId;
  date: string;
  start: string;
  status: ClaimStatus;
  weekStart: string;
}
