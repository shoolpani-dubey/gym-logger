# Gym Logger

An offline-first workout logger (PWA) for a 3-day full-body plan. On 2-day weeks you do Day A and Day B, and those two still cover all 11 muscle groups.

## Features

- **Next-day suggestion.** The app rotates A → B → C (C only in the same week) → A, and leaves at least one rest day between sessions. You can still pick any day yourself.
- **Set logging.** Each exercise shows a target and what you did last time. Set values are filled in from last time, so usually you just tick each set.
- **Rest timer.** It starts automatically when you tick a set, and the phone vibrates when the rest is over.
- **Form help.** Each exercise has form cues and a YouTube link, and tags the muscles it works.
- **Exercise swap.** If equipment is busy, you can swap to an alternative that trains the same muscles.
- **Body map.** Front and back views show the muscles a workout worked, or the whole week. Tap a muscle to see the exercises for it and how to do them.
- **History, backup and offline use.** History is grouped by week. You can export and import JSON backups. Everything works offline, and the data stays on the device in IndexedDB.

## Run

```bash
npm install
npm run dev       # http://localhost:5173 (also on your LAN with --host)
npm run build     # production build in dist/
npm run preview   # serve the build (service worker active)
```

**To install it on your phone,** deploy `dist/` to any HTTPS host (Firebase Hosting, Netlify, Vercel). Then:

- **Android (Chrome):** menu → *Install app*.
- **iPhone (Safari):** Share → *Add to Home Screen*.

Service workers need HTTPS, except on `localhost`.

## Project layout

```
src/
  data/exercises.ts   exercise library: muscles, cues, rest time, swaps, optional youtubeId
  data/days.ts        Day A / B / C templates (sets × target)
  data/muscles.ts     muscle ids → labels and the 11 groups
  db.ts               Dexie (IndexedDB) store, last-time lookup, prefill, backup
  lib/plan.ts         next-day rotation, weekly volume per muscle
  sync/sync.ts        sync interface, ready for Firebase (see FIREBASE.md)
  components/         BodyMap (SVG), MuscleSheet, HowTo, RestTimer, Sheet
  screens/            Home, Workout, ExerciseScreen, Summary, History, Settings
```

## Customising

- **Change the plan:** edit `src/data/days.ts`.
- **Add a curated video:** set `youtubeId` on an exercise in `src/data/exercises.ts`. Without one, the link opens a YouTube search for that exercise.
- **Body map counting:** primary muscles count 1 per completed set, secondary muscles count 0.5.
