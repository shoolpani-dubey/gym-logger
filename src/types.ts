export type MuscleId =
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'chest'
  | 'lats'
  | 'upper-back'
  | 'lower-back'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

/** How an exercise is measured. */
export type Measure =
  | 'weight_reps' // kg × reps
  | 'bodyweight_reps' // reps, optional added kg (pull-ups, dips)
  | 'reps' // reps only (push-ups, crunches)
  | 'duration'; // seconds (planks)

export interface Exercise {
  id: string;
  name: string;
  measure: Measure;
  primary: MuscleId[];
  secondary: MuscleId[];
  cues: string[];
  /** Optional curated YouTube video id. Falls back to a YouTube search. */
  youtubeId?: string;
  /** Rest between sets, seconds. */
  rest: number;
  /** Alternatives when equipment is busy. */
  swaps: string[];
}

export type DayId = 'A' | 'B' | 'C';

export interface DayItem {
  exerciseId: string;
  sets: number;
  target: string; // e.g. "6–8", "30–45 s"
}

export interface DayTemplate {
  id: DayId;
  name: string;
  focus: string;
  items: DayItem[];
}

export interface LoggedSet {
  weight?: number; // kg (added kg for bodyweight)
  reps?: number;
  durationSec?: number;
  done: boolean;
}

export interface SessionEntry {
  /** Exercise actually performed. */
  exerciseId: string;
  /** Exercise in the day template (differs when swapped). */
  plannedExerciseId: string;
  sets: LoggedSet[];
}

/**
 * A workout. Stored locally in IndexedDB; shaped to map 1:1 onto a
 * Firestore document (users/{uid}/sessions/{id}) when sync is added.
 */
export interface Session {
  id: string;
  dayId: DayId;
  startedAt: string; // ISO
  finishedAt: string | null; // null while in progress
  entries: SessionEntry[];
  createdAt: string;
  updatedAt: string;
  /** When this version was last uploaded. null = never uploaded. */
  syncedAt: string | null;
  /** Soft delete so deletions can sync too. */
  deleted: boolean;
}
