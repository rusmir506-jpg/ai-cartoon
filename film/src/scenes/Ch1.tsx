import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, Grid, LightSweep} from '../components/Atmosphere';
import {Kicker, KineticTitle, LowerThird} from '../components/Text';
import {ArchivePhoto} from '../components/Photo';
import {Lock, Scales, Trophy, Bank} from '../components/Icons';
import {C, F} from '../lib/theme';
import {ease, easeInOut, pop, rand} from '../lib/anim';
import {useCue, useScene, useVoEnd} from '../lib/scene';

/** Frost creeping in from the frame edges. */
export const Frost: React.FC<{progress: number}> = ({progress}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      opacity: progress,
      background: `radial-gradient(ellipse ${130 - progress * 40}% ${120 - progress * 40}% at 50% 50%, transparent 55%, rgba(143,220,255,0.18) 80%, rgba(220,245,255,0.35) 100%)`,
      boxShadow: `inset 0 0 ${120 * progress}px rgba(143,220,255,0.45)`,
    }}
  >
    {new Array(28).fill(0).map((_, i) => {
      const edge = i % 4;
      const r = rand(i + 3);
      const len = (80 + r * 220) * progress;
      const pos = rand(i * 9) * 100;
      const style: React.CSSProperties =
        edge === 0
          ? {left: `${pos}%`, top: 0, width: 2, height: len}
          : edge === 1
            ? {left: `${pos}%`, bottom: 0, width: 2, height: len}
            : edge === 2
              ? {top: `${pos}%`, left: 0, height: 2, width: len}
              : {top: `${pos}%`, right: 0, height: 2, width: len};
      return <div key={i} style={{position: 'absolute', background: 'linear-gradient(90deg, rgba(200,240,255,0.7), transparent)', ...style, transform: `rotate(${(r - 0.5) * 40}deg)`}} />;
    })}
  </AbsoluteFill>
);

export const BillionReveal: React.FC = () => {
  const f = useCurrentFrame();
  const {voOffset} = useScene();
  const pound = ease(f, voOffset - 50, 30);
  const num = ease(f, voOffset - 20, 50);
  const word = ease(f, voOffset + 25, 30);
  const frozenAt = useCue('замороженном', 0, 0.35);
  const promisedAt = useCue('обещаны', 0, 0.9);
  const frost = ease(f, frozenAt, 60);
  const v = (2.5 * num).toFixed(1);
  const glow = 0.6 + 0.4 * Math.sin(f / 18);
  return (
    <AbsoluteFill style={{background: C.black}}>
      <Backdrop tint="#2a1446" tint2="#0b1633" intensity={ease(f, voOffset, 90) * 0.8} />
      <Dust count={50} seed={3} speed={0.6} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 30}}>
          <span style={{fontFamily: F.display, fontWeight: 300, fontSize: 240, color: C.goldLight, opacity: pound, textShadow: `0 0 ${60 * glow}px ${C.gold}`}}>£</span>
          <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 300, color: C.goldLight, opacity: num, letterSpacing: 4, textShadow: `0 0 ${70 * glow}px ${C.gold}aa, 0 0 140px ${C.gold}55`, fontVariantNumeric: 'tabular-nums'}}>{v}</span>
        </div>
        <div style={{fontFamily: F.display, fontWeight: 500, fontSize: 120, color: C.cream, letterSpacing: 40 - 22 * word, opacity: word, marginTop: -30, textShadow: '0 0 40px rgba(246,213,139,0.4)'}}>BILLION</div>
        <div style={{marginTop: 40, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, frozenAt, 25)}}>
          <Lock size={60} color={C.ice} draw={ease(f, frozenAt, 30)} />
          <span style={{fontFamily: F.mono, fontSize: 36, color: C.ice, letterSpacing: 6}}>ЗАМОРОЖЕНО · С 2022 ГОДА</span>
        </div>
      </AbsoluteFill>
      <LightSweep progress={easeInOut(f, voOffset + 20, 80)} />
      <Frost progress={frost * 0.9} />
      <div style={{position: 'absolute', bottom: 90, width: '100%', textAlign: 'center', fontFamily: F.body, fontSize: 30, color: 'rgba(239,231,214,0.75)', opacity: ease(f, promisedAt - 30, 25)}}>
        бывший владелец · правительство · получатели помощи
      </div>
    </AbsoluteFill>
  );
};

export const PortraitIntro: React.FC = () => {
  const f = useCurrentFrame();
  const nameAt = useCue('Роман', 0, 0.4);
  const coopAt = useCue('кооператива', 0, 0.65);
  return (
    <AbsoluteFill>
      <ArchivePhoto id="abramovich_2014" frame="print" printWidth={620} printX={1300} printY={540} rotate={-2} from={[0, 0, 1.0]} to={[-20, 0, 1.06]} />
      <div style={{position: 'absolute', left: 110, top: 200, opacity: ease(f, 5, 20)}}>
        <Kicker text="ФК «Челси» · продажа 2022" />
      </div>
      <div style={{position: 'absolute', left: 110, top: 300, width: 760}}>
        <KineticTitle text="Деньги от продажи клуба" start={10} size={74} align="left" color={C.cream} />
      </div>
      <LowerThird title="РОМАН АБРАМОВИЧ" subtitle="владелец ФК «Челси» в 2003–2022 гг." start={nameAt - 5} style={{bottom: 260}} />
      <div style={{position: 'absolute', left: 110, bottom: 150, display: 'flex', gap: 16, opacity: ease(f, coopAt, 20)}}>
        {['кооператив', '→', 'нефть', '→', 'миллиарды'].map((t, i) => (
          <span key={i} style={{fontFamily: F.mono, fontSize: 30, color: t === '→' ? C.gold : C.cream, opacity: ease(f, coopAt + i * 8, 12)}}>
            {t}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const BigQuestion: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const a1 = useCue('футбольную', 0, 0.15);
  const a2 = useCue('бизнес', 0, 0.3);
  const a3 = useCue('судьба', 0, 0.5);
  const a4 = useCue('правительств', 0, 0.62);
  const back = useCue('вернуться', 0, 0.85);
  const voEnd = useVoEnd();
  const rewind = easeInOut(f, back - 10, Math.max(30, dur - back - 5));
  const year = Math.round(2026 - 60 * rewind);
  const items = [
    {at: a1, icon: <Trophy size={150} draw={ease(f, a1, 30)} />, label: 'Футбольная империя'},
    {at: a2, icon: <Bank size={150} draw={ease(f, a2, 30)} />, label: 'Бизнес-активы'},
    {at: a4, icon: <Scales size={150} color={C.ice} draw={ease(f, a4, 30)} />, label: 'Правительства и суды'},
  ];
  const fadeItems = 1 - ease(f, back - 15, 20);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2={C.navy} />
      <Grid opacity={0.07} />
      <AbsoluteFill style={{opacity: fadeItems}}>
        <div style={{position: 'absolute', top: 170, width: '100%', display: 'flex', justifyContent: 'center', gap: 180}}>
          {items.map((it, i) => {
            const s = pop(f, it.at);
            return (
              <div key={i} style={{textAlign: 'center', opacity: Math.min(1, s * 1.4), transform: `translateY(${(1 - s) * 40}px)`}}>
                {it.icon}
                <div style={{fontFamily: F.display, fontSize: 38, color: C.cream, marginTop: 18, letterSpacing: 3, textTransform: 'uppercase'}}>{it.label}</div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 560, width: '100%', padding: '0 200px'}}>
          <KineticTitle text="Кто решает судьбу миллиардов?" start={a3} size={96} glow={`${C.gold}55`} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: ease(f, back - 5, 15) * (1 - ease(f, voEnd + 10, 15))}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 360, color: C.cream, letterSpacing: 10, filter: `blur(${(1 - Math.abs(rewind - 0.5) * 2) * 3}px)`, textShadow: `0 0 50px ${C.violet}`}}>{year}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
