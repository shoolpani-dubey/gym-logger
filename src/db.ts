import Dexie, { type EntityTable } from 'dexie';
import type { DayId, LoggedSet, Session } from './types';
import { DAYS } from './data/days';
import { getExercise } from './data/exercises';

/** Local, offline-first store (IndexedDB). */
export const db = new Dexie('gym-logger') as Dexie & {
  sessions: EntityTable<Session, 'id'>;
};

db.version(1).stores({
  sessions: 'id, dayId, startedAt, finishedAt, updatedAt',
});

const now = () => new Date().toISOString();

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** All non-deleted sessions, newest first. */
export async function allSessions(): Promise<Session[]> {
  const rows = await db.sessions.orderBy('startedAt').reverse().toArray();
  return rows.filter((s) => !s.deleted);
}

export async function inProgressSession(): Promise<Session | undefined> {
  return (await allSessions()).find((s) => s.finishedAt === null);
}

/** The most recent finished session where this exercise had at least one completed set. */
export function lastTimeFor(
  sessions: Session[],
  exerciseId: string,
  excludeSessionId?: string,
): { date: string; sets: LoggedSet[] } | null {
  for (const s of sessions) {
    if (s.id === excludeSessionId || s.finishedAt === null || s.deleted) continue;
    const entry = s.entries.find((e) => e.exerciseId === exerciseId);
    const done = entry?.sets.filter((x) => x.done) ?? [];
    if (done.length) return { date: s.startedAt, sets: done };
  }
  return null;
}

/** Pre-fill sets from last time (values only, not ticked). */
export function prefillSets(sessions: Session[], exerciseId: string, count: number): LoggedSet[] {
  const last = lastTimeFor(sessions, exerciseId);
  const measure = getExercise(exerciseId).measure;
  return Array.from({ length: count }, (_, i) => {
    const src = last?.sets[Math.min(i, last.sets.length - 1)];
    const set: LoggedSet = { done: false };
    if (measure === 'duration') set.durationSec = src?.durationSec;
    else {
      set.reps = src?.reps;
      if (measure !== 'reps') set.weight = src?.weight ?? (measure === 'bodyweight_reps' ? 0 : undefined);
    }
    return set;
  });
}

export async function startSession(dayId: DayId): Promise<Session> {
  const sessions = await allSessions();
  const t = now();
  const session: Session = {
    id: uuid(),
    dayId,
    startedAt: t,
    finishedAt: null,
    entries: DAYS[dayId].items.map((item) => ({
      exerciseId: item.exerciseId,
      plannedExerciseId: item.exerciseId,
      sets: prefillSets(sessions, item.exerciseId, item.sets),
    })),
    createdAt: t,
    updatedAt: t,
    syncedAt: null,
    deleted: false,
  };
  await db.sessions.add(session);
  return session;
}

export async function saveSession(session: Session): Promise<void> {
  await db.sessions.put({ ...session, updatedAt: now() });
}

export async function finishSession(session: Session): Promise<void> {
  await saveSession({ ...session, finishedAt: now() });
}

export async function deleteSession(session: Session): Promise<void> {
  // Soft delete so the deletion can be synced later.
  await saveSession({ ...session, deleted: true });
}

export async function swapExercise(session: Session, index: number, newExerciseId: string): Promise<void> {
  const sessions = await allSessions();
  const entries = session.entries.slice();
  const old = entries[index];
  entries[index] = {
    ...old,
    exerciseId: newExerciseId,
    sets: prefillSets(sessions, newExerciseId, old.sets.length),
  };
  await saveSession({ ...session, entries });
}

// ── Backup ─────────────────────────────────────────────────
export async function exportJson(): Promise<string> {
  const sessions = await db.sessions.toArray();
  return JSON.stringify({ app: 'gym-logger', version: 1, exportedAt: now(), sessions }, null, 2);
}

export async function importJson(text: string): Promise<number> {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.sessions)) throw new Error('Not a Gym Logger backup file');
  const incoming = data.sessions as Session[];
  let count = 0;
  await db.transaction('rw', db.sessions, async () => {
    for (const s of incoming) {
      const existing = await db.sessions.get(s.id);
      // Keep whichever copy was edited last.
      if (!existing || existing.updatedAt < s.updatedAt) {
        await db.sessions.put(s);
        count++;
      }
    }
  });
  return count;
}
