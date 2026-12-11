import type { CSSProperties, ReactNode } from 'react';
import { fonts, light } from '../theme';

/** A minimal phone: frame, dynamic island, status bar and a profile screen. */
export function Phone({
  width = 430,
  height = 880,
  children,
  style,
  screen = true,
  tone = 'light',
}: {
  width?: number;
  height?: number;
  children?: ReactNode;
  style?: CSSProperties;
  screen?: boolean;
  tone?: 'light' | 'dark';
}) {
  const bg = tone === 'dark' ? '#13171b' : light.chalk;
  return (
    <div
      style={{
        position: 'absolute',
        width,
        height,
        borderRadius: 68,
        background: '#0b0d10',
        padding: 12,
        boxShadow: '0 40px 90px -30px rgba(16,20,24,0.55), inset 0 0 0 2px #2a3139',
        ...style,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 56,
          overflow: 'hidden',
          background: bg,
          fontFamily: fonts.sans,
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: '50%',
            translate: '-50% 0',
            width: 120,
            height: 34,
            borderRadius: 999,
            background: '#0b0d10',
            zIndex: 3,
          }}
        />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            padding: '20px 34px 0',
            fontSize: 17,
            fontWeight: 600,
            color: tone === 'dark' ? '#e8ecef' : light.ink,
          }}
        >
          <span>9:41</span>
          <span style={{ letterSpacing: 2 }}>●●●</span>
        </div>
        {screen ? <ProfileScreen /> : null}
        {children}
      </div>
    </div>
  );
}

function Bar({ w, h = 14, c = light.line, r = 8, mt = 0 }: { w: number | string; h?: number; c?: string; r?: number; mt?: number }) {
  return <div style={{ width: w, height: h, borderRadius: r, background: c, marginTop: mt }} />;
}

function ProfileScreen() {
  return (
    <div style={{ padding: '48px 28px 0', color: light.ink }}>
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.02em' }}>Profile</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 26 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 999,
            background: 'linear-gradient(135deg, #ff8a5c, #ff5a1f)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: 24,
          }}
        >
          AL
        </div>
        <div>
          <Bar w={150} h={16} c={light.ink} />
          <Bar w={110} h={12} mt={10} />
        </div>
      </div>
      {['Name', 'Email', 'Bio'].map((label) => (
        <div key={label} style={{ marginTop: 26 }}>
          <div style={{ fontSize: 15, color: light.slate, fontWeight: 600 }}>{label}</div>
          <div
            style={{
              marginTop: 8,
              height: label === 'Bio' ? 110 : 52,
              borderRadius: 16,
              background: light.paper,
              border: `1.5px solid ${light.lineSoft}`,
              padding: '17px 16px',
            }}
          >
            <Bar w={label === 'Bio' ? '80%' : '55%'} h={13} c={light.lineSoft} />
          </div>
        </div>
      ))}
      <div
        style={{
          marginTop: 30,
          height: 58,
          borderRadius: 999,
          background: light.ink,
          color: light.fog,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 600,
          fontSize: 19,
        }}
      >
        Save changes
      </div>
    </div>
  );
}
