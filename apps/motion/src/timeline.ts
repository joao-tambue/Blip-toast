import data from './timeline.json';

export type SceneId = (typeof data.scenes)[number]['id'];

export const FPS = data.fps;
export const TRANSITION = data.transition;

export const DURATION = Object.fromEntries(data.scenes.map((s) => [s.id, s.duration])) as Record<
  SceneId,
  number
>;

export const START = (() => {
  const starts = {} as Record<SceneId, number>;
  let at = 0;
  for (const scene of data.scenes) {
    starts[scene.id as SceneId] = at;
    at += scene.duration - TRANSITION;
  }
  return starts;
})();

export const TOTAL =
  data.scenes.reduce((sum, s) => sum + s.duration, 0) - TRANSITION * (data.scenes.length - 1);
