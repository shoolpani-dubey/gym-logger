import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { allSessions } from './db';
import type { Nav, View } from './nav';
import { RestTimerBar, RestTimerProvider } from './components/RestTimer';
import { Home } from './screens/Home';
import { Workout } from './screens/Workout';
import { ExerciseScreen } from './screens/ExerciseScreen';
import { Summary } from './screens/Summary';
import { History } from './screens/History';
import { Settings } from './screens/Settings';

/** Small stack navigator wired to browser history so the Android back button works. */
function useNav(): Nav {
  const [stack, setStackState] = useState<View[]>([{ name: 'home' }]);
  const ref = useRef(stack);
  const setStack = (s: View[]) => {
    ref.current = s;
    setStackState(s);
  };

  useEffect(() => {
    history.replaceState({ depth: 0 }, '');
    const onPop = (e: PopStateEvent) => {
      const depth = typeof e.state?.depth === 'number' ? e.state.depth : 0;
      setStack(ref.current.slice(0, depth + 1));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const push = useCallback((v: View) => {
    history.pushState({ depth: ref.current.length }, '');
    setStack([...ref.current, v]);
    window.scrollTo(0, 0);
  }, []);

  const replace = useCallback((v: View) => {
    setStack([...ref.current.slice(0, -1), v]);
    window.scrollTo(0, 0);
  }, []);

  const back = useCallback(() => history.back(), []);

  const home = useCallback(() => {
    // popstate (depth 0) trims the stack back to home.
    const n = ref.current.length;
    if (n > 1) history.go(-(n - 1));
  }, []);

  return { view: stack[stack.length - 1], push, replace, back, home };
}

export default function App() {
  const nav = useNav();
  const sessions = useLiveQuery(() => allSessions(), []);
  const byId = useMemo(() => new Map((sessions ?? []).map((s) => [s.id, s])), [sessions]);

  let screen: React.ReactNode = null;
  if (!sessions) {
    screen = <div className="loading">Loading…</div>;
  } else {
    const v = nav.view;
    switch (v.name) {
      case 'home':
        screen = <Home nav={nav} sessions={sessions} />;
        break;
      case 'workout': {
        const s = byId.get(v.sessionId);
        screen = s ? <Workout nav={nav} session={s} /> : <Missing nav={nav} />;
        break;
      }
      case 'exercise': {
        const s = byId.get(v.sessionId);
        screen = s ? (
          <ExerciseScreen key={`${s.id}-${v.index}-${s.entries[v.index]?.exerciseId}`} nav={nav} session={s} index={v.index} sessions={sessions} />
        ) : (
          <Missing nav={nav} />
        );
        break;
      }
      case 'summary': {
        const s = byId.get(v.sessionId);
        screen = s ? (
          <Summary nav={nav} session={s} sessions={sessions} justFinished={v.justFinished} />
        ) : (
          <Missing nav={nav} />
        );
        break;
      }
      case 'history':
        screen = <History nav={nav} sessions={sessions} />;
        break;
      case 'settings':
        screen = <Settings nav={nav} />;
        break;
    }
  }

  return (
    <RestTimerProvider>
      <main className="app">{screen}</main>
      <RestTimerBar />
    </RestTimerProvider>
  );
}

function Missing({ nav }: { nav: Nav }) {
  return (
    <div className="screen">
      <p>That workout no longer exists.</p>
      <button className="btn" onClick={nav.home}>
        Home
      </button>
    </div>
  );
}
