import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ToastPhase } from 'blip-toast';
import { resolveToastColors } from 'blip-toast';
import { C } from '../lib/code';
import { Sfx } from '../lib/Sfx';
import { ToastCard } from '../lib/ToastCard';
import { clamp, easeOut, entry, shake, squish, stack } from '../lib/motion';
import { Stage } from '../lib/ui';
import { dark, fonts } from '../theme';

/* 0:12 — Five variants arrive on the beat and line up; then the list folds
 * into the real ToastContainer deck (maxVisible 3, gap 8). */

const TOASTS: { phase: ToastPhase; call: string; title: string }[] = [
  { phase: 'default', call: 'toast', title: 'Draft saved' },
  { phase: 'success', call: 'toast.success', title: 'Payment received' },
  { phase: 'info', call: 'toast.info', title: 'New version available' },
  { phase: 'warning', call: 'toast.warning', title: 'Storage almost full' },
  { phase: 'error', call: 'toast.error', title: 'Upload failed' },
];
const ARRIVE = TOASTS.map((_, i) => 30 + i * 30);
const COLLAPSE = 200;
const SCALE = 2;
const ROW = 64; // list spacing, in card units (×SCALE on screen)
const GAP = 8;

export const Variants = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fold = stack(frame - COLLAPSE, fps);
  const titleSwap = interpolate(frame, [COLLAPSE - 6, COLLAPSE + 10], [0, 1], { ...clamp, easing: easeOut });

  return (
    <Stage tone="dark" glow={{ x: 68, y: 40 }}>
      {/* Left: the calls */}
      <div style={{ position: 'absolute', left: 110, top: 220, width: 700 }}>
        <div style={{ position: 'relative', height: 120 }}>
          {[
            { text: 'Five variants.', o: 1 - titleSwap },
            { text: 'One tidy deck.', o: titleSwap },
          ].map(({ text, o }) => (
            <div
              key={text}
              style={{
                position: 'absolute',
                fontFamily: fonts.display,
                fontSize: 84,
                fontWeight: 500,
                letterSpacing: '-0.045em',
                color: dark.ink,
                opacity: o,
                translate: `0px ${(1 - o) * (text === 'One tidy deck.' ? 30 : -30)}px`,
              }}
            >
              {text}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 40, fontFamily: fonts.mono, fontSize: 31, lineHeight: 1.9 }}>
          {TOASTS.map(({ phase, call, title }, i) => {
            const lit = interpolate(frame, [ARRIVE[i] - 4, ARRIVE[i]], [0, 1], clamp);
            const accent = resolveToastColors(phase, {}, 'dark').accent;
            return (
              <div
                key={call}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  opacity: 0.28 + lit * 0.72 - fold * 0.5,
                  translate: `${lit * 12}px 0px`,
                }}
              >
                <span style={{ width: 14, height: 14, borderRadius: 99, background: accent, scale: String(lit) }} />
                <span>
                  <span style={{ color: C.fn }}>{call}</span>
                  <span style={{ color: C.punc }}>(</span>
                  <span style={{ color: C.str }}>{`'${title}'`}</span>
                  <span style={{ color: C.punc }}>)</span>
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 30,
            fontFamily: fonts.mono,
            fontSize: 30,
            color: dark.ink,
            opacity: fold,
            translate: `0px ${(1 - fold) * 20}px`,
          }}
        >
          <span style={{ color: C.punc }}>{'<'}</span>
          <span style={{ color: C.fn }}>ToastContainer</span>
          <span style={{ color: C.prop }}> maxVisible</span>
          <span style={{ color: C.punc }}>{'={'}</span>
          <span style={{ color: '#ff8a5c' }}>3</span>
          <span style={{ color: C.punc }}>{'} />'}</span>
        </div>
      </div>

      {/* Right: the cards */}
      <AbsoluteFill>
        {TOASTS.map(({ phase, title }, j) => {
          if (frame < ARRIVE[j]) return null;
          const enter = stack(frame - ARRIVE[j], fps);
          const fade = entry(frame - ARRIVE[j], fps);
          // How many newer toasts have pushed this one down (fractional while springing).
          const k = ARRIVE.slice(j + 1).reduce((n, at) => n + (frame >= at ? stack(frame - at, fps) : 0), 0);
          const listY = k * ROW;
          const deckY = k * GAP;
          const y = listY + (deckY - listY) * fold;
          const listScale = 1 - 0.03 * k;
          const deckScale = Math.max(0.9, 1 - 0.05 * k);
          const listOpacity = 1 - 0.12 * k;
          const deckOpacity = k < 3 ? Math.max(0.4, 1 - 0.2 * k) : Math.max(0, 1 - (k - 2) * 1.2) * 0.4;
          const sq = squish(frame - (ARRIVE[j] + 6), fps, 0.5);
          const shakeX = phase === 'error' ? shake(frame - (ARRIVE[j] + 8), fps) : 0;

          return (
            <div
              key={title}
              style={{
                position: 'absolute',
                left: 1290 - (360 * SCALE) / 2 + 60,
                top: 250,
                width: 360 * SCALE,
                zIndex: j,
                opacity: fade * (listOpacity + (deckOpacity - listOpacity) * fold),
                translate: `${shakeX * SCALE}px ${(y + (1 - enter) * -90) * SCALE}px`,
                transformOrigin: '50% 0%',
                scale: String(listScale + (deckScale - listScale) * fold),
              }}
            >
              <div style={{ transformOrigin: '50% 0%', scale: `${SCALE * (1 + sq * 0.04)} ${SCALE * (1 - sq * 0.08)}`, width: 360 }}>
                <ToastCard phase={phase} title={title} theme="dark" />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {ARRIVE.map((at, i) => (
        <Sfx key={at} name="pop" at={at} volume={0.7 - i * 0.03} />
      ))}
      {ARRIVE.slice(0, 4).map((at) => (
        <Sfx key={`b${at}`} name="blip" at={at + 1} volume={0.22} />
      ))}
      <Sfx name="error" at={ARRIVE[4] + 8} volume={0.55} />
      <Sfx name="whoosh" at={COLLAPSE - 4} volume={0.45} />
    </Stage>
  );
};
