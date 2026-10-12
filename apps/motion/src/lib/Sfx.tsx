import { Audio } from '@remotion/media';
import { Sequence, staticFile } from 'remotion';

export type SfxName =
  | 'blip'
  | 'pop'
  | 'whoosh'
  | 'swish'
  | 'typing'
  | 'key'
  | 'enter'
  | 'chime'
  | 'error'
  | 'impact'
  | 'riser'
  | 'switch'
  | 'sparkle';

/** A synthesized sound effect (see scripts/gen-audio.mjs) placed at `at`. */
export function Sfx({
  name,
  at,
  volume = 1,
  duration,
}: {
  name: SfxName;
  at: number;
  volume?: number;
  /** Cut the sound after this many frames (e.g. a typing burst). */
  duration?: number;
}) {
  return (
    <Sequence name={`♪ ${name}`} from={at} durationInFrames={duration} layout="none">
      <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
    </Sequence>
  );
}
