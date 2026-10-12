import { AbsoluteFill, Easing, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from '../lib/code';
import { Sfx } from '../lib/Sfx';
import { Spinner, ToastCard } from '../lib/ToastCard';
import { bouncy, clamp, easeOut, entry, squish, stack } from '../lib/motion';
import { Stage } from '../lib/ui';
import { SuccessIcon } from 'blip-toast';
import { code, fonts, light } from '../theme';

/* 0:16 — toast.promise(): the spinner waits, the promise resolves, and the
 * same card morphs to success with a burst. */

const ENTER = 18;
const RESOLVE = 118;
const SCALE = 2.6;
const CARD_W = 380;
const TOP = 430;
const LEFT = 960 - (CARD_W * SCALE) / 2;
const ICON = { x: LEFT + (16 + 9) * SCALE, y: TOP + (12 + 9) * SCALE };

const BURST = Array.from({ length: 16 }, (_, i) => ({
  angle: (i / 16) * Math.PI * 2 + (i % 2) * 0.2,
  dist: 150 + (i % 3) * 60,
  size: 10 + (i % 4) * 4,
  color: i % 3 === 0 ? light.signal : '#4CAF50',
}));

export const PromiseScene = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const chip = interpolate(frame, [2, 22], [0, 1], { ...clamp, easing: easeOut });
  const slide = stack(frame - ENTER, fps);
  const fade = entry(frame - ENTER, fps);
  const sq = squish(frame - (ENTER + 8), fps, 0.5);

  const done = frame >= RESOLVE;
  const morph = interpolate(frame, [RESOLVE, RESOLVE + 10], [0, 1], clamp);
  const accent = interpolateColors(morph, [0, 1], ['#555555', '#4CAF50']);
  const spinOut = interpolate(frame, [RESOLVE, RESOLVE + 6], [1, 0], clamp);
  const checkIn = Math.max(0, bouncy(frame - RESOLVE, fps, 0.8));
  const expand = Math.max(0, bouncy(frame - (RESOLVE + 10), fps));
  const pulse = squish(frame - RESOLVE, fps, 0.7);
  const burst = interpolate(frame, [RESOLVE, RESOLVE + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const caption = interpolate(frame, [150, 172], [0, 1], { ...clamp, easing: easeOut });

  const title = (
    <span style={{ display: 'inline-grid', verticalAlign: 'top', overflow: 'hidden' }}>
      <span style={{ gridArea: '1 / 1', translate: `0px ${-morph * 100}%`, opacity: 1 - morph }}>Publishing…</span>
      <span style={{ gridArea: '1 / 1', translate: `0px ${(1 - morph) * 100}%`, opacity: morph }}>
        Published “Launch notes”
      </span>
    </span>
  );

  const icon = (
    <span style={{ display: 'inline-grid', width: 18, height: 18 }}>
      <span style={{ gridArea: '1 / 1', scale: String(spinOut), opacity: spinOut }}>
        <Spinner color={accent} rotate={frame * 7.5} />
      </span>
      <span style={{ gridArea: '1 / 1', scale: String(checkIn) }}>
        <SuccessIcon size={18} color="#4CAF50" />
      </span>
    </span>
  );

  return (
    <Stage tone="light" glow={{ x: 50, y: 50 }}>
      {/* The call */}
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div
          style={{
            marginTop: 170,
            padding: '20px 36px',
            borderRadius: 999,
            background: code.bg,
            fontFamily: fonts.mono,
            fontSize: 34,
            opacity: chip,
            translate: `0px ${(1 - chip) * -30}px`,
            boxShadow: '0 30px 60px -30px rgba(16,20,24,0.6)',
          }}
        >
          <span style={{ color: C.plain }}>toast</span>
          <span style={{ color: C.punc }}>.</span>
          <span style={{ color: C.fn }}>promise</span>
          <span style={{ color: C.punc }}>(</span>
          <span style={{ color: C.fn }}>publish</span>
          <span style={{ color: C.punc }}>(post), {'{ '}</span>
          <span style={{ color: frame < RESOLVE ? '#ff8a5c' : C.prop }}>loading</span>
          <span style={{ color: C.punc }}>, </span>
          <span style={{ color: done ? '#7ee787' : C.prop }}>success</span>
          <span style={{ color: C.punc }}>, </span>
          <span style={{ color: C.prop }}>error</span>
          <span style={{ color: C.punc }}>{' })'}</span>
        </div>
      </AbsoluteFill>

      {/* Success glow */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% ${((TOP + 80) / 1080) * 100}%, rgba(76,175,80,${0.22 * morph}) 0%, transparent 38%)`,
        }}
      />

      {/* The card */}
      <div
        style={{
          position: 'absolute',
          left: LEFT,
          top: TOP,
          width: CARD_W,
          transformOrigin: '0 0',
          opacity: frame >= ENTER ? fade : 0,
          translate: `0px ${(1 - slide) * 300}px`,
          scale: `${SCALE * (0.9 + 0.1 * slide) * (1 + (sq + pulse) * 0.03)} ${SCALE * (0.9 + 0.1 * slide) * (1 - (sq + pulse) * 0.06)}`,
        }}
      >
        <ToastCard
          phase={done ? 'success' : 'loading'}
          accent={accent}
          title={title}
          icon={icon}
          description="It is live on your profile."
          expand={done ? expand : 0}
          width={CARD_W}
        />
      </div>

      {/* Burst */}
      {done && burst < 1
        ? BURST.map((p, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: ICON.x + Math.cos(p.angle) * p.dist * burst - p.size / 2,
                top: ICON.y + Math.sin(p.angle) * p.dist * burst - p.size / 2,
                width: p.size,
                height: p.size,
                borderRadius: 99,
                background: p.color,
                opacity: 1 - burst,
                scale: String(1 - burst * 0.6),
              }}
            />
          ))
        : null}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 130,
          textAlign: 'center',
          fontFamily: fonts.display,
          fontSize: 60,
          fontWeight: 500,
          letterSpacing: '-0.04em',
          color: light.ink,
          opacity: caption,
          translate: `0px ${(1 - caption) * 24}px`,
        }}
      >
        Loading <span style={{ color: light.signal }}>→</span> success. Automatically.
      </div>

      <Sfx name="key" at={4} volume={0.4} />
      <Sfx name="swish" at={ENTER - 4} volume={0.4} />
      <Sfx name="pop" at={ENTER} volume={0.7} />
      <Sfx name="chime" at={RESOLVE} volume={0.75} />
      <Sfx name="sparkle" at={RESOLVE + 3} volume={0.5} />
      <Sfx name="swish" at={150} volume={0.2} />
    </Stage>
  );
};
