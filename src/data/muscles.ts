import type { MuscleId } from '../types';

export interface MuscleInfo {
  id: MuscleId;
  label: string;
  /** One of the 11 groups from the training notes. */
  group: string;
}

export const MUSCLES: Record<MuscleId, MuscleInfo> = {
  'front-delts': { id: 'front-delts', label: 'Front shoulders', group: 'Shoulders' },
  'side-delts': { id: 'side-delts', label: 'Side shoulders', group: 'Shoulders' },
  'rear-delts': { id: 'rear-delts', label: 'Rear shoulders', group: 'Shoulders' },
  chest: { id: 'chest', label: 'Chest', group: 'Chest' },
  lats: { id: 'lats', label: 'Lats', group: 'Back' },
  'upper-back': { id: 'upper-back', label: 'Traps & middle back', group: 'Back' },
  'lower-back': { id: 'lower-back', label: 'Lower back', group: 'Back' },
  biceps: { id: 'biceps', label: 'Biceps & brachialis', group: 'Biceps' },
  triceps: { id: 'triceps', label: 'Triceps', group: 'Triceps' },
  forearms: { id: 'forearms', label: 'Forearms', group: 'Forearms' },
  abs: { id: 'abs', label: 'Abs', group: 'Abs' },
  obliques: { id: 'obliques', label: 'Obliques', group: 'Abs' },
  glutes: { id: 'glutes', label: 'Glutes', group: 'Glutes' },
  quads: { id: 'quads', label: 'Quads', group: 'Quads' },
  hamstrings: { id: 'hamstrings', label: 'Hamstrings', group: 'Hamstrings' },
  calves: { id: 'calves', label: 'Calves', group: 'Calves' },
};

export const MUSCLE_IDS = Object.keys(MUSCLES) as MuscleId[];
