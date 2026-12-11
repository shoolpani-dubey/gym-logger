import type { MuscleId } from '../types';
import { MUSCLES } from '../data/muscles';
import { EXERCISE_LIST } from '../data/exercises';
import { Sheet } from './Sheet';
import { HowTo } from './HowTo';

interface Props {
  muscle: MuscleId;
  onClose: () => void;
  /** e.g. "this workout" / "this week" */
  contextLabel?: string;
  contextSets?: number;
  /** Exercises performed in that context. */
  doneExerciseIds?: Set<string>;
}

export function MuscleSheet({ muscle, onClose, contextLabel, contextSets, doneExerciseIds }: Props) {
  const info = MUSCLES[muscle];
  const primary = EXERCISE_LIST.filter((e) => e.primary.includes(muscle));
  const secondary = EXERCISE_LIST.filter((e) => e.secondary.includes(muscle));
  const sortDoneFirst = <T extends { id: string }>(xs: T[]) =>
    [...xs].sort((a, b) => Number(doneExerciseIds?.has(b.id) ?? 0) - Number(doneExerciseIds?.has(a.id) ?? 0));

  const renderList = (xs: typeof primary) => (
    <ul className="ex-list">
      {sortDoneFirst(xs).map((ex) => (
        <li key={ex.id}>
          <details>
            <summary>
              <span>{ex.name}</span>
              {doneExerciseIds?.has(ex.id) && <span className="badge">done {contextLabel}</span>}
            </summary>
            <HowTo ex={ex} />
          </details>
        </li>
      ))}
    </ul>
  );

  return (
    <Sheet title={info.label} onClose={onClose}>
      <p className="muted">
        Group: {info.group}
        {contextLabel !== undefined && (
          <>
            {' · '}
            {contextSets ? `${+contextSets.toFixed(1)} sets ${contextLabel}` : `not trained ${contextLabel}`}
          </>
        )}
      </p>
      <h3>Main exercises</h3>
      {renderList(primary)}
      {secondary.length > 0 && (
        <>
          <h3>Also works it</h3>
          {renderList(secondary)}
        </>
      )}
      <p className="hint">Secondary exercises count as half a set on the map.</p>
    </Sheet>
  );
}
