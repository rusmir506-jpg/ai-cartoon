import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, Grid} from '../components/Atmosphere';
import {MapView} from '../components/MapView';
import {Chip, Kicker, KineticTitle} from '../components/Text';
import {Barrel, Book, Duck, Gear, Star, Wrench} from '../components/Icons';
import {C, F} from '../lib/theme';
import {ease, pop} from '../lib/anim';
import {useCue, useScene} from '../lib/scene';

export const MapChildhood: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const sar = useCue('Саратове', 0, 0.25);
  const ukh = useCue('Ухте', 0, 0.75);
  const mos = useCue('Москве', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.blue} tint2={C.purple} intensity={0.7} />
      <MapView
        map="russia"
        highlight={['Russia']}
        drawStart={0}
        camera={[
          [0, 960, 560, 1],
          [Math.max(40, sar - 20), 500, 630, 2.2],
          [dur, 500, 620, 2.4],
        ]}
        pins={[
          {city: 'saratov', label: 'Саратов', sub: '1966 · рождение', at: sar, side: 'left'},
          {city: 'ukhta', label: 'Ухта', sub: 'детство', at: ukh},
          {city: 'moscow', label: 'Москва', at: mos, side: 'left'},
        ]}
        routes={[
          {from: 'saratov', to: 'ukhta', at: ukh - 15, dur: 30},
          {from: 'ukhta', to: 'moscow', at: mos - 5, dur: 25},
        ]}
      />
      <div style={{position: 'absolute', left: 90, top: 80}}>
        <Kicker text="Глава 2 · Ранние годы" />
      </div>
      <div style={{position: 'absolute', right: 90, top: 80, opacity: ease(f, sar, 20)}}>
        <Chip text="24.10.1966" start={sar} />
      </div>
    </AbsoluteFill>
  );
};

/** Retro "file card": institute → army → mechanic. */
export const SovietYouth: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Индустриальный', 0, 0.05);
  const a2 = useCue('армия', 0, 0.3);
  const a3 = useCue('механиком', 0, 0.45);
  const a4 = useCue('Обычная', 0, 0.6);
  const steps = [
    {at: a1, icon: Book, label: 'Индустриальный институт', sub: 'Ухта'},
    {at: a2, icon: Star, label: 'Служба в армии', sub: 'Советская армия'},
    {at: a3, icon: Wrench, label: 'Механик', sub: 'первая работа'},
  ];
  return (
    <AbsoluteFill style={{background: '#0d0b10'}}>
      <Backdrop tint="#5a3a1a" tint2="#1d1430" intensity={0.6} />
      {/* film-strip perforations */}
      {[60, 1000].map((y) => (
        <div key={y} style={{position: 'absolute', top: y, left: 0, right: 0, height: 22, display: 'flex', gap: 26, transform: `translateX(${-(f * 2) % 56}px)`}}>
          {new Array(40).fill(0).map((_, i) => (
            <div key={i} style={{width: 30, height: 22, borderRadius: 4, background: 'rgba(239,231,214,0.12)', flexShrink: 0}} />
          ))}
        </div>
      ))}
      <div style={{position: 'absolute', top: 210, width: '100%', display: 'flex', justifyContent: 'center', gap: 120}}>
        {steps.map((s, i) => {
          const p = pop(f, s.at);
          const Icon = s.icon;
          return (
            <div key={i} style={{width: 420, textAlign: 'center', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 50}px)`}}>
              <div style={{margin: '0 auto', width: 260, height: 260, borderRadius: '50%', border: `2px solid ${C.gold}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(217,168,78,0.06)'}}>
                <Icon size={150} draw={ease(f, s.at, 35)} color={C.goldLight} />
              </div>
              <div style={{fontFamily: F.display, fontSize: 44, color: C.cream, marginTop: 30, textTransform: 'uppercase', letterSpacing: 2}}>{s.label}</div>
              <div style={{fontFamily: F.mono, fontSize: 26, color: C.gold, marginTop: 8}}>{s.sub}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', bottom: 170, width: '100%', padding: '0 200px', opacity: ease(f, a4, 20)}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 52, color: C.cream, textAlign: 'center'}}>ничто не предвещает миллиардов</div>
      </div>
    </AbsoluteFill>
  );
};

export const Perestroika: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('кооперативы', 0, 0.3);
  const a2 = useCue('окно', 0, 0.8);
  const rays = 18;
  return (
    <AbsoluteFill style={{background: '#160a0a'}}>
      {/* constructivist rays */}
      <AbsoluteFill style={{opacity: 0.5 * ease(f, 0, 30)}}>
        <svg viewBox="0 0 1920 1080" style={{width: '100%', height: '100%'}}>
          {new Array(rays).fill(0).map((_, i) => {
            const a = (i / rays) * Math.PI * 2 + f / 400;
            return <path key={i} d={`M1400 540 L${1400 + Math.cos(a) * 2200} ${540 + Math.sin(a) * 2200} L${1400 + Math.cos(a + 0.09) * 2200} ${540 + Math.sin(a + 0.09) * 2200} Z`} fill={i % 2 ? '#8e1f1a' : '#3a0d0b'} />;
          })}
        </svg>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 120, top: 150}}>
        <Kicker text="1986–1991 · Перестройка" color={C.goldLight} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 260, width: 1100}}>
        <KineticTitle text="Закон о кооперации" start={a1 - 25} size={120} align="left" color={C.goldLight} />
        <div style={{fontFamily: F.mono, fontSize: 34, color: C.cream, marginTop: 10, opacity: ease(f, a1, 20)}}>СССР · 1988 год</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 640, width: 1200, fontFamily: F.body, fontSize: 40, color: C.cream, lineHeight: 1.35, opacity: ease(f, a1 + 15, 25)}}>
        Кооперативы — первые легальные
        <br />
        частные предприятия в СССР
      </div>
      <div style={{position: 'absolute', right: 230, top: 330, transform: `rotate(-8deg) scale(${pop(f, a2)})`, opacity: ease(f, a2, 10)}}>
        <div style={{border: `8px solid ${C.goldLight}`, padding: '18px 40px', fontFamily: F.display, fontWeight: 700, fontSize: 96, color: C.goldLight, letterSpacing: 6}}>КООПЕРАТИВ</div>
      </div>
    </AbsoluteFill>
  );
};

export const Toys: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('кооператив', 0, 0.25);
  const a2 = useCue('дефицит', 0, 0.8);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3b2a5e" tint2="#0d2347" />
      {/* conveyor */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, height: 26, background: 'repeating-linear-gradient(90deg, #2c3557 0 40px, #1b2240 40px 80px)', backgroundPosition: `${-f * 4}px 0`, boxShadow: '0 8px 30px rgba(0,0,0,0.6)'}} />
      {new Array(9).fill(0).map((_, i) => {
        const x = ((i * 260 + f * 4) % 2340) - 220;
        const s = pop(f, a1 + i * 6);
        const cols = [C.goldLight, '#ff8a5c', '#6fd3ff', '#b78cff'];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 520, transform: `scale(${s}) rotate(${Math.sin((f + i * 20) / 10) * 4}deg)`}}>
            {i % 3 === 2 ? (
              <div style={{width: 130, height: 130, marginTop: 40, border: `5px solid ${cols[i % 4]}`, borderRadius: 14, boxShadow: `0 0 18px ${cols[i % 4]}88`}} />
            ) : (
              <Duck size={170} color={cols[i % 4]} />
            )}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 110, top: 120}}>
        <Kicker text="Конец 1980-х" />
        <div style={{marginTop: 20}}>
          <KineticTitle text="Пластиковые игрушки" start={a1 - 10} size={100} align="left" />
        </div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 820, fontFamily: F.body, fontSize: 38, color: C.cream, opacity: ease(f, a2, 20)}}>
        Главный урок: <span style={{color: C.goldLight, fontWeight: 600}}>найти дефицит быстрее других</span>
      </div>
    </AbsoluteFill>
  );
};

export const TradeNineties: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const a0 = useCue('распадается', 0, 0.1);
  const a1 = useCue('посреднической', 0, 0.35);
  const a2 = useCue('нефтью', 0, 0.55);
  const a3 = useCue('связи', 0, 0.9);
  const ticker = ['ЦЕНЫ ОТПУЩЕНЫ', 'БИРЖИ', 'ПОСРЕДНИКИ', 'НЕФТЕПРОДУКТЫ', 'БАРТЕР', 'ВАУЧЕРЫ', 'КОМИССИЯ', 'ЭКСПОРТ'];
  return (
    <AbsoluteFill>
      <Backdrop tint="#4a2477" tint2="#2a1406" intensity={0.8} />
      <Grid opacity={0.06} color={C.gold} />
      <div style={{position: 'absolute', top: 60, left: 0, right: 0, overflow: 'hidden', whiteSpace: 'nowrap', fontFamily: F.mono, fontSize: 30, color: 'rgba(246,213,139,0.5)', letterSpacing: 4}}>
        <div style={{transform: `translateX(${-f * 3}px)`}}>{(ticker.join('  •  ') + '  •  ').repeat(4)}</div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 150}}>
        <Kicker text="1991 · распад СССР" start={a0 - 10} />
      </div>
      <div style={{position: 'absolute', left: 110, top: 240, width: 900}}>
        <KineticTitle text="Правила пишутся на ходу" start={a0} size={92} align="left" />
      </div>
      {/* goods → oil morph */}
      <div style={{position: 'absolute', left: 1050, top: 260, width: 760, height: 520}}>
        {['ТОВАРЫ', 'НЕФТЬ'].map((t, i) => {
          const at = i === 0 ? a1 : a2;
          const p = ease(f, at, 20);
          return (
            <div key={t} style={{position: 'absolute', left: i * 380, top: 0, width: 340, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 30}px)`}}>
              {i === 0 ? <Gear size={220} draw={ease(f, at, 30)} color={C.cream} /> : <Barrel size={220} draw={ease(f, at, 30)} color={C.goldLight} />}
              <div style={{fontFamily: F.display, fontSize: 46, color: i ? C.goldLight : C.cream, letterSpacing: 4, marginTop: 16}}>{t}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 330, top: 90, fontSize: 70, color: C.gold, opacity: ease(f, a2, 15)}}>→</div>
      </div>
      {/* tank wagons */}
      <div style={{position: 'absolute', top: 860, left: 0, right: 0, height: 120, opacity: ease(f, a2, 25)}}>
        <div style={{position: 'absolute', top: 100, left: 0, right: 0, height: 4, background: '#3a3f5a'}} />
        {new Array(10).fill(0).map((_, i) => {
          const x = i * 230 - ((f - a2) * 5) % 230 + 2000 - Math.min(2000, Math.max(0, (f - a2) * 14));
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 20, width: 210, height: 70, borderRadius: 35, background: 'linear-gradient(180deg, #2b2f45, #11131f)', border: `2px solid ${C.gold}66`}}>
              <div style={{position: 'absolute', left: 30, top: 66, width: 22, height: 22, borderRadius: '50%', background: '#555'}} />
              <div style={{position: 'absolute', right: 30, top: 66, width: 22, height: 22, borderRadius: '50%', background: '#555'}} />
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 110, top: 600, width: 860, fontFamily: F.body, fontSize: 36, color: C.cream, lineHeight: 1.4, opacity: ease(f, a3 - 20, 20)}}>
        Выигрывает тот, у кого есть <span style={{color: C.goldLight}}>доступ к ресурсам</span> и <span style={{color: C.goldLight}}>нужные связи</span>
      </div>
    </AbsoluteFill>
  );
};
