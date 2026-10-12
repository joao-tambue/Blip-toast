import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { continueRender, delayRender } from 'remotion';
import { BotAvatar, type BotAvatarState } from 'bot-avatars';
import { light } from '../theme';

interface BotProps {
  size: number;
  yaw?: number;
  pitch?: number;
  roll?: number;
  state?: BotAvatarState;
  bowTie?: boolean;
  style?: CSSProperties;
}

export function Bot({ size, yaw = 0, pitch = -0.04, roll = 0, state = 'default', bowTie = true, style }: BotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [handle] = useState(() => delayRender('Blip bot canvas'));

  useEffect(() => {
    let frame = 0;
    let done = false;
    const started = performance.now();
    const check = () => {
      const canvas = ref.current?.querySelector('canvas');
      const shown = canvas && getComputedStyle(canvas).opacity === '1';
      if (shown || performance.now() - started > 15000) {
        done = true;
        continueRender(handle);
        return;
      }
      frame = requestAnimationFrame(check);
    };
    check();
    return () => {
      cancelAnimationFrame(frame);
      if (!done) continueRender(handle);
    };
  }, [handle]);

  return (
    <div ref={ref} style={{ width: size, height: size, ...style }}>
      <BotAvatar
        type="square"
        state={state}
        face="mouth"
        size={size}
        bowTie={bowTie}
        accessoryColor={light.signal}
        paused
        interactive={false}
        theme="light"
        pose={{ yaw, pitch, roll }}
      />
    </div>
  );
}
