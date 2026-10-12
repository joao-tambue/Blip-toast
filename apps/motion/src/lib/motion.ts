import { Easing, interpolate, spring } from 'remotion';

export function rnSpring({
  frame,
  fps,
  tension,
  friction,
  from = 0,
  to = 1,
}: {
  frame: number;
  fps: number;
  tension: number;
  friction: number;
  from?: number;
  to?: number;
}) {
  return spring({
    frame,
    fps,
    from,
    to,
    config: {
      stiffness: (tension - 30) * 3.62 + 194,
      damping: (friction - 8) * 3 + 25,
      mass: 1,
    },
  });
}

/** ToastItem entry (fade + scale): tension 200, friction 20. */
export const entry = (frame: number, fps: number) =>
  rnSpring({ frame, fps, tension: 200, friction: 20 });

/** ToastContainer stack moves: tension 180, friction 22. */
export const stack = (frame: number, fps: number) =>
  rnSpring({ frame, fps, tension: 180, friction: 22 });

/** ToastItem expand/landing springs at the default bounce (0.4). */
export const bouncy = (frame: number, fps: number, bounce = 0.4) =>
  rnSpring({ frame, fps, tension: 200 + bounce * 400, friction: 10 + bounce * 5 });

/**
 * The landing squish: a quick 100ms squash, then a bouncy spring back to rest.
 * Returns 0 at rest and 1 at full squash.
 */
export function squish(frame: number, fps: number, bounce = 0.4) {
  const down = 0.1 * fps;
  if (frame < 0) return 0;
  if (frame < down) {
    return interpolate(frame, [0, down], [0, 1], { easing: Easing.out(Easing.cubic) });
  }
  return 1 - bouncy(frame - down, fps, bounce);
}

/** ToastItem's error shake: five 50ms steps (10, -10, 6, -6, 0). */
export function shake(frame: number, fps: number) {
  const step = 0.05 * fps;
  return interpolate(frame, [0, step, 2 * step, 3 * step, 4 * step, 5 * step], [0, 10, -10, 6, -6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
