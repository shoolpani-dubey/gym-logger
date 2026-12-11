export type View =
  | { name: 'home' }
  | { name: 'workout'; sessionId: string }
  | { name: 'exercise'; sessionId: string; index: number }
  | { name: 'summary'; sessionId: string; justFinished?: boolean }
  | { name: 'history' }
  | { name: 'settings' };

export interface Nav {
  view: View;
  push: (v: View) => void;
  replace: (v: View) => void;
  back: () => void;
  /** Go home and clear the stack (after finishing a workout etc.). */
  home: () => void;
}
