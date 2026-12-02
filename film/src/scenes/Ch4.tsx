import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, LightSweep} from '../components/Atmosphere';
import {MapView} from '../components/MapView';
import {Chip, Kicker, KineticTitle, SourceTag} from '../components/Text';
import {CountUp} from '../components/Data';
import {Ball, Factory, Yacht} from '../components/Icons';
import {C, F} from '../lib/theme';
import {ease, easeInOut, rand} from '../lib/anim';
import {useCue, useScene} from '../lib/scene';

export const ForbesChart: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('2008', 0, 0.55);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a2a06" tint2={C.purple} />
      <Dust count={40} seed={5} />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="Состояние по оценке Forbes · 2008" />
      </div>
      <div style={{position: 'absolute', left: 110, top: 200}}>
        <KineticTitle text="В числе богатейших людей планеты" start={5} size={72} align="left" />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center'}}>
        <CountUp to={23.5} decimals={1} at={a1 - 5} dur={50} prefix="$" suffix=" млрд" size={240} />
        <div style={{fontFamily: F.mono, fontSize: 30, color: C.cream, opacity: ease(f, a1 + 20, 20)}}>оценка состояния · Forbes · 2008</div>
      </div>
      <LightSweep progress={easeInOut(f, a1 + 10, 60)} />
      <SourceTag text="Источник: Forbes, The World's Billionaires 2008" start={a1} />
    </AbsoluteFill>
  );
};

export const Evraz: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Evraz', 0, 0.4);
  const a2 = useCue('Лондоне', 0, 0.65);
  const a3 = useCue('никеле', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint="#5a1f06" tint2={C.navy} intensity={0.9} />
      {/* molten glow + sparks */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: `radial-gradient(ellipse 50% 100% at 30% 100%, rgba(255,120,30,${0.35 + 0.1 * Math.sin(f / 7)}), transparent 70%)`}} />
      {new Array(40).fill(0).map((_, i) => {
        const t = ((f + i * 13) % 80) / 80;
        const x = 480 + (rand(i) - 0.5) * 500 + t * (rand(i + 5) - 0.5) * 300;
        const y = 1000 - t * (300 + rand(i + 9) * 400);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 4, height: 4, borderRadius: 2, background: '#ffb35c', opacity: 1 - t, boxShadow: '0 0 8px #ff8a2a'}} />;
      })}
      <div style={{position: 'absolute', left: 260, top: 560}}>
        <Factory size={420} color="#ffb35c" draw={ease(f, 0, 50)} />
      </div>
      <div style={{position: 'absolute', left: 900, top: 200, width: 900}}>
        <Kicker text="Международные инвестиции" />
        <div style={{marginTop: 24, fontFamily: F.display, fontWeight: 700, fontSize: 150, color: C.cream, letterSpacing: 10, opacity: ease(f, a1 - 10, 20), textShadow: '0 0 40px rgba(255,140,40,0.5)'}}>EVRAZ</div>
        <div style={{fontFamily: F.body, fontSize: 34, color: C.goldLight, opacity: ease(f, a1, 20)}}>сталелитейный холдинг · крупный пакет</div>
        <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 26}}>
          <Chip text="LSE · акции торговались в Лондоне" start={a2} size={32} />
          <Chip text="+ доля в «Норильском никеле»" start={a3} size={32} />
        </div>
      </div>
      <SourceTag text="Источник: UK Sanctions List — «stakeholder in Evraz PLC and Norilsk Nickel» (10.03.2022)" start={a2} />
    </AbsoluteFill>
  );
};

export const Luxury: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const a1 = useCue('Eclipse', 0, 0.1);
  const a2 = useCue('Лондоне', 0, 0.4);
  const a3 = useCue('интервью', 0, 0.75);
  const yachtLen = ease(f, a1 + 5, 45);
  const mapOn = ease(f, a2 - 10, 20);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2="#06324a" />
      <AbsoluteFill style={{opacity: mapOn * (1 - ease(f, a3, 20)) * 0.9}}>
        <MapView
          map="world"
          camera={[
            [0, 760, 340, 2.3],
            [dur, 760, 350, 2.5],
          ]}
          pins={[
            {city: 'london', label: 'Лондон', at: a2, side: 'left'},
            {city: 'antibes', label: 'Лазурный берег', at: a2 + 15},
            {city: 'stbarts', label: 'Сен-Бартелеми', at: a2 + 30},
          ]}
        />
      </AbsoluteFill>
      {/* yacht vs football pitch */}
      <AbsoluteFill style={{opacity: 1 - mapOn}}>
        <div style={{position: 'absolute', left: 110, top: 110}}>
          <Kicker text="Яхта Eclipse · спущена на воду в 2010" start={a1 - 10} />
        </div>
        <div style={{position: 'absolute', left: 160, top: 380}}>
          <Yacht size={600} color={C.goldLight} draw={ease(f, a1 - 5, 40)} />
        </div>
        <div style={{position: 'absolute', left: 860, top: 420}}>
          <CountUp to={162.5} decimals={1} at={a1} dur={40} suffix=" м" size={150} />
          <div style={{marginTop: 20, width: 860 * yachtLen, height: 16, background: C.gold, boxShadow: `0 0 20px ${C.gold}`}} />
          <div style={{marginTop: 18, width: (860 * 105) / 162.5, height: 16, background: C.green, opacity: ease(f, a1 + 40, 20)}} />
          <div style={{fontFamily: F.mono, fontSize: 26, color: C.green, marginTop: 10, opacity: ease(f, a1 + 40, 20)}}>для сравнения: футбольное поле — 105 м</div>
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 140, textAlign: 'center', opacity: ease(f, a3, 20)}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 64, color: C.cream}}>почти не даёт интервью</div>
        <div style={{fontFamily: F.mono, fontSize: 30, color: C.gold, marginTop: 10}}>за него говорят заголовки</div>
      </div>
    </AbsoluteFill>
  );
};

export const TeaseFootball: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('футбол', 0, 0.85);
  const roll = easeInOut(f, a1 - 50, 50);
  return (
    <AbsoluteFill style={{background: C.black}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 30% 60% at 50% 0%, rgba(140,180,255,${0.25 * ease(f, a1 - 20, 20)}), transparent 80%)`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', opacity: ease(f, 5, 20) * (1 - ease(f, a1 - 20, 15))}}>
        <div style={{fontFamily: F.display, fontSize: 60, color: 'rgba(239,231,214,0.6)', letterSpacing: 6}}>НЕ ЯХТА · НЕ ЗАВОД</div>
      </div>
      <div style={{position: 'absolute', left: -200 + roll * 1060, top: 560, transform: `rotate(${roll * 720}deg)`}}>
        <Ball size={200} color={C.cream} draw={1} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, opacity: ease(f, a1, 12)}}>
        <KineticTitle text="Футбол" start={a1} size={220} color={C.cream} glow="rgba(120,160,255,0.6)" letterSpacing={30} />
      </div>
    </AbsoluteFill>
  );
};

