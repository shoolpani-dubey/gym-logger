# Adding Firebase later

The app already stores data in a sync-ready shape, so no migration is needed.

- **Unique ids.** Every session has a UUID `id`, which becomes the Firestore document id.
- **Change tracking.** Each session has `updatedAt` and `syncedAt`. A session is *pending* when `syncedAt` is `null` or older than `updatedAt`.
- **Soft deletes.** Deletes set `deleted: true` instead of removing the record, so deletions sync too.
- **Sync logic is already written.** `src/sync/sync.ts` has `pendingSessions()` and `syncPending(remote)`. It skips in-progress workouts, and it only marks a session synced if nobody edited it during the upload.

## Steps

1. Install the Firebase SDK:

   ```bash
   npm install firebase
   ```

2. Create `src/sync/firebase.ts`, which implements `RemoteStore`:

   ```ts
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';
   import { getFirestore, writeBatch, doc } from 'firebase/firestore';
   import type { RemoteStore } from './sync';

   const app = initializeApp({ /* your config */ });
   const auth = getAuth(app);
   const fs = getFirestore(app);

   export const firestoreRemote: RemoteStore = {
     async upsertSessions(sessions) {
       const uid = auth.currentUser?.uid;
       if (!uid) throw new Error('Not signed in');
       // A Firestore batch is limited to 500 writes; chunk if needed.
       const batch = writeBatch(fs);
       for (const s of sessions) batch.set(doc(fs, 'users', uid, 'sessions', s.id), s);
       await batch.commit();
     },
   };
   ```

3. After the user signs in, and whenever the device comes back online, upload the local log:

   ```ts
   import { syncPending } from './sync/sync';
   import { firestoreRemote } from './sync/firebase';

   const run = () => syncPending(firestoreRemote).catch(console.error);
   run();
   window.addEventListener('online', run);
   ```

   On the first sign-in this uploads every workout already logged on the phone.

4. Optional: pull sessions from other devices. Read `users/{uid}/sessions` and merge them into Dexie with "newer `updatedAt` wins". `importJson()` in `db.ts` already uses that rule.

## Firestore rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid}/sessions/{id} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
