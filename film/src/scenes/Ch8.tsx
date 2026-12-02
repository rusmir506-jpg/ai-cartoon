import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, LightSweep} from '../components/Atmosphere';
import {BarChart} from '../components/Data';
import {Kicker, SourceTag} from '../components/Text';
import {ArchivePhoto} from '../components/Photo';
import {Barrel, Duck, Factory, Lock, Trophy, Yacht} from '../components/Icons';
import {Frost} from './Ch1';
import {C, F} from '../lib/theme';
import {ease, easeInOut, pop} from '../lib/anim';
import {useCue, useScene, useVoEnd} from '../lib/scene';

export const RecapJourney: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const cues = [useCue('Пластиковые', 0, 0.05), useCue('Нефтяная', 0, 0.2), useCue('Сибнефть', 0, 0.35), useCue('Сталь', 0, 0.5), useCue('футбольный', 0, 0.7)];
  const items = [
    {icon: Duck, year: '1980-е', label: 'кооператив'},
    {icon: Barrel, year: '1990-е', label: 'нефтяная торговля'},
    {icon: Barrel, year: '1995–2005', label: '«Сибнефть» → «Газпром»'},
    {icon: Factory, year: '2006+', label: 'сталь · яхты · особняки'},
    {icon: Trophy, year: '2003–2022', label: '«Челси»'},
  ];
  const pan = easeInOut(f, 0, dur) * 80;
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2="#3a2a06" />
      <Dust count={50} seed={31} />
      <div style={{position: 'absolute', left: 110, top: 100}}>
        <Kicker text="Глава 8 · путь" />
      </div>
      <div style={{position: 'absolute', left: 120 - pan, top: 560, width: 2000, height: 3, background: `linear-gradient(90deg, ${C.gold}, ${C.violet})`, transform: `scaleX(${ease(f, 0, 60)})`, transformOrigin: 'left'}} />
      {items.map((it, i) => {
        const s = pop(f, cues[i]);
        const Icon = it.icon;
        return (
          <div key={i} style={{position: 'absolute', left: 120 + i * 380 - pan, top: 300, width: 360, textAlign: 'center', opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px)`}}>
            <Icon size={180} draw={ease(f, cues[i], 30)} color={i === 4 ? '#9fc0ff' : C.goldLight} />
            <div style={{width: 22, height: 22, borderRadius: 11, margin: '40px auto 0', background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 46, color: C.cream, marginTop: 30}}>{it.year}</div>
            <div style={{fontFamily: F.body, fontSize: 28, color: C.gold, marginTop: 6}}>{it.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const WealthNow: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Forbes', 0, 0.2);
  const a2 = useCue('заморожены', 0, 0.7);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a2a06" tint2="#0b2a4a" />
      <div style={{position: 'absolute', left: 110, top: 90}}>
        <Kicker text="Оценки состояния · Forbes" />
      </div>
      <BarChart
        bars={[
          {label: '2008', value: 23.5, display: '$23,5 млрд', note: 'Forbes'},
          {label: '2021', value: 14.5, display: '$14,5 млрд', note: 'Forbes'},
          {label: '04.2026', value: 9.3, display: '$9,3 млрд', color: C.ice, note: 'Forbes Россия'},
        ]}
        max={25}
        at={a1 - 30}
        x={200}
        y={820}
        width={1000}
        height={560}
        stagger={18}
      />
      <div style={{position: 'absolute', right: 120, top: 330, width: 560, opacity: ease(f, a2 - 10, 20)}}>
        <Lock size={140} color={C.ice} draw={ease(f, a2 - 10, 30)} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 58, color: C.ice, marginTop: 16}}>АКТИВЫ В UK И ЕС ЗАМОРОЖЕНЫ</div>
        <div style={{fontFamily: F.body, fontSize: 28, color: C.cream, marginTop: 10}}>их судьба зависит от правительств и судов</div>
      </div>
      <SourceTag text="Источники: Forbes (2008, 2021); Forbes Россия, профиль от 22.04.2026. Оценки, а не отчётные данные." start={a1} />
    </AbsoluteFill>
  );
};

export const ReturnAccount: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('две', 0, 0.15);
  const a2 = useCue('принадлежат', 0, 0.45);
  const a3 = useCue('обещанные', 0, 0.75);
  const glow = 0.6 + 0.4 * Math.sin(f / 18);
  return (
    <AbsoluteFill style={{background: C.black}}>
      <Backdrop tint="#2a1446" tint2="#0b1633" intensity={0.6} />
      <Dust count={40} seed={3} speed={0.5} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 230, color: C.goldLight, opacity: ease(f, a1 - 15, 25), textShadow: `0 0 ${70 * glow}px ${C.gold}aa`}}>£2,5 млрд</div>
        <div style={{display: 'flex', gap: 80, marginTop: 30}}>
          <div style={{textAlign: 'center', opacity: ease(f, a2, 20)}}>
            <div style={{fontFamily: F.mono, fontSize: 26, color: C.gold}}>ПРИНАДЛЕЖАТ</div>
            <div style={{fontFamily: F.display, fontSize: 50, color: C.cream}}>компании Fordstam</div>
          </div>
          <div style={{width: 2, background: `${C.gold}66`, opacity: ease(f, a3, 20)}} />
          <div style={{textAlign: 'center', opacity: ease(f, a3, 20)}}>
            <div style={{fontFamily: F.mono, fontSize: 26, color: C.ice}}>ОБЕЩАНЫ</div>
            <div style={{fontFamily: F.display, fontSize: 50, color: C.cream}}>жертвам войны</div>
          </div>
        </div>
      </AbsoluteFill>
      <Frost progress={0.5 + 0.3 * ease(f, a3, 60)} />
    </AbsoluteFill>
  );
};

export const FinalQuestion: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const a1 = useCue('Трофеи', 0, 0.5);
  const a2 = useCue('Заголовки', 0, 0.58);
  const a3 = useCue('цифра', 0, 0.7);
  const a4 = useCue('Последнее', 0, 0.85);
  const voEnd = useVoEnd();
  const big = ease(f, a3 - 5, 40);
  const outro = ease(f, voEnd + 15, 30);
  const fadeAll = 1 - ease(f, dur - 40, 35);
  return (
    <AbsoluteFill style={{background: C.black, opacity: fadeAll}}>
      <AbsoluteFill style={{opacity: 1 - outro * 0.6}}>
        <ArchivePhoto id="abramovich_2014" frame="print" printWidth={520} printX={1460} printY={470} rotate={1.5} from={[0, 0, 1.0]} to={[0, -10, 1.08]} showCredit={false} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 110, top: 150, width: 980}}>
        <div style={{fontFamily: F.serif, fontSize: 56, color: C.cream, lineHeight: 1.25, opacity: ease(f, 10, 25) * (1 - ease(f, a1 - 10, 15))}}>Что остаётся от империи, когда меняются обстоятельства?</div>
        {[
          {t: 'Трофеи?', at: a1, icon: <Trophy size={90} draw={ease(f, a1, 25)} />},
          {t: 'Заголовки?', at: a2, icon: <Yacht size={90} draw={ease(f, a2, 25)} color={C.cream} />},
        ].map((q, i) => (
          <div key={q.t} style={{position: 'absolute', top: 40 + i * 130, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, q.at, 15) * (1 - big)}}>
            {q.icon}
            <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 90, color: C.cream}}>{q.t}</span>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', opacity: big * (1 - outro)}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 190, color: C.goldLight, letterSpacing: 4, textShadow: `0 0 60px ${C.gold}aa, 0 0 120px ${C.gold}55`, transform: `scale(${0.9 + 0.1 * big})`}}>£2,500,000,000</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 46, color: C.cream, opacity: ease(f, a4, 20)}}>последнее слово в этой истории пока не сказано</div>
      </div>
      <LightSweep progress={easeInOut(f, a3, 70)} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: outro, background: `rgba(4,5,10,${0.85 * outro})`}}>
        <div style={{fontFamily: F.display, fontWeight: 500, fontSize: 34, color: C.gold, letterSpacing: 18}}>BILLIONAIRE STORIES</div>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 96, color: C.cream, letterSpacing: 6, marginTop: 10}}>РОМАН АБРАМОВИЧ</div>
        <div style={{fontFamily: F.mono, fontSize: 22, color: 'rgba(239,231,214,0.6)', marginTop: 30, textAlign: 'center', lineHeight: 1.6}}>
          Факты проверены по открытым источникам на 02.12.2026 · список источников — в описании
          <br />
          Озвучка: синтез речи (Vosk TTS) · музыка: оригинальная, сгенерирована процедурно
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
