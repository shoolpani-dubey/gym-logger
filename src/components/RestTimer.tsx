import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface TimerState {
  endAt: number | null;
  start: (seconds: number) => void;
  add: (seconds: number) => void;
  stop: () => void;
}

const Ctx = createContext<TimerState | null>(null);

export function useRestTimer(): TimerState {
  const v = useContext(Ctx);
  if (!v) throw new Error('RestTimerProvider missing');
  return v;
}

export function RestTimerProvider({ children }: { children: ReactNode }) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const start = useCallback((s: number) => setEndAt(Date.now() + s * 1000), []);
  const add = useCallback((s: number) => setEndAt((e) => (e ? e + s * 1000 : e)), []);
  const stop = useCallback(() => setEndAt(null), []);
  return <Ctx.Provider value={{ endAt, start, add, stop }}>{children}</Ctx.Provider>;
}

export function RestTimerBar() {
  const { endAt, add, stop } = useRestTimer();
  const [now, setNow] = useState(Date.now());
  const buzzed = useRef(false);

  useEffect(() => {
    if (!endAt) return;
    buzzed.current = false;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [endAt]);

  useEffect(() => {
    if (endAt && now >= endAt && !buzzed.current) {
      buzzed.current = true;
      navigator.vibrate?.([200, 100, 200]);
    }
  }, [now, endAt]);

  if (!endAt) return null;
  const left = Math.ceil((endAt - now) / 1000);
  const over = left <= 0;
  const abs = Math.abs(left);
  const mmss = `${Math.floor(abs / 60)}:${String(abs % 60).padStart(2, '0')}`;
  return (
    <div className={`rest-bar ${over ? 'over' : ''}`}>
      <span className="rest-label">{over ? 'Rest over — go!' : 'Rest'}</span>
      <span className="rest-time">
        {over ? '+' : ''}
        {mmss}
      </span>
      <button onClick={() => add(15)}>+15s</button>
      <button onClick={stop}>{over ? 'Close' : 'Skip'}</button>
    </div>
  );
}
