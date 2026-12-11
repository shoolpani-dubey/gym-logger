import { useState } from 'react';
import type { LoggedSet, Measure, MuscleId, Session } from '../types';
import type { Nav } from '../nav';
import { DAYS } from '../data/days';
import { getExercise } from '../data/exercises';
import { lastTimeFor, saveSession, swapExercise } from '../db';
import { formatDate } from '../lib/plan';
import { formatSets } from '../lib/format';
import { HowTo, MuscleChips } from '../components/HowTo';
import { MuscleSheet } from '../components/MuscleSheet';
import { Sheet } from '../components/Sheet';
import { useRestTimer } from '../components/RestTimer';

type Draft = { weight: string; reps: string; durationSec: string; done: boolean };

const toDraft = (s: LoggedSet): Draft => ({
  weight: s.weight === undefined ? '' : String(s.weight),
  reps: s.reps === undefined ? '' : String(s.reps),
  durationSec: s.durationSec === undefined ? '' : String(s.durationSec),
  done: s.done,
});

const num = (v: string): number | undefined => {
  if (v.trim() === '') return undefined;
  const n = Number(v.replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
};

function fromDraft(d: Draft, measure: Measure): LoggedSet {
  const s: LoggedSet = { done: d.done };
  if (measure === 'duration') s.durationSec = num(d.durationSec);
  else {
    s.reps = num(d.reps);
    if (measure !== 'reps') s.weight = num(d.weight);
  }
  return s;
}

function isFilled(d: Draft, measure: Measure): boolean {
  if (measure === 'duration') return num(d.durationSec) !== undefined;
  if (measure === 'weight_reps') return num(d.reps) !== undefined && num(d.weight) !== undefined;
  return num(d.reps) !== undefined;
}

interface Props {
  nav: Nav;
  session: Session;
  index: number;
  sessions: Session[];
}

export function ExerciseScreen({ nav, session, index, sessions }: Props) {
  const entry = session.entries[index];
  const ex = getExercise(entry.exerciseId);
  const day = DAYS[session.dayId];
  const item = day.items.find((it) => it.exerciseId === entry.plannedExerciseId);
  const last = lastTimeFor(sessions, ex.id, session.id);
  const timer = useRestTimer();
  const readOnly = session.finishedAt !== null;

  const [drafts, setDrafts] = useState<Draft[]>(() => entry.sets.map(toDraft));
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  const [swapOpen, setSwapOpen] = useState(false);

  const persist = (next: Draft[]) => {
    setDrafts(next);
    const entries = session.entries.slice();
    entries[index] = { ...entry, sets: next.map((d) => fromDraft(d, ex.measure)) };
    void saveSession({ ...session, entries });
  };

  const update = (i: number, patch: Partial<Draft>) => persist(drafts.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  const toggle = (i: number) => {
    const d = drafts[i];
    if (!d.done && !isFilled(d, ex.measure)) return;
    update(i, { done: !d.done });
    if (!d.done) timer.start(ex.rest);
  };

  const addSet = () => {
    const prev = drafts[drafts.length - 1];
    persist([...drafts, prev ? { ...prev, done: false } : { weight: '', reps: '', durationSec: '', done: false }]);
  };
  const removeSet = () => drafts.length > 1 && persist(drafts.slice(0, -1));

  const doSwap = async (id: string) => {
    if (drafts.some((d) => d.done) && !confirm('Swapping clears the sets you ticked for this exercise. Swap anyway?')) return;
    setSwapOpen(false);
    // The screen re-mounts (keyed by exercise id) with the new exercise's pre-filled sets.
    await swapExercise(session, index, id);
  };

  const goTo = (i: number) => nav.replace({ name: 'exercise', sessionId: session.id, index: i });
  const isLast = index === session.entries.length - 1;
  const swapIds = Array.from(new Set([entry.plannedExerciseId, ...getExercise(entry.plannedExerciseId).swaps])).filter(
    (id) => id !== ex.id,
  );

  const cols =
    ex.measure === 'duration'
      ? ['Seconds']
      : ex.measure === 'reps'
        ? ['Reps']
        : ex.measure === 'bodyweight_reps'
          ? ['+kg', 'Reps']
          : ['kg', 'Reps'];

  return (
    <div className="screen">
      <header className="top">
        <button className="icon-btn" onClick={nav.back} aria-label="Back to workout">
          ‹
        </button>
        <div className="title-block">
          <small className="muted">
            {day.name} · {index + 1} of {session.entries.length}
          </small>
          <h1>{ex.name}</h1>
        </div>
        <span />
      </header>

      <section className="card">
        <div className="row-between">
          <span className="eyebrow">Target</span>
          <strong>
            {entry.sets.length} × {item?.target ?? '—'}
          </strong>
        </div>
        <div className="row-between last-time">
          <span className="eyebrow">Last time</span>
          {last ? (
            <span>
              <strong>{formatSets(last.sets, ex.measure)}</strong>{' '}
              <small className="muted">· {formatDate(last.date)}</small>
            </span>
          ) : (
            <span className="muted">First time — no history yet</span>
          )}
        </div>
      </section>

      <section className="card">
        <table className="sets">
          <thead>
            <tr>
              <th>Set</th>
              {cols.map((c) => (
                <th key={c}>{c}</th>
              ))}
              <th>Done</th>
            </tr>
          </thead>
          <tbody>
            {drafts.map((d, i) => (
              <tr key={i} className={d.done ? 'done' : ''}>
                <td className="set-no">{i + 1}</td>
                {ex.measure === 'duration' ? (
                  <td>
                    <input
                      inputMode="numeric"
                      value={d.durationSec}
                      placeholder="s"
                      disabled={readOnly}
                      onChange={(e) => update(i, { durationSec: e.target.value })}
                      aria-label={`Set ${i + 1} seconds`}
                    />
                  </td>
                ) : (
                  <>
                    {ex.measure !== 'reps' && (
                      <td>
                        <input
                          inputMode="decimal"
                          value={d.weight}
                          placeholder={ex.measure === 'bodyweight_reps' ? '0' : 'kg'}
                          disabled={readOnly}
                          onChange={(e) => update(i, { weight: e.target.value })}
                          aria-label={`Set ${i + 1} weight`}
                        />
                      </td>
                    )}
                    <td>
                      <input
                        inputMode="numeric"
                        value={d.reps}
                        placeholder="reps"
                        disabled={readOnly}
                        onChange={(e) => update(i, { reps: e.target.value })}
                        aria-label={`Set ${i + 1} reps`}
                      />
                    </td>
                  </>
                )}
                <td>
                  <button
                    className={`tick ${d.done ? 'on' : ''}`}
                    onClick={() => toggle(i)}
                    disabled={readOnly || (!d.done && !isFilled(d, ex.measure))}
                    aria-label={d.done ? `Untick set ${i + 1}` : `Tick set ${i + 1}`}
                  >
                    ✓
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!readOnly && (
          <div className="row-between set-buttons">
            <button className="btn ghost small" onClick={removeSet} disabled={drafts.length <= 1}>
              − Remove set
            </button>
            <button className="btn ghost small" onClick={addSet}>
              + Add set
            </button>
          </div>
        )}
        {!readOnly && (
          <p className="hint">
            {last
              ? 'Filled in from last time. Change anything that differs, then tick the set.'
              : 'Enter what you did, then tick the set.'}
          </p>
        )}
      </section>

      <section className="card">
        <h3>How to do it</h3>
        <HowTo ex={ex} />
        <h3>Muscles</h3>
        <MuscleChips ex={ex} onMuscle={setMuscle} />
      </section>

      {!readOnly && swapIds.length > 0 && (
        <button className="btn ghost block" onClick={() => setSwapOpen(true)}>
          ⇄ Equipment busy? Swap exercise
        </button>
      )}

      <nav className="ex-nav">
        <button className="btn" disabled={index === 0} onClick={() => goTo(index - 1)}>
          ‹ Previous
        </button>
        {isLast ? (
          <button className="btn primary" onClick={nav.back}>
            Back to workout
          </button>
        ) : (
          <button className="btn primary" onClick={() => goTo(index + 1)}>
            Next ›
          </button>
        )}
      </nav>

      {muscle && <MuscleSheet muscle={muscle} onClose={() => setMuscle(null)} />}

      {swapOpen && (
        <Sheet title="Swap exercise" onClose={() => setSwapOpen(false)}>
          <p className="muted">Alternatives that train the same muscles:</p>
          <ul className="ex-list">
            {swapIds.map((id) => {
              const alt = getExercise(id);
              return (
                <li key={id}>
                  <button className="swap-option" onClick={() => doSwap(id)}>
                    <strong>{alt.name}</strong>
                    {id === entry.plannedExerciseId && <span className="badge">original</span>}
                    <MuscleChips ex={alt} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}
    </div>
  );
}
