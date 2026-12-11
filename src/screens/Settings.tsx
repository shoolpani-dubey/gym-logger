import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { Nav } from '../nav';
import { exportJson, importJson } from '../db';
import { pendingSessions } from '../sync/sync';

export function Settings({ nav }: { nav: Nav }) {
  const pending = useLiveQuery(() => pendingSessions(), []);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const doExport = async () => {
    const blob = new Blob([await exportJson()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `gym-logger-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg('Backup downloaded.');
  };

  const doImport = async (file: File) => {
    try {
      const n = await importJson(await file.text());
      setMsg(`Imported ${n} workout${n === 1 ? '' : 's'}.`);
    } catch (e) {
      setMsg(`Import failed: ${(e as Error).message}`);
    }
  };

  return (
    <div className="screen">
      <header className="top">
        <button className="icon-btn" onClick={nav.back} aria-label="Back">
          ‹
        </button>
        <div className="title-block">
          <h1>Settings</h1>
        </div>
        <span />
      </header>

      <section className="card">
        <h3>Your data</h3>
        <p className="muted">
          Workouts are stored on this device and work fully offline. Cloud sync isn't connected yet —{' '}
          {pending?.length ?? 0} workout{pending?.length === 1 ? '' : 's'} will upload when it is.
        </p>
        <div className="stack">
          <button className="btn block" onClick={doExport}>
            Export backup (JSON)
          </button>
          <button className="btn ghost block" onClick={() => fileRef.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])}
          />
        </div>
        {msg && <p className="hint">{msg}</p>}
      </section>

      <section className="card">
        <h3>Install on your phone</h3>
        <p className="muted">
          <strong>Android (Chrome):</strong> menu ⋮ → <em>Install app</em> / <em>Add to Home screen</em>.
          <br />
          <strong>iPhone (Safari):</strong> Share → <em>Add to Home Screen</em>.
        </p>
      </section>
    </div>
  );
}
