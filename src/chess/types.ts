export type OpeningSide = 'white' | 'black';

export type OpeningRole = 'repertoire' | 'warning';

export interface IOpeningLine {
  id: string;
  side: OpeningSide;
  group: string;
  name: string;
  opponent: string;
  role: OpeningRole;
  /** One sentence you should be able to say before the moves count. */
  idea: string;
  /** What they are trying to do, and the reply. */
  counter: string;
  /** The mistake this line exists to prevent. */
  watch: string;
  /** SAN moves from the starting position. */
  moves: string[];
  /** Why each ply is played, in the same order as moves. */
  why: string[];
}

export interface ILineProgress {
  streak: number;
  lapses: number;
  dueAt: number;
  reviews: number;
  /** Timestamp of the last applied correct recall, if any. */
  lastSuccessAt?: number;
}

export type LineLabel = 'New' | 'Learning' | 'Known' | 'Due' | 'Review';

export interface IReviewUpdate {
  progress: ILineProgress;
  applied: boolean;
  note: string;
}
