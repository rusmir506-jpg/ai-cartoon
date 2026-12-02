import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, LightSweep} from '../components/Atmosphere';
import {Kicker, KineticTitle, SourceTag} from '../components/Text';
import {CountUp} from '../components/Data';
import {ArchivePhoto} from '../components/Photo';
import {DocCard, QuoteCard} from '../components/Paper';
import {Trophy} from '../components/Icons';
import {C, F} from '../lib/theme';
import {ease, easeInOut, pop, rand} from '../lib/anim';
import {useCue} from '../lib/scene';

const BLUE = '#0b3fa8';

/** Stadium floodlight beams. */
const Floodlights: React.FC<{intensity?: number}> = ({intensity = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {[-1, 1].map((side) => (
        <div
          key={side}
          style={{
            position: 'absolute',
            top: -200,
            left: side < 0 ? -200 : 1400,
            width: 700,
            height: 1600,
            transform: `rotate(${side * (-28 + Math.sin(f / 50) * 3)}deg)`,
            background: `linear-gradient(180deg, rgba(200,220,255,${0.32 * intensity}), transparent 75%)`,
            filter: 'blur(8px)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Confetti burst (blue/white/gold). */
const Confetti: React.FC<{at: number; count?: number}> = ({at, count = 90}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const t = (f - at) / 30;
  const cols = [BLUE, '#ffffff', C.goldLight, '#5f8dff'];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const vx = (rand(i) - 0.5) * 900;
        const vy = -500 - rand(i + 4) * 700;
        const x = 960 + vx * t;
        const y = 700 + vy * t + 500 * t * t;
        const r = (f - at) * (5 + rand(i + 2) * 12);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 14, height: 8, background: cols[i % 4], transform: `rotate(${r}deg)`, opacity: Math.max(0, 1 - t / 4)}} />;
      })}
    </AbsoluteFill>
  );
};

export const ChelseaDeal: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('покупает', 0, 0.2);
  const a2 = useCue('долгами', 0, 0.45);
  const a3 = useCue('140', 0, 0.85);
  const wash = ease(f, a1 - 10, 30);
  return (
    <AbsoluteFill>
      <Backdrop tint={BLUE} tint2={C.navy} intensity={0.6 + 0.6 * wash} />
      <Dust count={50} seed={11} color="#9fc0ff" />
      <div style={{position: 'absolute', right: 80, top: 80, textAlign: 'right'}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 300, color: 'rgba(239,231,214,0.07)', letterSpacing: 30}}>2003</div>
      </div>
      <div style={{position: 'absolute', left: 110, top: 120}}>
        <Kicker text="Июль 2003 · Лондон" color="#9fc0ff" />
        <div style={{marginTop: 20, width: 1000}}>
          <KineticTitle text="Абрамович покупает «Челси»" start={a1 - 10} size={104} align="left" />
        </div>
      </div>
      <DocCard
        header="Сделка · 2003"
        title="Chelsea Village plc → Абрамович"
        lines={['Продавец: Кен Бейтс и другие акционеры', 'Один чемпионский титул — 1955 год', 'Большие долги клуба']}
        source="BBC Sport, The Guardian (июль 2003)"
        at={a2 - 25}
        x={620}
        y={680}
        width={900}
        rotate={-1.5}
        accent={BLUE}
      />
      <div style={{position: 'absolute', right: 110, top: 520, textAlign: 'right'}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: '#9fc0ff', opacity: ease(f, a3 - 10, 10)}}>ОЦЕНКА СДЕЛКИ С ДОЛГАМИ</div>
        <CountUp to={140} at={a3 - 10} dur={35} prefix="≈ £" suffix=" млн" size={140} color={C.cream} />
        <div style={{fontFamily: F.body, fontSize: 24, color: 'rgba(239,231,214,0.6)', opacity: ease(f, a3, 10)}}>по данным британской прессы</div>
      </div>
    </AbsoluteFill>
  );
};

export const StamfordBridge: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Олд', 0, 0.35);
  const a2 = useCue('Стэмфорд', 0, 0.85);
  const showStadium = ease(f, a2 - 30, 25);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - showStadium}}>
        <Backdrop tint="#5a0f1a" tint2={C.navy} />
        <div style={{position: 'absolute', left: 110, top: 160}}>
          <Kicker text="Весна 2003 · по распространённой версии" />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: ease(f, a1 - 10, 20)}}>
          <div style={{fontFamily: F.mono, fontSize: 34, color: C.gold, letterSpacing: 6}}>ЛИГА ЧЕМПИОНОВ · 1/4 ФИНАЛА · «ОЛД ТРАФФОРД»</div>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 120, color: C.cream, marginTop: 20, letterSpacing: 4}}>«МАНЧЕСТЕР ЮНАЙТЕД» — «РЕАЛ»</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: showStadium}}>
        <ArchivePhoto id="stamford_bridge" from={[0, 0, 1.08]} to={[-30, -10, 1.2]} darken={0.3} />
        <Floodlights intensity={0.9} />
        <div style={{position: 'absolute', left: 110, bottom: 150}}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 130, color: C.cream, letterSpacing: 8, textShadow: '0 0 40px rgba(0,0,0,0.8)'}}>STAMFORD BRIDGE</div>
          <div style={{fontFamily: F.mono, fontSize: 30, color: '#9fc0ff'}}>Лондон · домашний стадион «Челси» с 1905 года</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TransferSpree: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('ста', 0, 0.2);
  const a2 = useCue('Чех', 0, 0.5);
  const a3 = useCue('займами', 0, 0.7);
  const a4 = useCue('полутора', 0, 0.9);
  const names = ['ПЕТР ЧЕХ', 'ДИДЬЕ ДРОГБА', 'МАЙКЛ ЭССЬЕН'];
  return (
    <AbsoluteFill>
      <Backdrop tint={BLUE} tint2={C.purple} />
      <Floodlights intensity={0.5} />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="Лето 2003 · трансферы" color="#9fc0ff" />
        <CountUp to={100} at={a1 - 20} dur={35} prefix="> £" suffix=" млн" size={170} color={C.cream} />
      </div>
      <div style={{position: 'absolute', left: 110, top: 470, display: 'flex', gap: 40}}>
        {names.map((n, i) => {
          const s = pop(f, a2 + i * 9);
          return (
            <div key={n} style={{width: 380, padding: '30px 26px', background: 'linear-gradient(160deg, rgba(11,63,168,0.55), rgba(5,7,14,0.8))', border: '1.5px solid rgba(159,192,255,0.5)', transform: `translateY(${(1 - s) * 80}px) rotate(${(i - 1) * 1.5}deg)`, opacity: Math.min(1, s * 1.5)}}>
              <div style={{fontFamily: F.mono, fontSize: 22, color: '#9fc0ff'}}>{['2004', '2004', '2005'][i]}</div>
              <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 52, color: C.cream, marginTop: 6}}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 110, top: 760, width: 1700, opacity: ease(f, a3 - 10, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.gold}}>ЗАЙМЫ ВЛАДЕЛЬЦА КЛУБУ · 2003–2022</div>
        <div style={{marginTop: 16, height: 46, width: 1700, background: 'rgba(239,231,214,0.08)', position: 'relative'}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 1700 * ease(f, a3, Math.max(30, a4 - a3 + 20)), background: `linear-gradient(90deg, ${BLUE}, ${C.gold})`, boxShadow: `0 0 24px ${C.gold}66`}} />
          <div style={{position: 'absolute', right: 20, top: 2, fontFamily: F.display, fontSize: 36, color: C.cream, opacity: ease(f, a4, 15)}}>≈ £1,5 млрд</div>
        </div>
      </div>
      <SourceTag text="Источники: BBC Sport; отчётность Fordstam Ltd (Companies House)" start={a3} />
    </AbsoluteFill>
  );
};

export const Mourinho: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Моуринью', 0, 0.15);
  const a2 = useCue('особенным', 0, 0.55);
  const a3 = useCue('чемпионом', 0, 0.75);
  const a4 = useCue('пятьдесят', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint={BLUE} tint2="#06122e" />
      <Floodlights />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="2004 · новый тренер" color="#9fc0ff" />
        <div style={{marginTop: 18, width: 1100}}>
          <KineticTitle text="Жозе Моуринью" start={a1 - 10} size={130} align="left" />
        </div>
        <div style={{fontFamily: F.body, fontSize: 32, color: '#9fc0ff', opacity: ease(f, a1 + 10, 20)}}>победитель Лиги чемпионов 2004 с «Порту»</div>
      </div>
      <QuoteCard quote="I think I’m a special one" who="Жозе Моуринью, пресс-конференция, июнь 2004" at={a2 - 10} x={760} y={600} width={1300} size={64} accent="#9fc0ff" />
      <div style={{position: 'absolute', right: 120, bottom: 120, textAlign: 'center', opacity: ease(f, a3 - 5, 15), transform: `scale(${pop(f, a3 - 5)})`}}>
        <Trophy size={220} color={C.goldLight} draw={ease(f, a3, 35)} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 54, color: C.cream}}>ЧЕМПИОН 2004/05</div>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold, opacity: ease(f, a4, 15)}}>впервые с 1955 года</div>
      </div>
    </AbsoluteFill>
  );
};

export const TrophyCabinet: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Премьер', 0, 0.35);
  const a2 = useCue('Кубков', 0, 0.55);
  const a3 = useCue('узнаваемых', 0, 0.85);
  const rows: {title: string; years: string[]; at: number; color: string}[] = [
    {title: 'Премьер-лига', years: ['2005', '2006', '2010', '2015', '2017'], at: a1, color: C.goldLight},
    {title: 'Кубок Англии', years: ['2007', '2009', '2010', '2012', '2018'], at: a2, color: '#cfd8ff'},
  ];
  return (
    <AbsoluteFill>
      <Backdrop tint={BLUE} tint2={C.purple} />
      <Dust count={60} seed={21} color={C.goldLight} />
      <div style={{position: 'absolute', left: 110, top: 80}}>
        <Kicker text="2003–2022 · трофеи эпохи Абрамовича" />
      </div>
      <div style={{position: 'absolute', left: 110, top: 140, fontFamily: F.mono, fontSize: 26, color: '#9fc0ff', opacity: ease(f, 5, 20)}}>Тренировочный центр в Кобэме · академия</div>
      {rows.map((r, ri) => (
        <div key={r.title} style={{position: 'absolute', left: 110, top: 240 + ri * 330, width: 1700}}>
          <div style={{fontFamily: F.display, fontSize: 46, color: r.color, letterSpacing: 4, opacity: ease(f, r.at - 10, 15), textTransform: 'uppercase'}}>{r.title} × 5</div>
          <div style={{display: 'flex', gap: 60, marginTop: 14}}>
            {r.years.map((y, i) => {
              const s = pop(f, r.at + i * 6);
              return (
                <div key={y} style={{textAlign: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 1.5)}}>
                  <Trophy size={170} color={r.color} draw={ease(f, r.at + i * 6, 30)} />
                  <div style={{fontFamily: F.mono, fontSize: 30, color: C.cream}}>{y}</div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <div style={{position: 'absolute', right: 110, bottom: 90, textAlign: 'right', opacity: ease(f, a3 - 10, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.gold}}>А ТАКЖЕ</div>
        <div style={{fontFamily: F.body, fontSize: 30, color: C.cream, lineHeight: 1.5}}>
          Лига чемпионов — 2012, 2021
          <br />
          Лига Европы — 2013, 2019 · Клубный ЧМ — 2022
        </div>
      </div>
      <SourceTag text="Источник: официальный сайт ФК «Челси» — история и трофеи" start={a1} style={{bottom: 30}} />
    </AbsoluteFill>
  );
};

const Scoreboard: React.FC<{home: string; away: string; score: string; note?: string; at: number}> = ({home, away, score, note, at}) => {
  const f = useCurrentFrame();
  const s = pop(f, at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 50, transform: `scale(${0.7 + 0.3 * s})`, opacity: Math.min(1, s * 1.4)}}>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 66, color: C.cream, width: 560, textAlign: 'right'}}>{home}</div>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 120, color: C.goldLight, padding: '0 40px', border: `3px solid ${C.gold}`, background: 'rgba(5,7,14,0.7)', textShadow: `0 0 30px ${C.gold}`}}>{score}</div>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 66, color: C.cream, width: 560}}>{away}</div>
      {note && <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center', fontFamily: F.mono, fontSize: 32, color: C.gold}}>{note}</div>}
    </div>
  );
};

export const Munich2012: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Мюнхен', 0, 0.35);
  const a2 = useCue('пенальти', 0, 0.75);
  const a3 = useCue('Дрогбы', 0, 0.92);
  return (
    <AbsoluteFill>
      <Backdrop tint="#7a0f1a" tint2={BLUE} />
      <Floodlights />
      <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
        <Kicker text="Финал Лиги чемпионов" color={C.goldLight} style={{justifyContent: 'center'}} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 90, color: C.cream, marginTop: 10, opacity: ease(f, a1 - 10, 20)}}>МЮНХЕН · 19 МАЯ 2012</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center'}}>
        <Scoreboard home="«БАВАРИЯ»" away="«ЧЕЛСИ»" score="1:1" note={f > a2 ? 'серия пенальти — 3:4' : 'после дополнительного времени'} at={a1 + 10} />
      </div>
      {/* penalty dots */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', gap: 28, opacity: ease(f, a2, 15)}}>
        {['✗', '✓', '✓', '✓', '✓'].map((c, i) => (
          <div key={i} style={{width: 64, height: 64, borderRadius: '50%', border: `3px solid ${c === '✓' ? C.green : C.red}`, color: c === '✓' ? C.green : C.red, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, a2 + i * 7)})`}}>{c}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: F.mono, fontSize: 28, color: C.cream, opacity: ease(f, a2 + 30, 15)}}>удары «Челси»: Мата · Давид Луис · Лэмпард · Коул · Дрогба</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 880, textAlign: 'center', opacity: ease(f, a3, 10)}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 80, color: C.goldLight, textShadow: `0 0 40px ${C.gold}`}}>ДРОГБА — РЕШАЮЩИЙ УДАР</div>
      </div>
      <Confetti at={a3 + 5} />
      <LightSweep progress={easeInOut(f, a3, 50)} />
    </AbsoluteFill>
  );
};

export const Porto2021: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Порту', 0, 0.35);
  const a2 = useCue('Казалось', 0, 0.75);
  const dim = ease(f, a2, 40);
  return (
    <AbsoluteFill>
      <Backdrop tint={BLUE} tint2={C.purple} intensity={1 - dim * 0.7} />
      <Floodlights intensity={1 - dim} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 140, textAlign: 'center', opacity: 1 - dim}}>
        <Kicker text="Финал Лиги чемпионов" color={C.goldLight} style={{justifyContent: 'center'}} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 90, color: C.cream, marginTop: 10}}>ПОРТУ · 29 МАЯ 2021</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 430, display: 'flex', justifyContent: 'center', opacity: 1 - dim}}>
        <Scoreboard home="«МАН. СИТИ»" away="«ЧЕЛСИ»" score="0:1" note="второй титул Лиги чемпионов" at={a1} />
      </div>
      <div style={{opacity: 1 - dim}}>
        <Confetti at={a1 + 15} count={70} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 460, textAlign: 'center', opacity: dim}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 80, color: C.cream}}>Казалось, эта империя</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 80, color: C.goldLight}}>построена надолго…</div>
      </div>
    </AbsoluteFill>
  );
};

