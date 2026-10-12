import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { dark, fonts, light } from '../theme';

/** A scene background with a slow camera drift and a soft signal glow. */
export function Stage({
  tone,
  children,
  glow = { x: 50, y: 45 },
  grid = true,
}: {
  tone: 'light' | 'dark';
  children: ReactNode;
  glow?: { x: number; y: number } | null;
  grid?: boolean;
}) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = tone === 'dark' ? dark : light;
  const dot = tone === 'dark' ? 'rgba(255,255,255,0.055)' : 'rgba(16,20,24,0.07)';

  return (
    <AbsoluteFill style={{ backgroundColor: t.fog, color: t.ink, fontFamily: fonts.sans, overflow: 'hidden' }}>
      {grid ? (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(${dot} 1.6px, transparent 1.8px)`,
            backgroundSize: '44px 44px',
            backgroundPosition: `${interpolate(frame, [0, durationInFrames], [0, -44])}px ${interpolate(frame, [0, durationInFrames], [0, -22])}px`,
            maskImage: 'radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 100%)',
          }}
        />
      ) : null}
      {glow ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, ${tone === 'dark' ? 'rgba(255,106,51,0.16)' : 'rgba(255,90,31,0.10)'} 0%, transparent 42%)`,
          }}
        />
      ) : null}
      <AbsoluteFill
        style={{
          scale: String(interpolate(frame, [0, durationInFrames], [1, 1.035])),
        }}
      >
        {children}
      </AbsoluteFill>
      {tone === 'dark' ? (
        <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)' }} />
      ) : null}
    </AbsoluteFill>
  );
}

/** The site's signal dot. */
export function Dot({ size, color = light.signal, style }: { size: number; color?: string; style?: CSSProperties }) {
  return (
    <span
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        borderRadius: 999,
        background: color,
        ...style,
      }}
    />
  );
}

/** A small mono label, used for API names on screen. */
export function Mono({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <span style={{ fontFamily: fonts.mono, ...style }}>{children}</span>;
}
