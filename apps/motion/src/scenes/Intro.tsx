import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Sfx } from '../lib/Sfx';
import { clamp, easeInOut, entry, squish } from '../lib/motion';
import { Stage } from '../lib/ui';
import { useMeasure } from '../lib/useMeasure';
import { dark, fonts } from '../theme';

/* 0:00 — A lone signal dot pings in the dark, then hops across the words of
 * the sentence, landing on each one, and settles as its full stop. Finally
 * it swells to fill the frame and the logo scene irises out of it. */

const LINES = [['Your', 'app', 'has'], ['something', 'to', 'say']];
const WORDS = LINES.flat();
const DOT = 40;

const APPEAR = 8;
const PINGS = [22, 50, 78];
const TAKEOFF = 100;
const FIRST_LAND = 118;
const HOP = 13;
const land = (i: number) => FIRST_LAND + i * HOP;
const PERIOD_LAND = land(WORDS.length - 1) + 17;
const SWELL = [238, 284] as const;

function Ring({ at, x, y }: { at: number; x: number; y: number }) {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 42], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  if (frame < at || p >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - DOT / 2,
        top: y - DOT / 2,
        width: DOT,
        height: DOT,
        borderRadius: 999,
        border: `3px solid ${dark.signal}`,
        scale: String(1 + p * 6),
        opacity: 0.7 * (1 - p),
      }}
    />
  );
}

export const Intro = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const [ref, boxes] = useMeasure<HTMLDivElement>();

  const center = { x: width / 2, y: height / 2 };
  // Landing spots: the top of each word, then the full stop.
  const spots = WORDS.map((_, i) => {
    const b = boxes?.[`w${i}`];
    return b ? { x: b.x + b.w / 2, y: b.y + b.h * 0.18 - DOT / 2 } : center;
  });
  const stop = boxes?.period
    ? { x: boxes.period.x + boxes.period.w / 2, y: boxes.period.y + boxes.period.h / 2 }
    : center;

  // Where the dot is: hopping along parabolas between the spots.
  const legs = [
    { from: center, to: spots[0], start: TAKEOFF, end: FIRST_LAND, lift: 220 },
    ...WORDS.slice(1).map((_, i) => ({ from: spots[i], to: spots[i + 1], start: land(i), end: land(i + 1), lift: 90 })),
    { from: spots[WORDS.length - 1], to: stop, start: land(WORDS.length - 1), end: PERIOD_LAND, lift: 110 },
  ];
  let pos = center;
  let airborne = false;
  for (const leg of legs) {
    if (frame >= leg.start) {
      const p = interpolate(frame, [leg.start, leg.end], [0, 1], clamp);
      pos = {
        x: leg.from.x + (leg.to.x - leg.from.x) * easeInOut(p),
        y: leg.from.y + (leg.to.y - leg.from.y) * p - leg.lift * 4 * p * (1 - p),
      };
      airborne = p > 0 && p < 1;
    }
  }

  // The dot squashes on every landing.
  const lastLanding = [FIRST_LAND, ...WORDS.slice(1).map((_, i) => land(i + 1)), PERIOD_LAND]
    .filter((f) => frame >= f)
    .pop();
  const sq = lastLanding !== undefined ? squish(frame - lastLanding, fps, 0.6) : 0;
  const appear = entry(frame - APPEAR, fps);
  const swell = interpolate(frame, SWELL, [1, 120], { ...clamp, easing: Easing.in(Easing.cubic) });
  const textOut = interpolate(frame, [SWELL[0], SWELL[0] + 20], [1, 0], clamp);

  return (
    <Stage tone="dark" glow={{ x: (pos.x / width) * 100, y: (pos.y / height) * 100 }} grid={false}>
      <AbsoluteFill ref={ref} style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            fontFamily: fonts.display,
            fontSize: 132,
            fontWeight: 500,
            letterSpacing: '-0.045em',
            lineHeight: 1.12,
            color: dark.ink,
            textAlign: 'center',
            opacity: textOut,
          }}
        >
          {LINES.map((line, li) => (
            <div key={li}>
              {line.map((word, wi) => {
                const i = li === 0 ? wi : LINES[0].length + wi;
                const local = frame - (land(i) - 3);
                const show = entry(local, fps);
                const s = squish(frame - land(i), fps, 0.5);
                return (
                  <span key={word}>
                    <span
                      data-measure={`w${i}`}
                      style={{
                        display: 'inline-block',
                        transformOrigin: '50% 100%',
                        opacity: interpolate(local, [0, 5], [0, 1], clamp),
                        translate: `0px ${(1 - show) * 46}px`,
                        scale: `${1 + s * 0.06} ${1 - s * 0.16}`,
                        color: frame >= land(i) && frame < land(i) + 10 ? dark.signalText : undefined,
                      }}
                    >
                      {word}
                    </span>
                    {wi < line.length - 1 ? ' ' : null}
                  </span>
                );
              })}
              {li === LINES.length - 1 ? (
                <span
                  data-measure="period"
                  style={{ display: 'inline-block', width: DOT * 1.25, height: DOT, marginLeft: 6, verticalAlign: 'baseline' }}
                />
              ) : null}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {PINGS.map((at) => (
        <Ring key={at} at={at} x={center.x} y={center.y} />
      ))}
      <Ring at={PERIOD_LAND} x={stop.x} y={stop.y} />

      <div
        style={{
          position: 'absolute',
          left: pos.x - DOT / 2,
          top: pos.y - DOT / 2,
          width: DOT,
          height: DOT,
          borderRadius: 999,
          background: dark.signal,
          boxShadow: `0 0 ${airborne ? 50 : 24}px ${dark.signal}`,
          transformOrigin: '50% 100%',
          scale: `${appear * swell * (1 + sq * 0.35)} ${appear * swell * (1 - sq * 0.4)}`,
        }}
      />

      <Sfx name="blip" at={APPEAR} volume={0.7} />
      {PINGS.map((at) => (
        <Sfx key={at} name="blip" at={at} volume={0.45} />
      ))}
      <Sfx name="swish" at={TAKEOFF - 4} volume={0.35} />
      {WORDS.map((_, i) => (
        <Sfx key={i} name="pop" at={land(i)} volume={0.55} />
      ))}
      <Sfx name="blip" at={PERIOD_LAND} volume={0.8} />
      <Sfx name="riser" at={180} volume={0.6} />
    </Stage>
  );
};
