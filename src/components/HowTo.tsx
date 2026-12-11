import type { Exercise, MuscleId } from '../types';
import { MUSCLES } from '../data/muscles';
import { videoUrl } from '../data/exercises';

export function MuscleChips({ ex, onMuscle }: { ex: Exercise; onMuscle?: (m: MuscleId) => void }) {
  return (
    <div className="chips">
      {ex.primary.map((m) => (
        <button key={m} className="chip primary" onClick={() => onMuscle?.(m)} disabled={!onMuscle}>
          {MUSCLES[m].label}
        </button>
      ))}
      {ex.secondary.map((m) => (
        <button key={m} className="chip" onClick={() => onMuscle?.(m)} disabled={!onMuscle}>
          {MUSCLES[m].label}
        </button>
      ))}
    </div>
  );
}

export function HowTo({ ex }: { ex: Exercise }) {
  return (
    <div className="howto">
      <ol className="cues">
        {ex.cues.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ol>
      <a className="video-link" href={videoUrl(ex)} target="_blank" rel="noreferrer">
        ▶ {ex.youtubeId ? 'Watch the video' : 'Find a form video on YouTube'}
      </a>
    </div>
  );
}
