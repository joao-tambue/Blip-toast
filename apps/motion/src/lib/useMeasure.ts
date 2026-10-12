import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { continueRender, delayRender, useVideoConfig } from 'remotion';
import { fontsReady } from '../fonts';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function useMeasure<T extends HTMLElement>(): [RefObject<T | null>, Record<string, Box> | null] {
  const ref = useRef<T>(null);
  const { width } = useVideoConfig();
  const [boxes, setBoxes] = useState<Record<string, Box> | null>(null);
  const [handle] = useState(() => delayRender('Measuring layout'));

  useLayoutEffect(() => {
    let cancelled = false;
    let frame = 0;

    const measure = () => {
      const root = ref.current;
      if (cancelled || !root) return;
      if (root.offsetWidth < width - 1) {
        frame = requestAnimationFrame(measure);
        return;
      }
      const result: Record<string, Box> = {};
      root.querySelectorAll<HTMLElement>('[data-measure]').forEach((el) => {
        let x = 0;
        let y = 0;
        let node: HTMLElement | null = el;
        while (node && node !== root) {
          x += node.offsetLeft;
          y += node.offsetTop;
          node = node.offsetParent as HTMLElement | null;
        }
        result[el.dataset.measure!] = { x, y, w: el.offsetWidth, h: el.offsetHeight };
      });
      setBoxes(result);
      continueRender(handle);
    };

    void fontsReady.then(() => document.fonts.ready).then(measure);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [handle, width]);

  return [ref, boxes];
}
