import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, Code, typedLength, type Line } from '../lib/code';
import { Phone } from '../lib/Phone';
import { Sfx } from '../lib/Sfx';
import { ToastCard } from '../lib/ToastCard';
import { bouncy, clamp, easeInOut, easeOut, entry, squish, stack } from '../lib/motion';
import { Stage } from '../lib/ui';
import { code, fonts, light } from '../theme';

/* 0:08 — The call is typed, Run is pressed, and a signal dot carries it
 * across to the phone, where the real card lands. */

const LINES: Line[] = [
  [['import', C.kw], [' toast ', C.plain], ['from', C.kw], [" 'blip-toast'", C.str], [';', C.punc]],
  [],
  [['function', C.kw], [' onSave', C.fn], ['() {', C.punc]],
  [['  toast', C.plain], ['.', C.punc], ['success', C.fn], ['(', C.punc], ["'Changes saved'", C.str], [', {', C.punc]],
  [['    description', C.prop], [': ', C.punc], ["'Your profile is up to date.'", C.str], [',', C.punc]],
  [['  });', C.punc]],
  [['}', C.punc]],
];
const TYPED_FROM = 3;
const TYPE_START = 26;
const TYPE_FRAMES = 84;
const TOTAL_CHARS = typedLength(LINES, TYPED_FROM);

const RUN = 122;
const FLY_END = 140;
const LAND = FLY_END;
const EXPAND = LAND + 16;

const PANEL = { x: 100, y: 268, w: 960, h: 500 };
const RUN_AT = { x: PANEL.x + PANEL.w - 78, y: PANEL.y + 34 };
const PHONE = { x: 1270, y: 100, w: 440, h: 880 };
const TOAST_AT = { x: PHONE.x + PHONE.w / 2, y: PHONE.y + 132 };

export const CodeToToast = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const panelIn = entry(frame - 2, fps);
  const phoneIn = bouncy(frame - 8, fps, 0.3);
  const chars = interpolate(frame, [TYPE_START, TYPE_START + TYPE_FRAMES], [0, TOTAL_CHARS], clamp);
  const press = interpolate(frame, [RUN - 4, RUN, RUN + 8], [1, 0.86, 1], clamp);

  // The signal dot's flight from the Run button to the phone.
  const fp = interpolate(frame, [RUN, FLY_END], [0, 1], clamp);
  const fx = RUN_AT.x + (TOAST_AT.x - RUN_AT.x) * easeInOut(fp);
  const fy = RUN_AT.y + (TOAST_AT.y - RUN_AT.y) * fp - 220 * 4 * fp * (1 - fp);
  const flying = frame >= RUN && frame < FLY_END;

  // The toast, with ToastContainer's slide-in and ToastItem's entry.
  const slide = stack(frame - LAND, fps);
  const fade = entry(frame - LAND, fps);
  const sq = squish(frame - (LAND + 8), fps, 0.5);
  const expand = Math.max(0, bouncy(frame - EXPAND, fps));

  // Camera: push toward the phone once the toast is in.
  const cam = interpolate(frame, [LAND + 10, 300], [0, 1], { ...clamp, easing: easeInOut });
  const caption = interpolate(frame, [186, 210], [0, 1], { ...clamp, easing: easeOut });

  return (
    <Stage tone="light" glow={{ x: 72, y: 20 }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${TOAST_AT.x}px ${TOAST_AT.y + 80}px`,
          scale: String(1 + cam * 0.16),
          translate: `${cam * -60}px ${cam * 40}px`,
        }}
      >
        {/* Code panel */}
        <div
          style={{
            position: 'absolute',
            left: PANEL.x,
            top: PANEL.y,
            width: PANEL.w,
            height: PANEL.h,
            borderRadius: 30,
            background: code.bg,
            boxShadow: '0 40px 80px -30px rgba(16,20,24,0.5)',
            overflow: 'hidden',
            opacity: panelIn,
            translate: `${(1 - panelIn) * -80}px 0px`,
          }}
        >
          <div
            style={{
              height: 68,
              display: 'flex',
              alignItems: 'center',
              padding: '0 18px 0 30px',
              borderBottom: `1.5px solid ${code.line}`,
              fontFamily: fonts.mono,
              fontSize: 22,
              color: 'rgba(215,221,227,0.55)',
            }}
          >
            ProfileScreen.tsx
            <div
              style={{
                marginLeft: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                height: 42,
                padding: '0 22px',
                borderRadius: 999,
                background: light.signal,
                color: '#140803',
                fontFamily: fonts.sans,
                fontWeight: 700,
                fontSize: 20,
                scale: String(press),
                boxShadow: frame >= RUN && frame < RUN + 20 ? `0 0 0 ${interpolate(frame, [RUN, RUN + 20], [0, 18])}px rgba(255,90,31,${interpolate(frame, [RUN, RUN + 20], [0.4, 0])})` : 'none',
              }}
            >
              ▶ Run
            </div>
          </div>
          <Code
            lines={LINES}
            typedFrom={TYPED_FROM}
            chars={chars}
            caret={frame < RUN}
            fontSize={31}
            style={{ padding: '30px 36px' }}
          />
        </div>

        {/* Phone */}
        <Phone
          width={PHONE.w}
          height={PHONE.h}
          style={{
            left: PHONE.x,
            top: PHONE.y,
            opacity: Math.min(1, phoneIn * 1.4),
            translate: `0px ${(1 - phoneIn) * 200}px`,
            rotate: `${(1 - phoneIn) * 6}deg`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 74,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              zIndex: 4,
              opacity: frame >= LAND ? fade : 0,
              translate: `0px ${(1 - slide) * -260}px`,
            }}
          >
            <div
              style={{
                transformOrigin: '50% 0%',
                scale: `${(0.9 + 0.1 * slide) * (1 + sq * 0.05)} ${(0.9 + 0.1 * slide) * (1 - sq * 0.1)}`,
              }}
            >
              <ToastCard
                phase="success"
                title="Changes saved"
                description="Your profile is up to date."
                expand={expand}
                width={392}
              />
            </div>
          </div>
        </Phone>

        {/* The courier dot */}
        {flying ? (
          <div
            style={{
              position: 'absolute',
              left: fx - 16,
              top: fy - 16,
              width: 32,
              height: 32,
              borderRadius: 999,
              background: light.signal,
              boxShadow: `0 0 40px ${light.signal}, 0 0 90px rgba(255,90,31,0.6)`,
              scale: String(1 + Math.sin(fp * Math.PI) * 0.5),
            }}
          />
        ) : null}
        {frame >= LAND && frame < LAND + 30 ? (
          <div
            style={{
              position: 'absolute',
              left: TOAST_AT.x - 30,
              top: TOAST_AT.y - 30,
              width: 60,
              height: 60,
              borderRadius: 999,
              border: `4px solid ${light.signal}`,
              opacity: interpolate(frame, [LAND, LAND + 30], [0.8, 0]),
              scale: String(interpolate(frame, [LAND, LAND + 30], [1, 9])),
            }}
          />
        ) : null}
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 100,
          bottom: 92,
          fontFamily: fonts.display,
          fontSize: 64,
          fontWeight: 500,
          letterSpacing: '-0.04em',
          color: light.ink,
          opacity: caption,
          translate: `0px ${(1 - caption) * 24}px`,
        }}
      >
        One call. <span style={{ color: light.signalText }}>Anywhere.</span>
      </div>

      <Sfx name="whoosh" at={4} volume={0.3} />
      <Sfx name="typing" at={TYPE_START} duration={TYPE_FRAMES} volume={0.5} />
      <Sfx name="enter" at={RUN} volume={0.8} />
      <Sfx name="swish" at={RUN + 2} volume={0.55} />
      <Sfx name="pop" at={LAND} volume={0.85} />
      <Sfx name="blip" at={LAND + 2} volume={0.4} />
      <Sfx name="swish" at={186} volume={0.2} />
    </Stage>
  );
};
