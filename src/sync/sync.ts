import { db } from '../db';
import type { Session } from '../types';

/**
 * Anything that can store sessions remotely. Firebase/Firestore will implement
 * this later — see FIREBASE.md. Upserts must be idempotent (keyed by session.id).
 */
export interface RemoteStore {
  upsertSessions(sessions: Session[]): Promise<void>;
}

/** Sessions never uploaded, or edited since the last upload. In-progress workouts are skipped. */
export async function pendingSessions(): Promise<Session[]> {
  const all = await db.sessions.toArray();
  return all.filter((s) => s.finishedAt !== null && (s.syncedAt === null || s.updatedAt > s.syncedAt));
}

/**
 * Upload every pending local session, then mark it synced.
 * Safe to call on every app start / when the device comes back online.
 */
export async function syncPending(remote: RemoteStore): Promise<number> {
  const pending = await pendingSessions();
  if (!pending.length) return 0;
  await remote.upsertSessions(pending);
  await db.transaction('rw', db.sessions, async () => {
    for (const s of pending) {
      const current = await db.sessions.get(s.id);
      // Only mark synced if it wasn't edited while uploading.
      if (current && current.updatedAt === s.updatedAt) {
        await db.sessions.update(s.id, { syncedAt: s.updatedAt });
      }
    }
  });
  return pending.length;
}
