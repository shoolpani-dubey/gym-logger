import { useMemo, useState } from 'react';
import type { DayId, MuscleId, Session } from '../types';
import type { Nav } from '../nav';
import { DAYS, DAY_IDS } from '../data/days';
import { getExercise } from '../data/exercises';
import { startSession } from '../db';
import { describeWhen, formatDate, muscleVolume, sessionsThisWeek, suggestNext } from '../lib/plan';
import { BodyMap } from '../components/BodyMap';
import { MuscleSheet } from '../components/MuscleSheet';

export function Home({ nav, sessions }: { nav: Nav; sessions: Session[] }) {
  const inProgress = sessions.find((s) => s.finishedAt === null);
  const next = suggestNext(sessions);
  const week = sessionsThisWeek(sessions);
  const weekVol = useMemo(() => muscleVolume(week), [week]);
  const weekDone = useMemo(() => new Set(week.flatMap((s) => s.entries.filter((e) => e.sets.some((x) => x.done)).map((e) => e.exerciseId))), [week]);
  const recent = sessions.filter((s) => s.finishedAt).slice(0, 3);
  const [muscle, setMuscle] = useState<MuscleId | null>(null);
  const [preview, setPreview] = useState<DayId | null>(null);

  const start = async (day: DayId) => {
    const s = await startSession(day);
    nav.push({ name: 'workout', sessionId: s.id });
  };

  return (
    <div className="screen">
      <header className="top">
        <h1>Gym Logger</h1>
        <button className="icon-btn" onClick={() => nav.push({ name: 'settings' })} aria-label="Settings">
          ⚙
        </button>
      </header>

      {inProgress ? (
        <section className="card accent">
          <p className="eyebrow">Workout in progress</p>
          <h2>
            {DAYS[inProgress.dayId].name} · {DAYS[inProgress.dayId].focus}
          </h2>
          <p className="muted">
            {inProgress.entries.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0)} of{' '}
            {inProgress.entries.reduce((n, e) => n + e.sets.length, 0)} sets done · started{' '}
            {new Date(inProgress.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <button className="btn primary block" onClick={() => nav.push({ name: 'workout', sessionId: inProgress.id })}>
            Resume workout
          </button>
        </section>
      ) : (
        <section className="card accent">
          <p className="eyebrow">Next up · {describeWhen(next.earliest)}</p>
          <h2>
            {DAYS[next.day].name} · {DAYS[next.day].focus}
          </h2>
          <p className="muted">{next.reason}</p>
          <button className="btn primary block" onClick={() => start(next.day)}>
            Start {DAYS[next.day].name}
          </button>
        </section>
      )}

      <section>
        <h3 className="section-title">Or pick a day</h3>
        <div className="day-list">
          {DAY_IDS.map((id) => {
            const d = DAYS[id];
            const open = preview === id;
            return (
              <div key={id} className={`day-card ${next.day === id && !inProgress ? 'suggested' : ''}`}>
                <button className="day-head" onClick={() => setPreview(open ? null : id)} aria-expanded={open}>
                  <span className="day-letter">{id}</span>
                  <span className="day-text">
                    <strong>{d.focus}</strong>
                    <small>{d.items.length} exercises</small>
                  </span>
                  <span className="chev">{open ? '▾' : '▸'}</span>
                </button>
                {open && (
                  <div className="day-body">
                    <ul className="plain">
                      {d.items.map((it) => (
                        <li key={it.exerciseId}>
                          {getExercise(it.exerciseId).name}{' '}
                          <span className="muted">
                            {it.sets} × {it.target}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <button className="btn block" disabled={!!inProgress} onClick={() => start(id)}>
                      {inProgress ? 'Finish the current workout first' : `Start ${d.name}`}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <div className="row-between">
          <h3>This week</h3>
          <span className="muted">
            {week.length} session{week.length === 1 ? '' : 's'}
          </span>
        </div>
        <BodyMap volume={weekVol} onSelect={setMuscle} selected={muscle} />
      </section>

      <section>
        <div className="row-between">
          <h3 className="section-title">Recent</h3>
          {sessions.some((s) => s.finishedAt) && (
            <button className="link" onClick={() => nav.push({ name: 'history' })}>
              All history
            </button>
          )}
        </div>
        {recent.length === 0 && <p className="muted">No workouts logged yet.</p>}
        {recent.map((s) => (
          <SessionRow key={s.id} s={s} onClick={() => nav.push({ name: 'summary', sessionId: s.id })} />
        ))}
      </section>

      {muscle && (
        <MuscleSheet
          muscle={muscle}
          onClose={() => setMuscle(null)}
          contextLabel="this week"
          contextSets={weekVol[muscle]}
          doneExerciseIds={weekDone}
        />
      )}
    </div>
  );
}

export function SessionRow({ s, onClick }: { s: Session; onClick: () => void }) {
  const sets = s.entries.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0);
  return (
    <button className="session-row" onClick={onClick}>
      <span className="day-letter small">{s.dayId}</span>
      <span className="day-text">
        <strong>{formatDate(s.startedAt)}</strong>
        <small>
          {DAYS[s.dayId].focus} · {sets} sets
        </small>
      </span>
      <span className="chev">›</span>
    </button>
  );
}
