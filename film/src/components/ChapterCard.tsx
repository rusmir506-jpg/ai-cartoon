import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, LightSweep} from './Atmosphere';
import {C, F} from '../lib/theme';
import {ease, easeInOut} from '../lib/anim';

export const ChapterCard: React.FC<{num: number; title: string; dur: number; withFilmTitle?: boolean}> = ({num, title, dur, withFilmTitle}) => {
  const f = useCurrentFrame();
  const outStart = dur - 14;
  const out = 1 - ease(f, outStart, 14);
  const chapStart = withFilmTitle ? 70 : 0;
  const ft = withFilmTitle ? Math.min(ease(f, 0, 20), 1 - ease(f, chapStart - 12, 12)) : 0;
  return (
    <AbsoluteFill style={{background: C.black, opacity: out}}>
      <Backdrop tint={C.purple} tint2={C.navy} intensity={0.7} />
      <Dust count={30} seed={num * 7} />
      {withFilmTitle && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: ft}}>
          <div style={{fontFamily: F.display, fontWeight: 500, fontSize: 40, color: C.gold, letterSpacing: 24 - 8 * ease(f, 0, 60)}}>BILLIONAIRE STORIES</div>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, color: C.cream, letterSpacing: 8, textShadow: `0 0 50px ${C.gold}55`}}>РОМАН АБРАМОВИЧ</div>
          <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 38, color: C.goldLight, marginTop: 8}}>миллиарды, «Челси» и международный скандал</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: ease(f, chapStart, 14)}}>
        <div style={{fontFamily: F.mono, fontSize: 34, color: C.gold, letterSpacing: 14, opacity: ease(f, chapStart, 15)}}>ГЛАВА {num}</div>
        <div style={{width: 600 * ease(f, chapStart + 4, 25), height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, margin: '24px 0'}} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 120, color: C.cream, letterSpacing: 6, textTransform: 'uppercase', transform: `translateY(${(1 - ease(f, chapStart + 6, 22)) * 30}px)`, opacity: ease(f, chapStart + 6, 18)}}>{title}</div>
      </AbsoluteFill>
      <LightSweep progress={easeInOut(f, chapStart + 10, 50)} />
    </AbsoluteFill>
  );
};
