import type { ReactNode } from 'react';
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from 'remotion';
import { resolveToastColors, SuccessIcon } from 'blip-toast';
import { Sfx } from '../lib/Sfx';
import { ToastCard } from '../lib/ToastCard';
import { bouncy, clamp, easeInOut, easeOut, squish } from '../lib/motion';
import { Stage } from '../lib/ui';
import { dark, fonts, light } from '../theme';

/* 0:20 — One toast, three tiers of customization on the beat: `styles`
 * re-skins it, `slots` swaps its pieces, `renderToast` replaces the card —
 * and the stage flips to dark for the finale. */

const TIERS = ['styles', 'slots', 'renderToast'] as const;
const SWITCH = [70, 130, 190];
const SCALE = 2.4;
const W = 380;

const TITLE = 'Invite sent';
const DESC = 'Ana will get an email in a moment.';
const ACTION = 'Copy link';

function SignalIcon() {
  return (
    <span style={{ display: 'inline-grid', placeItems: 'center', width: 18, height: 18 }}>
      <span style={{ width: 16, height: 16, borderRadius: 99, border: `1.5px solid ${light.signal}`, display: 'grid', placeItems: 'center' }}>
        <span style={{ width: 7, height: 7, borderRadius: 99, background: light.signal }} />
      </span>
    </span>
  );
}

function SignalButton() {
  return (
    <div
      style={{
        marginTop: 10,
        padding: '10px 20px',
        borderRadius: 999,
        background: light.signal,
        color: '#140803',
        fontFamily: fonts.sans,
        fontWeight: 700,
        fontSize: 13,
        textAlign: 'center',
      }}
    >
      {ACTION} →
    </div>
  );
}

/** A Sonner-like card built with renderToast (as in the docs' demo). */
function CustomCard() {
  const colors = resolveToastColors('success', {}, 'dark');
  return (
    <div
      style={{
        width: W,
        borderRadius: 12,
        background: '#141820',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '13px 10px 13px 14px',
        fontFamily: fonts.sans,
      }}
    >
      <span style={{ display: 'grid', placeItems: 'center', width: 24, height: 24 }}>
        <SuccessIcon size={18} color={colors.accent} />
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#F4F4F5' }}>
          {TITLE} <span style={{ fontSize: 11, fontWeight: 400, color: '#A1A1AA' }}>· 9:41 AM</span>
        </div>
        <div style={{ fontSize: 12.5, lineHeight: '18px', color: '#A1A1AA', marginTop: 2 }}>{DESC}</div>
      </div>
      <span style={{ padding: '6px 11px', borderRadius: 6, background: 'rgba(255,255,255,0.08)', color: '#E4E4E7', fontSize: 12, fontWeight: 600 }}>
        {ACTION}
      </span>
      <span style={{ width: 22, textAlign: 'center', color: colors.accent, fontSize: 12 }}>✕</span>
    </div>
  );
}

const LOOKS: ReactNode[] = [
  <ToastCard key="default" phase="success" title={TITLE} description={DESC} action={ACTION} width={W} />,
  <ToastCard
    key="styles"
    phase="success"
    title={TITLE}
    description={DESC}
    action={ACTION}
    width={W}
    borderColor={light.signal}
    borderWidth={1.5}
    styles={{
      wrapper: { borderRadius: 14, padding: 3 },
      content: { borderRadius: 11, backgroundColor: '#ffffff' },
      title: { fontFamily: fonts.display, fontSize: 13, letterSpacing: -0.3, color: light.ink },
      description: { color: '#6B7280' },
      actionButton: { borderRadius: 8, backgroundColor: light.chalk },
      actionText: { color: light.ink },
    }}
  />,
  <ToastCard
    key="slots"
    phase="success"
    title={TITLE}
    description={DESC}
    action={ACTION}
    width={W}
    icon={<SignalIcon />}
    actionNode={<SignalButton />}
    accent={light.signalText}
    styles={{ wrapper: { borderRadius: 14, padding: 3 }, content: { borderRadius: 11 }, title: { fontFamily: fonts.display, fontSize: 13 } }}
  />,
  <CustomCard key="custom" />,
];

export const MakeItYours = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const active = SWITCH.filter((f) => frame >= f).length; // 0 = default look
  const enter = bouncy(frame - 6, fps, 0.4);
  const lastSwitch = SWITCH[active - 1] ?? -100;
  const morph = squish(frame - lastSwitch, fps, 0.7);
  const flipDark = interpolate(frame, [SWITCH[2] - 4, SWITCH[2] + 20], [0, 1], { ...clamp, easing: easeInOut });
  const ink = interpolateColors(flipDark, [0, 1], [light.ink, dark.ink]);
  const heading = interpolate(frame, [0, 22], [0, 1], { ...clamp, easing: easeOut });

  return (
    <Stage tone="light" glow={{ x: 50, y: 58 }}>
      {/* The dark flip: a circle opening from the card. */}
      <AbsoluteFill
        style={{
          background: dark.fog,
          clipPath: `circle(${flipDark * 1300}px at 50% 58%)`,
        }}
      />

      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div
          style={{
            marginTop: 120,
            fontFamily: fonts.display,
            fontSize: 92,
            fontWeight: 500,
            letterSpacing: '-0.045em',
            color: ink,
            opacity: heading,
            translate: `0px ${(1 - heading) * -30}px`,
          }}
        >
          Make it <span style={{ color: light.signal }}>yours.</span>
        </div>

        <div style={{ display: 'flex', gap: 18, marginTop: 34 }}>
          {TIERS.map((tier, i) => {
            const on = interpolate(frame, [SWITCH[i], SWITCH[i] + 6], [0, 1], clamp) - (i < 2 ? interpolate(frame, [SWITCH[i + 1], SWITCH[i + 1] + 6], [0, 1], clamp) : 0);
            const pop = squish(frame - SWITCH[i], fps, 0.8) * (frame >= SWITCH[i] ? 1 : 0);
            const show = interpolate(frame, [14 + i * 6, 26 + i * 6], [0, 1], clamp);
            return (
              <span
                key={tier}
                style={{
                  fontFamily: fonts.mono,
                  fontSize: 32,
                  padding: '12px 28px',
                  borderRadius: 999,
                  border: `2px solid ${on > 0.5 ? light.signal : interpolateColors(flipDark, [0, 1], [light.line, dark.line])}`,
                  background: on > 0 ? `rgba(255,90,31,${on})` : 'transparent',
                  color: on > 0.5 ? '#140803' : interpolateColors(flipDark, [0, 1], [light.slate, dark.slate]),
                  opacity: show,
                  scale: String(1 + pop * 0.12),
                }}
              >
                {tier}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          left: 960 - (W * SCALE) / 2,
          top: 500,
          width: W,
          transformOrigin: '0 0',
          scale: `${SCALE * enter * (1 + morph * 0.05)} ${SCALE * enter * (1 - morph * 0.09)}`,
        }}
      >
        {LOOKS.map((look, i) => {
          const o =
            i === 0
              ? 1 - interpolate(frame, [SWITCH[0], SWITCH[0] + 8], [0, 1], clamp)
              : interpolate(frame, [SWITCH[i - 1], SWITCH[i - 1] + 8], [0, 1], clamp) -
                (i < LOOKS.length - 1 ? interpolate(frame, [SWITCH[i], SWITCH[i] + 8], [0, 1], clamp) : 0);
          if (o <= 0) return null;
          return (
            <div key={i} style={{ position: i === active ? 'relative' : 'absolute', top: 0, left: 0, width: W, opacity: o }}>
              {look}
            </div>
          );
        })}
      </div>

      <Sfx name="pop" at={6} volume={0.6} />
      {SWITCH.map((at) => (
        <Sfx key={at} name="switch" at={at} volume={0.9} />
      ))}
      {SWITCH.map((at) => (
        <Sfx key={`p${at}`} name="pop" at={at + 2} volume={0.4} />
      ))}
      <Sfx name="whoosh" at={SWITCH[2] - 6} volume={0.5} />
      <Sfx name="sparkle" at={SWITCH[2] + 4} volume={0.35} />
    </Stage>
  );
};
