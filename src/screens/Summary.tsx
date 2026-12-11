import { useMemo, useState } from 'react';
import type { MuscleId, Session } from '../types';
import type { Nav } from '../nav';
import { DAYS } from '../data/days';
import { getExercise } from '../data/exercises';
import { deleteSession } from '../db';
import { describeWhen, durationMin, formatDate, muscleVolume, suggestNext } from '../lib/plan';
import { formatSets } from '../lib/format';
import { BodyMap } from '../components/BodyMap';
import { MuscleSheet } from '../components/MuscleSheet';

interface Props {
  nav: Nav;
  session: Session;
  sessions: Session[];
  justFinished?: boolean;
}

export function Summary({ nav, session, sessions, justFinished }: Props) {
  const day = DAYS[session.dayId];
  const vol = useMemo(() => muscleVolume([session]), [session]);
  const doneIds = useMemo(
    () => new Set(session.entries.filter((e) => e.sets.some((x) => x.done)).map((e) => e.exerciseId)),
    [session],
  );
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  const sets = session.entries.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
  const next = suggestNext(sessions);
  const mins = durationMin(session);

  const remove = async () => {
    if (!confirm('Delete this workout from your log?')) return;
    await deleteSession(session);
    nav.back();
  };

  return (
    <div className="screen">
      <header className="top">
        <button className="icon-btn" onClick={nav.back} aria-label="Back">
          ‹
        </button>
        <div className="title-block">
          <small className="muted">{justFinished ? 'Workout complete' : formatDate(session.startedAt)}</small>
          <h1>
            {day.name} · {day.focus}
          </h1>
        </div>
        <span />
      </header>

      <div className="stats">
        <div>
          <strong>{sets}</strong>
          <small>{sets === 1 ? 'set' : 'sets'}</small>
        </div>
        <div>
          <strong>{doneIds.size}</strong>
          <small>{doneIds.size === 1 ? 'exercise' : 'exercises'}</small>
        </div>
        <div>
          <strong>{mins ?? '—'}</strong>
          <small>{mins === 1 ? 'minute' : 'minutes'}</small>
        </div>
      </div>

      {justFinished && (
        <section className="card accent">
          <p className="eyebrow">Next time · {describeWhen(next.earliest)}</p>
          <h2>
            {DAYS[next.day].name} · {DAYS[next.day].focus}
          </h2>
          <p className="muted">{next.reason}</p>
        </section>
      )}

      <section className="card">
        <h3>Muscles worked</h3>
        <BodyMap volume={vol} onSelect={setMuscle} selected={muscle} />
      </section>

      <section className="card">
        <h3>What you did</h3>
        <ul className="plain summary-list">
          {session.entries.map((e, i) => {
            const ex = getExercise(e.exerciseId);
            const done = e.sets.filter((x) => x.done);
            return (
              <li key={i} className={done.length ? '' : 'skipped'}>
                <strong>{ex.name}</strong>
                <span>{done.length ? formatSets(done, ex.measure) : 'skipped'}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {justFinished ? (
        <button className="btn primary block" onClick={nav.back}>
          Done
        </button>
      ) : (
        <button className="btn ghost block danger" onClick={remove}>
          Delete workout
        </button>
      )}

      {muscle && (
        <MuscleSheet
          muscle={muscle}
          onClose={() => setMuscle(null)}
          contextLabel="this workout"
          contextSets={vol[muscle]}
          doneExerciseIds={doneIds}
        />
      )}
    </div>
  );
}
