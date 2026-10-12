import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bot } from '../lib/Bot';
import { Sfx } from '../lib/Sfx';
import { ToastCard } from '../lib/ToastCard';
import { bouncy, clamp, easeInOut, easeOut, entry, squish, stack } from '../lib/motion';
import { Stage } from '../lib/ui';
import { useMeasure } from '../lib/useMeasure';
import { code, dark, fonts, light } from '../theme';
import pkg from 'blip-toast/package.json';

/* 0:27 — The call to action. Installing fires a real toast; then everything
 * folds away into the signal dot, which pings once on the last hit. */

const COMMAND = 'npm install blip-toast';
const TYPE = [38, 74] as const;
const DONE = 84;
const FOLD = 196;
const HIT = 207; // the music's final hit
const DOT = 46;

export const Outro = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const [ref, boxes] = useMeasure<HTMLDivElement>();

  const botIn = bouncy(frame - 4, fps, 0.6);
  const sinceBeat = (frame - 20 + 300) % 30;
  const hop = frame > 20 && frame < FOLD ? Math.sin(Math.min(1, sinceBeat / 14) * Math.PI) * 16 : 0;
  const head = interpolate(frame, [10, 30], [0, 1], { ...clamp, easing: easeOut });
  const panel = entry(frame - 26, fps);
  const chars = Math.round(interpolate(frame, TYPE, [0, COMMAND.length], clamp));
  const links = interpolate(frame, [100, 120], [0, 1], { ...clamp, easing: easeOut });

  const toastSlide = stack(frame - DONE, fps);
  const toastFade = entry(frame - DONE, fps);
  const toastSq = squish(frame - (DONE + 8), fps, 0.5);

  const fold = interpolate(frame, [FOLD, FOLD + 12], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const period = boxes?.period;
  const from = period ? { x: period.x + period.w / 2, y: period.y + period.h / 2 } : { x: width / 2, y: height / 2 };
  const travel = interpolate(frame, [FOLD, HIT], [0, 1], { ...clamp, easing: easeInOut });
  const dot = {
    x: from.x + (width / 2 - from.x) * travel,
    y: from.y + (height / 2 - from.y) * travel - Math.sin(travel * Math.PI) * 120,
  };
  const dotScale = interpolate(frame, [FOLD, HIT, HIT + 4, 244, 258], [1, 1.6, 2.2, 2, 0], { ...clamp });
  const hitSq = squish(frame - HIT, fps, 0.8);
  const ping = interpolate(frame, [HIT, HIT + 44], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const end = interpolate(frame, [246, 270], [0, 1], clamp);

  return (
    <Stage tone="light" glow={{ x: 50, y: 40 }}>
      <AbsoluteFill ref={ref} style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ opacity: fold, scale: String(0.9 + 0.1 * fold), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Bot
            size={230}
            yaw={Math.sin(frame / 22) * 0.3}
            pitch={-0.05}
            style={{ scale: String(Math.max(0, botIn)), translate: `0px ${-hop}px` }}
          />
          <div
            style={{
              marginTop: 18,
              fontFamily: fonts.display,
              fontSize: 104,
              fontWeight: 500,
              letterSpacing: '-0.05em',
              color: light.ink,
              opacity: head,
              translate: `0px ${(1 - head) * 30}px`,
            }}
          >
            Say it with Blip
            <span data-measure="period" style={{ display: 'inline-block', width: DOT, height: DOT, marginLeft: 8 }} />
          </div>

          <div
            style={{
              marginTop: 40,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '22px 30px 22px 36px',
              borderRadius: 26,
              background: code.bg,
              fontFamily: fonts.mono,
              fontSize: 40,
              color: code.ink,
              minWidth: 720,
              opacity: panel,
              translate: `0px ${(1 - panel) * 40}px`,
              boxShadow: '0 30px 70px -30px rgba(16,20,24,0.6)',
            }}
          >
            <span style={{ color: light.signal }}>$</span>
            <span style={{ flex: 1 }}>
              {COMMAND.slice(0, chars)}
              {frame < DONE ? <span style={{ display: 'inline-block', width: 20, height: 40, verticalAlign: -6, marginLeft: 3, background: '#ff6a33', borderRadius: 2 }} /> : null}
            </span>
            <span style={{ fontSize: 30, color: frame >= DONE ? '#7ee787' : 'rgba(215,221,227,0.5)' }}>{frame >= DONE ? '✓' : '⧉'}</span>
          </div>

          <div style={{ marginTop: 30, display: 'flex', gap: 34, fontFamily: fonts.mono, fontSize: 28, color: light.slate, opacity: links }}>
            <span style={{ color: light.ink }}>blip-toast.vercel.app</span>
            <span>·</span>
            <span>github.com/joao-tambue/Blip-toast</span>
            <span>·</span>
            <span>MIT · v{pkg.version}</span>
          </div>
        </div>
      </AbsoluteFill>

      {/* Installing fires a toast */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 960 - 190 * 2.1,
          width: 380,
          transformOrigin: '0 0',
          opacity: frame >= DONE ? toastFade * fold : 0,
          translate: `0px ${(1 - toastSlide) * -200}px`,
          scale: `${2.1 * (1 + toastSq * 0.04)} ${2.1 * (1 - toastSq * 0.08)}`,
        }}
      >
        <ToastCard phase="success" title="blip-toast installed" timestamp="now" width={380} />
      </div>

      {/* The signal dot, flying home */}
      {frame >= 30 ? (
        <div
          style={{
            position: 'absolute',
            left: dot.x - DOT / 2,
            top: dot.y - DOT / 2,
            width: DOT,
            height: DOT,
            borderRadius: 999,
            background: light.signal,
            opacity: head,
            scale: `${dotScale * (1 + hitSq * 0.3)} ${dotScale * (1 - hitSq * 0.35)}`,
            boxShadow: frame >= FOLD ? `0 0 60px rgba(255,90,31,0.6)` : 'none',
          }}
        />
      ) : null}
      {frame >= HIT && ping < 1 ? (
        <>
          {[0, 10].map((lag) => {
            const p = interpolate(frame, [HIT + lag, HIT + lag + 44], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
            return (
              <div
                key={lag}
                style={{
                  position: 'absolute',
                  left: width / 2 - DOT / 2,
                  top: height / 2 - DOT / 2,
                  width: DOT,
                  height: DOT,
                  borderRadius: 999,
                  border: `4px solid ${light.signal}`,
                  opacity: frame >= HIT + lag ? 0.8 * (1 - p) : 0,
                  scale: String(1 + p * 9),
                }}
              />
            );
          })}
        </>
      ) : null}

      <AbsoluteFill style={{ background: dark.fog, opacity: end }} />

      <Sfx name="pop" at={6} volume={0.5} />
      <Sfx name="swish" at={10} volume={0.3} />
      <Sfx name="typing" at={TYPE[0]} duration={TYPE[1] - TYPE[0]} volume={0.5} />
      <Sfx name="enter" at={TYPE[1] + 4} volume={0.7} />
      <Sfx name="pop" at={DONE} volume={0.75} />
      <Sfx name="chime" at={DONE + 2} volume={0.45} />
      <Sfx name="whoosh" at={FOLD - 6} volume={0.5} />
      <Sfx name="blip" at={HIT} volume={0.9} />
      <Sfx name="sparkle" at={HIT + 2} volume={0.4} />
    </Stage>
  );
};
