import type { MuscleId } from '../types';

type Shape = { muscle: MuscleId; d: string };

// Left half of the figure (viewer's left). The right half is mirrored.
const SILHOUETTE = [
  'M100 62 L76 66 Q58 70 54 84 L60 120 L66 170 L70 205 L100 212 Z', // torso
  'M56 78 Q42 82 39 100 L35 150 Q40 158 50 157 L60 120 Z', // upper arm
  'M35 152 L27 210 Q31 219 40 215 L52 158 Z', // forearm
  'M70 200 L62 260 L66 312 Q75 320 86 312 L98 216 L100 212 Z', // thigh
  'M65 312 L63 382 Q65 402 76 401 L84 396 L87 312 Z', // shin
];

const FRONT: Shape[] = [
  { muscle: 'side-delts', d: 'M57 74 Q44 79 41 99 Q45 105 50 101 Q51 85 61 75 Z' },
  { muscle: 'front-delts', d: 'M66 70 Q55 77 53 99 Q61 101 66 92 Q70 80 77 69 Z' },
  { muscle: 'chest', d: 'M98 73 L79 71 Q66 78 66 96 Q72 113 98 113 Z' },
  { muscle: 'biceps', d: 'M50 104 Q40 112 40 132 Q42 146 50 148 Q58 138 58 118 Q56 106 50 104 Z' },
  { muscle: 'forearms', d: 'M38 158 L32 202 Q35 209 41 206 L50 162 Z' },
  { muscle: 'abs', d: 'M86 118 H99 V194 H90 Q86 194 86 190 Z' },
  { muscle: 'obliques', d: 'M83 119 L68 122 L72 170 L83 192 Z' },
  { muscle: 'quads', d: 'M73 216 Q64 252 68 300 Q76 309 85 302 Q94 262 96 220 Z' },
];

const BACK: Shape[] = [
  { muscle: 'lats', d: 'M82 98 L63 96 L66 132 L82 172 L98 178 V152 L88 132 Z' },
  { muscle: 'upper-back', d: 'M100 57 L85 63 L67 74 L80 92 L88 130 L100 142 Z' },
  { muscle: 'rear-delts', d: 'M61 75 Q47 80 44 98 Q50 103 57 99 Q61 87 68 77 Z' },
  { muscle: 'triceps', d: 'M48 104 Q39 112 39 132 Q41 146 49 149 Q57 138 57 118 Q55 106 48 104 Z' },
  { muscle: 'forearms', d: 'M38 158 L32 202 Q35 209 41 206 L50 162 Z' },
  { muscle: 'lower-back', d: 'M87 178 L99 182 V206 H86 Z' },
  { muscle: 'glutes', d: 'M99 208 L73 205 Q64 221 70 241 Q85 253 99 243 Z' },
  { muscle: 'hamstrings', d: 'M70 247 Q64 272 68 300 Q76 309 85 302 Q94 272 96 251 Q84 255 70 247 Z' },
  { muscle: 'calves', d: 'M66 320 Q60 346 68 371 Q74 377 81 371 Q89 346 85 320 Z' },
];

const MIRROR = 'matrix(-1 0 0 1 200 0)';

export function level(sets: number | undefined): number {
  if (!sets) return 0;
  if (sets < 3) return 1;
  if (sets < 6) return 2;
  if (sets < 10) return 3;
  return 4;
}

const FILLS = ['#3b4556', '#7c2d12', '#c2410c', '#f97316', '#fdba74'];

interface Props {
  volume: Partial<Record<MuscleId, number>>;
  onSelect?: (m: MuscleId) => void;
  selected?: MuscleId | null;
}

function Figure({ shapes, label, volume, onSelect, selected }: Props & { shapes: Shape[]; label: string }) {
  const render = (mirror: boolean) =>
    shapes.map((s) => (
      <path
        key={`${s.muscle}-${mirror}`}
        d={s.d}
        transform={mirror ? MIRROR : undefined}
        fill={FILLS[level(volume[s.muscle])]}
        stroke={selected === s.muscle ? '#fff' : '#111827'}
        strokeWidth={selected === s.muscle ? 2 : 1}
        className="muscle"
        data-muscle={s.muscle}
        onClick={() => onSelect?.(s.muscle)}
      />
    ));
  return (
    <figure className="body-figure">
      <svg viewBox="20 0 160 420" role="img" aria-label={`${label} muscle map`}>
        <g fill="#252e3c">
          <circle cx="100" cy="32" r="20" />
          <rect x="90" y="48" width="20" height="16" />
          {SILHOUETTE.map((d) => (
            <g key={d}>
              <path d={d} />
              <path d={d} transform={MIRROR} />
            </g>
          ))}
          <ellipse cx="30" cy="225" rx="6" ry="10" />
          <ellipse cx="170" cy="225" rx="6" ry="10" />
          <ellipse cx="75" cy="408" rx="11" ry="6" />
          <ellipse cx="125" cy="408" rx="11" ry="6" />
        </g>
        {render(false)}
        {render(true)}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export function BodyMap(props: Props) {
  return (
    <div className="body-map">
      <div className="body-figures">
        <Figure {...props} shapes={FRONT} label="Front" />
        <Figure {...props} shapes={BACK} label="Back" />
      </div>
      <div className="legend">
        <span>Sets</span>
        {['0', '1–2', '3–5', '6–9', '10+'].map((t, i) => (
          <span key={t} className="legend-item">
            <i style={{ background: FILLS[i] }} />
            {t}
          </span>
        ))}
      </div>
      {props.onSelect && <p className="hint">Tap a muscle to see the exercises that train it.</p>}
    </div>
  );
}
