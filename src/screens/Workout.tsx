import { useEffect, useState } from 'react';
import type { Session } from '../types';
import type { Nav } from '../nav';
import { DAYS } from '../data/days';
import { getExercise } from '../data/exercises';
import { deleteSession, finishSession } from '../db';
import { useRestTimer } from '../components/RestTimer';

export function Workout({ nav, session }: { nav: Nav; session: Session }) {
  const day = DAYS[session.dayId];
  const timer = useRestTimer();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  const mins = Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 60000);

  const total = session.entries.reduce((n, e) => n + e.sets.length, 0);
  const done = session.entries.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
  const finished = session.finishedAt !== null;

  const finish = async () => {
    if (done === 0) {
      alert('Tick off at least one set before finishing — or discard the workout.');
      return;
    }
    if (done < total && !confirm(`${total - done} sets aren't ticked. Finish anyway?`)) return;
    await finishSession(session);
    timer.stop();
    // Replace the workout screen so "back" from the summary returns home.
    nav.replace({ name: 'summary', sessionId: session.id, justFinished: true });
  };

  const discard = async () => {
    if (!confirm('Discard this workout? Logged sets will be lost.')) return;
    await deleteSession(session);
    timer.stop();
    nav.back();
  };

  return (
    <div className="screen">
      <header className="top">
        <button className="icon-btn" onClick={nav.back} aria-label="Back">
          ‹
        </button>
        <div className="title-block">
          <h1>{day.name}</h1>
          <small className="muted">
            {day.focus} · {mins} min · {done}/{total} sets
          </small>
        </div>
        <span />
      </header>

      <div className="progress">
        <div style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </div>

      <ol className="workout-list">
        {session.entries.map((e, i) => {
          const ex = getExercise(e.exerciseId);
          const item = day.items.find((it) => it.exerciseId === e.plannedExerciseId);
          const d = e.sets.filter((x) => x.done).length;
          const complete = d === e.sets.length && d > 0;
          return (
            <li key={i}>
              <button
                className={`workout-item ${complete ? 'complete' : d > 0 ? 'partial' : ''}`}
                onClick={() => nav.push({ name: 'exercise', sessionId: session.id, index: i })}
              >
                <span className="check">{complete ? '✓' : i + 1}</span>
                <span className="day-text">
                  <strong>{ex.name}</strong>
                  <small>
                    {e.sets.length} × {item?.target ?? '—'}
                    {e.exerciseId !== e.plannedExerciseId && ` · swapped for ${getExercise(e.plannedExerciseId).name}`}
                  </small>
                </span>
                <span className="muted small">
                  {d}/{e.sets.length}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {!finished && (
        <div className="actions">
          <button className="btn primary block" onClick={finish}>
            Finish workout
          </button>
          <button className="btn ghost block danger" onClick={discard}>
            Discard workout
          </button>
        </div>
      )}
    </div>
  );
}
