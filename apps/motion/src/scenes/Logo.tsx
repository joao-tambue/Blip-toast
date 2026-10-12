import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bot } from '../lib/Bot';
import { Sfx } from '../lib/Sfx';
import { bouncy, clamp, easeOut, entry, squish } from '../lib/motion';
import { Dot, Stage } from '../lib/ui';
import { fonts, light } from '../theme';

/* 0:05 — The drop. Blip bounces in, the wordmark's letters fall into place
 * and its signal dot lands last; then the tagline and platforms. */

const LETTERS = ['b', 'l', 'i', 'p'];
const HIT = 20; // the beat drop, once the iris has opened
const DOT_LAND = 52;
const PLATFORMS = ['iOS', 'Android', 'Web', 'Expo'];

export const Logo = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const botIn = bouncy(frame - HIT, fps, 0.6);
  const hop = Math.abs(Math.sin(((frame - HIT) / 30) * Math.PI)) * (frame > HIT + 30 ? 14 : 0);
  const dotIn = entry(frame - (DOT_LAND - 10), fps);
  const dotSq = squish(frame - DOT_LAND, fps, 0.7);
  const tagline = interpolate(frame, [70, 100], [0, 1], { ...clamp, easing: easeOut });

  return (
    <Stage tone="light" glow={{ x: 50, y: 30 }}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <Bot
          size={300}
          yaw={Math.sin(frame / 26) * 0.35}
          pitch={-0.06 + Math.sin(frame / 15) * 0.04}
          roll={(1 - botIn) * -0.5}
          style={{
            scale: String(Math.max(0, botIn)),
            translate: `0px ${-hop}px`,
            marginBottom: 6,
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            fontFamily: fonts.display,
            fontSize: 210,
            fontWeight: 600,
            letterSpacing: '-0.05em',
            lineHeight: 1,
            color: light.ink,
          }}
        >
          {LETTERS.map((letter, i) => {
            const at = HIT + 4 + i * 5;
            const p = bouncy(frame - at, fps, 0.5);
            const s = squish(frame - (at + 9), fps, 0.5);
            return (
              <span
                key={letter}
                style={{
                  display: 'inline-block',
                  transformOrigin: '50% 100%',
                  opacity: interpolate(frame, [at, at + 4], [0, 1], clamp),
                  translate: `0px ${(1 - p) * -160}px`,
                  scale: `${1 + s * 0.08} ${1 - s * 0.14}`,
                }}
              >
                {letter}
              </span>
            );
          })}
          <Dot
            size={86}
            style={{
              marginLeft: 14,
              transformOrigin: '50% 100%',
              translate: `0px ${(1 - dotIn) * -420}px`,
              scale: `${dotIn * (1 + dotSq * 0.4)} ${dotIn * (1 - dotSq * 0.45)}`,
              boxShadow: `0 10px 40px rgba(255,90,31,${0.35 * dotIn})`,
            }}
          />
        </div>

        <p
          style={{
            margin: '34px 0 0',
            fontSize: 52,
            fontWeight: 500,
            letterSpacing: '-0.02em',
            color: light.slate,
            opacity: tagline,
            translate: `0px ${(1 - tagline) * 30}px`,
          }}
        >
          Toast notifications for <span style={{ color: light.ink }}>React Native</span>
        </p>

        <div style={{ display: 'flex', gap: 16, marginTop: 34 }}>
          {PLATFORMS.map((name, i) => {
            const at = 108 + i * 7;
            const p = bouncy(frame - at, fps, 0.6);
            return (
              <span
                key={name}
                style={{
                  fontFamily: fonts.mono,
                  fontSize: 28,
                  padding: '10px 24px',
                  borderRadius: 999,
                  border: `2px solid ${light.line}`,
                  background: light.paper,
                  color: light.ink,
                  opacity: interpolate(frame, [at, at + 5], [0, 1], clamp),
                  scale: String(Math.max(0, p)),
                }}
              >
                {name}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>

      <Sfx name="impact" at={HIT} volume={0.9} />
      {LETTERS.map((_, i) => (
        <Sfx key={i} name="pop" at={HIT + 13 + i * 5} volume={0.35} />
      ))}
      <Sfx name="blip" at={DOT_LAND} volume={0.8} />
      <Sfx name="sparkle" at={DOT_LAND + 2} volume={0.45} />
      <Sfx name="swish" at={68} volume={0.25} />
      {PLATFORMS.map((_, i) => (
        <Sfx key={i} name="key" at={110 + i * 7} volume={0.5} />
      ))}
    </Stage>
  );
};
