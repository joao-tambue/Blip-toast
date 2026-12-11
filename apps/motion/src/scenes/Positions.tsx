import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { C } from '../lib/code';
import { Sfx } from '../lib/Sfx';
import { ToastCard } from '../lib/ToastCard';
import { bouncy, clamp, easeOut, entry, squish } from '../lib/motion';
import { Stage } from '../lib/ui';
import { dark, fonts, light } from '../theme';

/* 0:24 — The container's six anchors, one per beat, on a tablet where the
 * corners really read. A short trail of ghosts sells the speed. */

const SEQ = ['top', 'top-right', 'bottom-right', 'bottom', 'bottom-left', 'top-left'] as const;
const MOVES = [0, 30, 60, 90, 120, 150];
const TAB = { x: 800, y: 210, w: 1020, h: 660, bezel: 14 };
const INNER = { w: TAB.w - TAB.bezel * 2, h: TAB.h - TAB.bezel * 2 };
const S = 1.35;
const CARD = { w: 300 * S, h: 56 * S };
const M = 30;

const ANCHOR: Record<(typeof SEQ)[number], { x: number; y: number }> = {
  top: { x: (INNER.w - CARD.w) / 2, y: M },
  'top-right': { x: INNER.w - CARD.w - M, y: M },
  'bottom-right': { x: INNER.w - CARD.w - M, y: INNER.h - CARD.h - M },
  bottom: { x: (INNER.w - CARD.w) / 2, y: INNER.h - CARD.h - M },
  'bottom-left': { x: M, y: INNER.h - CARD.h - M },
  'top-left': { x: M, y: M },
};

function positionAt(frame: number, fps: number) {
  let p = ANCHOR[SEQ[0]];
  for (let i = 1; i < SEQ.length; i++) {
    if (frame < MOVES[i]) break;
    const t = bouncy(frame - MOVES[i], fps, 0.35);
    const a = ANCHOR[SEQ[i - 1]];
    const b = ANCHOR[SEQ[i]];
    p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }
  return p;
}

function AppSkeleton() {
  const bar = (w: number | string, h = 12, c = '#dfe4e8') => <div style={{ width: w, height: h, borderRadius: 8, background: c }} />;
  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <div style={{ width: 210, background: '#eef1f4', padding: 26, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {bar(110, 16, '#c9d0d7')}
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i}>{bar(i === 1 ? 140 : 120, 11)}</div>
        ))}
      </div>
      <div style={{ flex: 1, padding: 34, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, alignContent: 'start' }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ height: 150, borderRadius: 20, background: '#ffffff', border: '1.5px solid #e4e8ec', padding: 22 }}>
            {bar('60%', 14, '#d2d8de')}
            <div style={{ height: 14 }} />
            {bar('85%', 10)}
            <div style={{ height: 10 }} />
            {bar('40%', 10)}
          </div>
        ))}
      </div>
    </div>
  );
}

export const Positions = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const index = MOVES.filter((f) => frame >= f).length - 1;
  const tabletIn = bouncy(frame, fps, 0.3);
  const cardIn = entry(frame - 8, fps);
  const sq = squish(frame - (MOVES[index] + (index === 0 ? 8 : 9)), fps, 0.6);
  const heading = interpolate(frame, [0, 20], [0, 1], { ...clamp, easing: easeOut });

  const ghosts = [6, 4, 2].map((lag, i) => ({ ...positionAt(frame - lag, fps), o: [0.1, 0.18, 0.28][i] }));
  const pos = positionAt(frame, fps);

  return (
    <Stage tone="dark" glow={{ x: 64, y: 50 }}>
      <div style={{ position: 'absolute', left: 110, top: 330, width: 620 }}>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 84,
            fontWeight: 500,
            letterSpacing: '-0.045em',
            lineHeight: 1.05,
            color: dark.ink,
            opacity: heading,
            translate: `${(1 - heading) * -40}px 0px`,
          }}
        >
          Six positions.
        </div>
        <div style={{ marginTop: 42, fontFamily: fonts.mono, fontSize: 32, color: C.plain, opacity: heading }}>
          <span style={{ color: C.prop }}>position</span>
          <span style={{ color: C.punc }}>=</span>
          <span style={{ display: 'inline-grid', verticalAlign: 'top', overflow: 'hidden' }}>
            {SEQ.map((name, i) => {
              const inP = i === 0 ? 1 : interpolate(frame, [MOVES[i], MOVES[i] + 8], [0, 1], { ...clamp, easing: easeOut });
              const outP = i < SEQ.length - 1 ? interpolate(frame, [MOVES[i + 1], MOVES[i + 1] + 8], [0, 1], { ...clamp, easing: easeOut }) : 0;
              const o = Math.min(inP, 1 - outP);
              return (
                <span
                  key={name}
                  style={{
                    gridArea: '1 / 1',
                    color: '#ff8a5c',
                    opacity: o,
                    translate: `0px ${(1 - inP) * 100 - outP * 100}%`,
                  }}
                >
                  {`"${name}"`}
                </span>
              );
            })}
          </span>
        </div>
      </div>

      {/* Tablet */}
      <div
        style={{
          position: 'absolute',
          left: TAB.x,
          top: TAB.y,
          width: TAB.w,
          height: TAB.h,
          borderRadius: 46,
          background: '#0b0d10',
          padding: TAB.bezel,
          boxShadow: `0 50px 100px -40px rgba(0,0,0,0.8), inset 0 0 0 2px ${dark.line}`,
          opacity: Math.min(1, tabletIn * 1.3),
          scale: String(0.85 + 0.15 * tabletIn),
        }}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 32, overflow: 'hidden', background: light.chalk }}>
          <AppSkeleton />
          {ghosts.map((g, i) => (
            <div key={i} style={{ position: 'absolute', left: g.x, top: g.y, opacity: g.o * cardIn, transformOrigin: '0 0', scale: String(S) }}>
              <ToastCard phase="info" title="New message from Ana" width={300} />
            </div>
          ))}
          <div
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              opacity: cardIn,
              transformOrigin: '0 0',
              scale: `${S * (1 + sq * 0.05)} ${S * (1 - sq * 0.09)}`,
            }}
          >
            <ToastCard phase="info" title="New message from Ana" width={300} />
          </div>
        </div>
      </div>

      <Sfx name="pop" at={8} volume={0.6} />
      {MOVES.slice(1).map((at) => (
        <Sfx key={at} name="swish" at={at - 1} volume={0.5} />
      ))}
      {MOVES.slice(1).map((at) => (
        <Sfx key={`k${at}`} name="key" at={at + 8} volume={0.45} />
      ))}
    </Stage>
  );
};
