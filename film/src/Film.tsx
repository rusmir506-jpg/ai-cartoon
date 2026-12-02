import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import script from './data/script.json';
import timing from './data/timing.json';
import {SCENES} from './scenes';
import {ChapterCard} from './components/ChapterCard';
import {Grain, Vignette} from './components/Atmosphere';
import {SceneProvider} from './lib/scene';
import {C} from './lib/theme';
import {ease} from './lib/anim';

const FPS = 30;
const XFADE = 12; // frames of cross-dissolve between scenes

type Seg = {id: string; scene: string; voStart: number; voDur: number; sceneStart: number; sceneEnd: number};
type Chap = {id: string; start: number; card: number; end: number; segments: Seg[]};

/** Cross-dissolve wrapper with a gentle push-in. */
const Dissolve: React.FC<{dur: number; children: React.ReactNode; first?: boolean}> = ({dur, children, first}) => {
  const f = useCurrentFrame();
  const o = Math.min(first ? 1 : ease(f, 0, XFADE), 1 - ease(f, dur - XFADE, XFADE));
  const s = 1.0 + 0.015 * (f / dur);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

export const Film: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const chapters = (timing as {chapters: Chap[]}).chapters;
  const titles = Object.fromEntries(script.chapters.map((c) => [c.id, c]));
  return (
    <AbsoluteFill style={{background: C.black}}>
      {chapters.map((ch, ci) => (
        <React.Fragment key={ch.id}>
          {ch.segments.map((s, si) => {
            const Comp = SCENES[s.scene];
            const from = Math.round(s.sceneStart * FPS) - (si === 0 && ci === 0 ? 0 : XFADE);
            const to = Math.round(s.sceneEnd * FPS) + XFADE;
            const dur = Math.max(1, to - from);
            const voOffset = Math.round(s.voStart * FPS) - from;
            return (
              <Sequence key={s.id} from={from} durationInFrames={dur} name={`${s.id} · ${s.scene}`}>
                <SceneProvider info={{segId: s.id, dur, voOffset, voDur: s.voDur}}>
                  <Dissolve dur={dur} first={si === 0 && ci === 0}>
                    {Comp ? <Comp /> : null}
                  </Dissolve>
                </SceneProvider>
              </Sequence>
            );
          })}
          {ch.card > 0 && (
            <Sequence from={Math.round(ch.start * FPS) - 6} durationInFrames={Math.round(ch.card * FPS) + 18} name={`card · ${ch.id}`}>
              <ChapterCard num={titles[ch.id].num} title={titles[ch.id].title} dur={Math.round(ch.card * FPS) + 18} withFilmTitle={ci === 1} />
            </Sequence>
          )}
        </React.Fragment>
      ))}
      <Vignette strength={0.7} />
      <Grain opacity={0.06} />
      {withAudio && <Audio src={staticFile('audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
