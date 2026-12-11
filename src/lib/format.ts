import type { LoggedSet, Measure } from '../types';

export function formatSet(set: LoggedSet, measure: Measure): string {
  switch (measure) {
    case 'duration':
      return `${set.durationSec ?? '–'} s`;
    case 'reps':
      return `${set.reps ?? '–'}`;
    case 'bodyweight_reps':
      return set.weight ? `+${set.weight} kg × ${set.reps ?? '–'}` : `${set.reps ?? '–'}`;
    default:
      return `${set.weight ?? '–'} kg × ${set.reps ?? '–'}`;
  }
}

/** "60 kg × 8, 8, 7" when weight is constant, else each set in full. */
export function formatSets(sets: LoggedSet[], measure: Measure): string {
  if (!sets.length) return '—';
  if (measure === 'weight_reps') {
    const w = sets[0].weight;
    if (sets.every((s) => s.weight === w)) return `${w ?? '–'} kg × ${sets.map((s) => s.reps ?? '–').join(', ')}`;
  }
  if (measure === 'reps') return `${sets.map((s) => s.reps ?? '–').join(', ')} reps`;
  if (measure === 'duration') return sets.map((s) => `${s.durationSec ?? '–'} s`).join(', ');
  return sets.map((s) => formatSet(s, measure)).join(', ');
}
