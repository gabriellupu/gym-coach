'use client';
import type { Intent } from '@/coach/intents';
import { MODE_TAG, buttonLabel } from '@/coach/script';
import type { ScreenHud } from '@/xr/studio';

const MIC = { listening: ['on', 'listening'], loading: ['wait', 'waking up'], denied: ['bad', 'mic blocked'], unavailable: ['bad', 'no voice'], off: ['', 'mic off'] } as const;
const R = 54, C = 2 * Math.PI * R;

/**
 * Screen & audio mode: everything around the coach. He has the top of a phone (the left of a
 * tablet) to himself; this is the rest — what the move is, the count, what he just said, and
 * the buttons for when you would rather tap than talk.
 */
export function Hud({ hud, onIntent }: { hud: ScreenHud; onIntent: (i: Intent) => void }) {
  const { view: v, caption, heard, ears } = hud;
  const [mic, micText] = MIC[ears];
  const ring = v.progress !== undefined;
  return (
    <div className={`hud ${v.mode}`}>
      <div className="hudstage">
        {v.demoLabel && <span className="hudnext">{v.demoLabel}</span>}
        <span className={`hudmic ${mic}`}>{heard ? `“${heard}”` : micText}</span>
      </div>
      <div className="hudpanel">
        <div className="hudhead">
          <span>
            {MODE_TAG[v.mode]}
            {v.step && <b>{` ${v.step[0]} / ${v.step[1]}`}</b>}
          </span>
          {v.set && <span className="hudset">{`SET ${v.set[0]} / ${v.set[1]}`}</span>}
        </div>
        <h1>{v.title}</h1>
        {v.sub && <p className="hudsub">{v.sub}</p>}
        {v.big && (
          <div className="hudcount">
            <div className="hudring">
              {ring && (
                <svg viewBox="0 0 120 120" aria-hidden>
                  <circle cx="60" cy="60" r={R} />
                  <circle cx="60" cy="60" r={R} className="on" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(1, Math.max(0, v.progress!)))} />
                </svg>
              )}
              {/* Re-keyed so each counted rep pops; a ticking clock stays calm. */}
              <strong key={v.big} className={`${v.big.length > 3 ? 'long' : ''} ${v.mode === 'work' && v.unit?.startsWith('of') ? 'pop' : ''}`}>
                {v.big}
              </strong>
            </div>
            <div className="hudmeta">
              {v.unit && <span>{v.unit}</span>}
              {v.hint && <em>{v.hint}</em>}
            </div>
          </div>
        )}
        {!!v.stats?.length && (
          <dl className="hudstats">
            {v.stats.slice(0, 5).map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {!v.big && v.hint && <p className="hudhint">{v.hint}</p>}
        <p className="hudcap" aria-live="polite">
          {caption}
        </p>
        <div className="hudbtns">
          {v.buttons.map((i) => (
            <button key={i} className={`btn ${i === 'ready' || i === 'start' ? 'primary' : ''} ${i === 'stop' ? 'danger' : ''}`} onClick={() => onIntent(i)}>
              {buttonLabel(i, v.mode)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
