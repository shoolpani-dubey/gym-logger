import type { DayId, MuscleId, Session } from '../types';
import { getExercise } from '../data/exercises';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Monday 00:00 local time of the week containing `d`. */
export function startOfWeek(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (x.getDay() + 6) % 7; // Mon = 0
  x.setDate(x.getDate() - dow);
  return x;
}

export function sameWeek(a: Date, b: Date): boolean {
  return startOfWeek(a).getTime() === startOfWeek(b).getTime();
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export interface NextSuggestion {
  day: DayId;
  /** Earliest recommended date (start of day). */
  earliest: Date;
  reason: string;
}

/**
 * Rotation: A → B → C (only if still the same week) → A.
 * With 2 sessions a week you naturally do A + B, which cover every muscle group.
 * Leave at least one rest day (≈48 h) between sessions.
 */
export function suggestNext(sessions: Session[], now = new Date()): NextSuggestion {
  const finished = sessions
    .filter((s) => s.finishedAt && !s.deleted)
    .sort((a, b) => (a.finishedAt! < b.finishedAt! ? 1 : -1));
  const last = finished[0];
  if (!last) {
    return { day: 'A', earliest: startOfDay(now), reason: 'Start the rotation with Day A.' };
  }
  const lastDate = new Date(last.finishedAt!);
  const earliest = new Date(startOfDay(lastDate).getTime() + 2 * DAY_MS);
  let day: DayId;
  let reason: string;
  if (last.dayId === 'A') {
    day = 'B';
    reason = 'You did Day A last — Day B trains the rest of the body.';
  } else if (last.dayId === 'B') {
    const visitDate = earliest > now ? earliest : now;
    if (sameWeek(lastDate, visitDate)) {
      day = 'C';
      reason = 'A and B are done — Day C is your bonus session this week.';
    } else {
      day = 'A';
      reason = 'New week — start again with Day A.';
    }
  } else {
    day = 'A';
    reason = 'Day C done — back to Day A.';
  }
  return { day, earliest, reason };
}

export function describeWhen(earliest: Date, now = new Date()): string {
  const today = startOfDay(now);
  if (earliest <= today) return 'Today';
  const diff = Math.round((earliest.getTime() - today.getTime()) / DAY_MS);
  if (diff === 1) return 'Tomorrow or later';
  return `${earliest.toLocaleDateString(undefined, { weekday: 'long' })} or later`;
}

/** Sets per muscle: primary muscles count 1 per completed set, secondary 0.5. */
export function muscleVolume(sessions: Session[]): Partial<Record<MuscleId, number>> {
  const vol: Partial<Record<MuscleId, number>> = {};
  for (const s of sessions) {
    if (s.deleted) continue;
    for (const e of s.entries) {
      const done = e.sets.filter((x) => x.done).length;
      if (!done) continue;
      const ex = getExercise(e.exerciseId);
      for (const m of ex.primary) vol[m] = (vol[m] ?? 0) + done;
      for (const m of ex.secondary) vol[m] = (vol[m] ?? 0) + done * 0.5;
    }
  }
  return vol;
}

export function sessionsThisWeek(sessions: Session[], now = new Date()): Session[] {
  return sessions.filter((s) => !s.deleted && s.finishedAt && sameWeek(new Date(s.startedAt), now));
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function durationMin(s: Session): number | null {
  if (!s.finishedAt) return null;
  return Math.max(1, Math.round((new Date(s.finishedAt).getTime() - new Date(s.startedAt).getTime()) / 60000));
}
