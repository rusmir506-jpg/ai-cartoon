import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, Grain, LightSweep, Vignette} from './components/Atmosphere';
import {PortraitCard} from './components/Illustrations';
import {Lock, Trophy} from './components/Icons';
import {SceneProvider} from './lib/scene';
import {C, F} from './lib/theme';
import {ease, easeInOut} from './lib/anim';
import {Frost} from './scenes/Ch1';

/** YouTube thumbnail 1280×720 (rendered as a still). */
export const Thumbnail: React.FC = () => (
  <SceneProvider info={{segId: '', dur: 1, voOffset: 0, voDur: 0}}>
    <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
      <Backdrop tint="#0b3fa8" tint2={C.purple} intensity={1.1} />
      <Dust count={40} seed={4} />
      <div style={{position: 'absolute', right: -10, top: 380}}>
        <PortraitCard x={0} y={0} scale={0.82} caption="АБРАМОВИЧ" years="Сибнефть · Челси · санкции" />
      </div>
      <div style={{position: 'absolute', left: 50, top: 46, fontFamily: F.display, fontWeight: 500, fontSize: 30, color: C.gold, letterSpacing: 10}}>BILLIONAIRE STORIES</div>
      <div style={{position: 'absolute', left: 46, top: 100, fontFamily: F.display, fontWeight: 700, fontSize: 196, lineHeight: 0.92, color: C.goldLight, textShadow: `0 0 50px ${C.gold}aa, 0 6px 0 #000`}}>
        £2,5
        <br />
        <span style={{fontSize: 150}}>МЛРД</span>
      </div>
      <div style={{position: 'absolute', left: 50, top: 470, display: 'flex', alignItems: 'center', gap: 18, background: C.ice, padding: '10px 26px', transform: 'rotate(-3deg)'}}>
        <Lock size={60} color={C.black} stroke={9} />
        <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.black}}>ЗАМОРОЖЕНЫ</span>
      </div>
      <div style={{position: 'absolute', left: 50, top: 600, fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.cream, textShadow: '0 4px 20px #000'}}>ГДЕ ДЕНЬГИ ЗА «ЧЕЛСИ»?</div>
      <div style={{position: 'absolute', left: 560, top: 150, opacity: 0.85}}>
        <Trophy size={150} color="#9fc0ff" />
      </div>
      <Frost progress={0.55} />
      <Vignette strength={0.55} />
    </AbsoluteFill>
  </SceneProvider>
);

/** Channel intro / ident (≈6 s). */
export const ChannelIntro: React.FC = () => {
  const f = useCurrentFrame();
  const letters = 'BILLIONAIRE STORIES'.split('');
  const out = 1 - ease(f, 160, 20);
  return (
    <AbsoluteFill style={{background: C.black, opacity: out}}>
      <Backdrop tint={C.purple} tint2={C.navy} intensity={ease(f, 0, 40)} />
      <Dust count={60} seed={9} speed={1.4} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{width: 160, height: 160, border: `3px solid ${C.gold}`, transform: `rotate(${45 + (1 - ease(f, 0, 50)) * 180}deg) scale(${ease(f, 0, 40)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 40px ${C.gold}66`}}>
          <div style={{transform: 'rotate(-45deg)', fontFamily: F.display, fontWeight: 700, fontSize: 80, color: C.goldLight}}>B</div>
        </div>
        <div style={{display: 'flex', marginTop: 60}}>
          {letters.map((l, i) => {
            const p = ease(f, 30 + i * 3, 18);
            return (
              <span key={i} style={{fontFamily: F.display, fontWeight: 700, fontSize: 110, color: C.cream, letterSpacing: 10, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, display: 'inline-block', minWidth: l === ' ' ? 40 : undefined}}>
                {l}
              </span>
            );
          })}
        </div>
        <div style={{width: 900 * ease(f, 80, 30), height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, marginTop: 20}} />
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 40, color: C.goldLight, marginTop: 20, opacity: ease(f, 95, 25)}}>истории больших денег</div>
      </AbsoluteFill>
      <LightSweep progress={easeInOut(f, 70, 60)} />
      <Vignette />
      <Grain />
      <Audio src={staticFile('audio/channel_intro.wav')} />
    </AbsoluteFill>
  );
};
