import type { DayId, DayTemplate } from '../types';

export const DAYS: Record<DayId, DayTemplate> = {
  A: {
    id: 'A',
    name: 'Day A',
    focus: 'Squat & push',
    items: [
      { exerciseId: 'squat', sets: 3, target: '6–8' },
      { exerciseId: 'bench-flat', sets: 3, target: '6–8' },
      { exerciseId: 'lat-pulldown', sets: 3, target: '8–10' },
      { exerciseId: 'lateral-raise', sets: 3, target: '12–15' },
      { exerciseId: 'leg-curl', sets: 3, target: '10–12' },
      { exerciseId: 'overhead-ext', sets: 2, target: '10–12' },
      { exerciseId: 'standing-calf', sets: 3, target: '10–15' },
      { exerciseId: 'crunch', sets: 2, target: '15' },
    ],
  },
  B: {
    id: 'B',
    name: 'Day B',
    focus: 'Hinge & pull',
    items: [
      { exerciseId: 'rdl', sets: 3, target: '8' },
      { exerciseId: 'bent-row', sets: 3, target: '8–10' },
      { exerciseId: 'bench-incline', sets: 3, target: '8–10' },
      { exerciseId: 'lunge', sets: 2, target: '10 / leg' },
      { exerciseId: 'reverse-fly', sets: 3, target: '12–15' },
      { exerciseId: 'hammer-curl', sets: 2, target: '10–12' },
      { exerciseId: 'seated-calf', sets: 3, target: '12–15' },
      { exerciseId: 'plank', sets: 2, target: '30–45 s' },
      { exerciseId: 'side-plank', sets: 2, target: '30–45 s / side' },
    ],
  },
  C: {
    id: 'C',
    name: 'Day C',
    focus: 'Bonus day — mix',
    items: [
      { exerciseId: 'leg-press', sets: 3, target: '10–12' },
      { exerciseId: 'hip-thrust', sets: 3, target: '8–10' },
      { exerciseId: 'pull-up', sets: 3, target: 'max' },
      { exerciseId: 'dips', sets: 3, target: '8–12' },
      { exerciseId: 'lateral-raise', sets: 2, target: '12–15' },
      { exerciseId: 'biceps-curl', sets: 2, target: '10–12' },
      { exerciseId: 'pushdown', sets: 2, target: '10–12' },
      { exerciseId: 'wrist-curl', sets: 2, target: '12–15' },
      { exerciseId: 'reverse-curl', sets: 2, target: '12–15' },
      { exerciseId: 'leg-raise', sets: 2, target: '12' },
    ],
  },
};

export const DAY_IDS: DayId[] = ['A', 'B', 'C'];
