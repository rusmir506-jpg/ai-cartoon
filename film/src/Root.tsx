import React from 'react';
import {Composition, Still} from 'remotion';
import './lib/theme';
import {Film} from './Film';
import {ChannelIntro, Thumbnail} from './Extras';
import timing from './data/timing.json';

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={timing.totalFrames} fps={30} width={1920} height={1080} defaultProps={{withAudio: true}} />
    <Composition id="FilmSilent" component={Film} durationInFrames={timing.totalFrames} fps={30} width={1920} height={1080} defaultProps={{withAudio: false}} />
    <Composition id="ChannelIntro" component={ChannelIntro} durationInFrames={180} fps={30} width={1920} height={1080} />
    <Still id="Thumbnail" component={Thumbnail} width={1280} height={720} />
  </>
);
