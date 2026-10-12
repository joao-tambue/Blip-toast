import { Audio } from '@remotion/media';
import { linearTiming, springTiming, TransitionSeries } from '@remotion/transitions';
import { clockWipe } from '@remotion/transitions/clock-wipe';
import { iris } from '@remotion/transitions/iris';
import { pushCut } from '@remotion/transitions/push-cut';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { AbsoluteFill, staticFile, useVideoConfig } from 'remotion';
import { Sfx } from './lib/Sfx';
import { CodeToToast } from './scenes/CodeToToast';
import { Intro } from './scenes/Intro';
import { Logo } from './scenes/Logo';
import { MakeItYours } from './scenes/MakeItYours';
import { Outro } from './scenes/Outro';
import { Positions } from './scenes/Positions';
import { PromiseScene } from './scenes/Promise';
import { Variants } from './scenes/Variants';
import { DURATION, START, TRANSITION } from './timeline';

/* The ~32s launch film. Scene lengths live in timeline.json, shared with
 * scripts/gen-audio.mjs so the music's drop and final hit land on the cuts. */

export const BlipToastLaunch = () => {
  const { fps, width, height } = useVideoConfig();
  const t = linearTiming({ durationInFrames: TRANSITION });
  const springy = springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION });

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e1114' }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Intro" durationInFrames={DURATION.intro} premountFor={fps}>
          <Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={iris({ width, height })} timing={t} />
        <TransitionSeries.Sequence name="Logo" durationInFrames={DURATION.logo} premountFor={fps}>
          <Logo />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={springy} />
        <TransitionSeries.Sequence name="Code to toast" durationInFrames={DURATION.code} premountFor={fps}>
          <CodeToToast />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({ direction: 'from-bottom' })} timing={t} />
        <TransitionSeries.Sequence name="Variants" durationInFrames={DURATION.variants} premountFor={fps}>
          <Variants />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={iris({ width, height })} timing={t} />
        <TransitionSeries.Sequence name="Promise" durationInFrames={DURATION.promise} premountFor={fps}>
          <PromiseScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={pushCut({ flashColor: '#ff5a1f', flashOpacity: 0.35 })} timing={t} />
        <TransitionSeries.Sequence name="Make it yours" durationInFrames={DURATION.custom} premountFor={fps}>
          <MakeItYours />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={clockWipe({ width, height })} timing={t} />
        <TransitionSeries.Sequence name="Positions" durationInFrames={DURATION.positions} premountFor={fps}>
          <Positions />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({ direction: 'from-bottom' })} timing={springy} />
        <TransitionSeries.Sequence name="Outro" durationInFrames={DURATION.cta} premountFor={fps}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Audio name="Music" src={staticFile('music.wav')} volume={0.75} />
      {/* A whoosh on every cut (iris cuts get the bigger one). */}
      <Sfx name="whoosh" at={START.logo - 6} volume={0.35} />
      <Sfx name="swish" at={START.code - 2} volume={0.5} />
      <Sfx name="whoosh" at={START.variants - 4} volume={0.45} />
      <Sfx name="whoosh" at={START.promise - 4} volume={0.45} />
      <Sfx name="swish" at={START.custom - 2} volume={0.5} />
      <Sfx name="whoosh" at={START.positions - 4} volume={0.45} />
      <Sfx name="swish" at={START.cta - 2} volume={0.5} />
    </AbsoluteFill>
  );
};
