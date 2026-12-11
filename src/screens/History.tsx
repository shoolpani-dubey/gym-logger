import type { Session } from '../types';
import type { Nav } from '../nav';
import { startOfWeek } from '../lib/plan';
import { SessionRow } from './Home';

export function History({ nav, sessions }: { nav: Nav; sessions: Session[] }) {
  const finished = sessions.filter((s) => s.finishedAt);
  const groups = new Map<string, Session[]>();
  for (const s of finished) {
    const wk = startOfWeek(new Date(s.startedAt));
    const key = `Week of ${wk.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    groups.set(key, [...(groups.get(key) ?? []), s]);
  }
  return (
    <div className="screen">
      <header className="top">
        <button className="icon-btn" onClick={nav.back} aria-label="Back">
          ‹
        </button>
        <div className="title-block">
          <h1>History</h1>
          <small className="muted">{finished.length} workouts</small>
        </div>
        <span />
      </header>
      {finished.length === 0 && <p className="muted">No workouts logged yet.</p>}
      {[...groups].map(([label, list]) => (
        <section key={label}>
          <h3 className="section-title">
            {label} <span className="muted">· {list.length}</span>
          </h3>
          {list.map((s) => (
            <SessionRow key={s.id} s={s} onClick={() => nav.push({ name: 'summary', sessionId: s.id })} />
          ))}
        </section>
      ))}
    </div>
  );
}
