import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, Grid} from '../components/Atmosphere';
import {MapView} from '../components/MapView';
import {Chip, Kicker, KineticTitle, SourceTag} from '../components/Text';
import {CountUp, LineChart} from '../components/Data';
import {DocCard, NewsClip, QuoteCard, Stamp} from '../components/Paper';
import {ArchivePhoto} from '../components/Photo';
import {Derrick, Gavel, Pumpjack} from '../components/Icons';
import {C, F} from '../lib/theme';
import {ease, easeInOut, pop} from '../lib/anim';
import {useCue, useScene} from '../lib/scene';

export const SibneftMap: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const ber = useCue('Березовским', 0, 0.2);
  const sib = useCue('Сибнефть', 0, 0.55);
  const noy = useCue('Ноябрьскнефтегаз', 0, 0.7);
  const omsk = useCue('Омский', 0, 0.8);
  const merge = useCue('одну', 0, 0.95);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2="#3a2006" intensity={0.8} />
      <MapView
        map="russia"
        highlight={['Russia']}
        camera={[
          [0, 600, 640, 1.5],
          [noy - 30, 770, 720, 2.6],
          [dur, 780, 720, 2.75],
        ]}
        pins={[
          {city: 'moscow', label: 'Москва', at: 10, side: 'left'},
          {city: 'noyabrsk', label: 'Ноябрьск', sub: 'добыча', at: noy},
          {city: 'omsk', label: 'Омск', sub: 'НПЗ', at: omsk, side: 'left'},
        ]}
        routes={[{from: 'noyabrsk', to: 'omsk', at: merge - 10, dur: 30, color: C.goldLight}]}
      />
      <div style={{position: 'absolute', left: 90, top: 80}}>
        <Kicker text="Глава 3 · 1995" />
      </div>
      <div style={{position: 'absolute', left: 90, top: 170, opacity: ease(f, ber, 20) * (1 - ease(f, sib - 10, 15))}}>
        <div style={{fontFamily: F.display, fontSize: 60, color: C.cream}}>Борис Березовский</div>
        <div style={{fontFamily: F.body, fontSize: 30, color: C.gold}}>бизнесмен, близкий к окружению Б. Ельцина</div>
      </div>
      <div style={{position: 'absolute', left: 90, top: 170, opacity: ease(f, sib, 20)}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 110, color: C.goldLight, letterSpacing: 6, textShadow: `0 0 40px ${C.gold}88`}}>«СИБНЕФТЬ»</div>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.cream}}>создана указом президента РФ · 1995</div>
      </div>
      <div style={{position: 'absolute', right: 120, bottom: 140, transform: `scale(${pop(f, merge)})`, opacity: ease(f, merge, 10)}}>
        <Chip text="ДОБЫЧА + ПЕРЕРАБОТКА = ОДНА КОМПАНИЯ" size={30} />
      </div>
    </AbsoluteFill>
  );
};

export const LoansForShares: React.FC = () => {
  const f = useCurrentFrame();
  const a51 = useCue('51', 0, 0.15);
  const a100 = useCue('100', 0, 0.3);
  const crit = useCue('Критики', 0, 0.5);
  const cheap = useCue('дешевле', 0, 0.9);
  const pie = ease(f, a51, 40);
  const R = 170;
  const ang = pie * 0.51 * Math.PI * 2;
  const x = 260 + R * Math.sin(ang);
  const y = 260 - R * Math.cos(ang);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a1c5e" tint2="#0b1633" />
      <Grid opacity={0.06} />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="Декабрь 1995 · залоговый аукцион" />
      </div>
      <svg width={520} height={520} style={{position: 'absolute', left: 140, top: 250}}>
        <circle cx={260} cy={260} r={R} fill="none" stroke="#2b3560" strokeWidth={70} />
        <path d={`M260 ${260 - R} A ${R} ${R} 0 ${ang > Math.PI ? 1 : 0} 1 ${x} ${y}`} fill="none" stroke={C.gold} strokeWidth={70} style={{filter: `drop-shadow(0 0 14px ${C.gold})`}} />
        <text x={260} y={285} textAnchor="middle" fontFamily={F.display} fontWeight={700} fontSize={96} fill={C.cream}>
          {Math.round(51 * pie)}%
        </text>
      </svg>
      <div style={{position: 'absolute', left: 140, top: 790, width: 520, textAlign: 'center', fontFamily: F.body, fontSize: 30, color: C.cream, opacity: ease(f, a51, 20)}}>
        контрольный пакет «Сибнефти»
      </div>
      <div style={{position: 'absolute', left: 820, top: 270}}>
        <div style={{fontFamily: F.mono, fontSize: 30, color: C.gold, opacity: ease(f, a100 - 10, 15)}}>ЦЕНА НА АУКЦИОНЕ</div>
        <CountUp to={100.3} decimals={1} at={a100 - 10} dur={40} prefix="≈ $" suffix=" млн" size={130} />
        <div style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 30, opacity: ease(f, a100, 20)}}>
          <Gavel size={90} draw={ease(f, a100, 30)} />
          <span style={{fontFamily: F.body, fontSize: 28, color: 'rgba(239,231,214,0.75)', maxWidth: 650}}>Схема «кредиты в обмен на акции» (1995–1996)</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 820, top: 620, width: 980, padding: '26px 34px', borderLeft: `4px solid ${C.violet}`, background: 'rgba(74,36,119,0.25)', opacity: ease(f, crit, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 22, color: C.violet, letterSpacing: 3}}>ОЦЕНКА КРИТИКОВ — НЕ СУДЕБНЫЙ ФАКТ</div>
        <div style={{fontFamily: F.body, fontSize: 34, color: C.cream, marginTop: 10, lineHeight: 1.35}}>
          Залоговые аукционы — одна из самых спорных страниц приватизации: <span style={{color: C.goldLight}}>активы ушли дешевле реальной стоимости</span>
        </div>
      </div>
      <SourceTag text="Источники: The Moscow Times (архив 1995); материалы дела Berezovsky v Abramovich [2012] EWHC 2463 (Comm)" start={cheap - 60} />
    </AbsoluteFill>
  );
};

export const OilGrowth: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('дорожает', 0, 0.3);
  const rus = useCue('Русал', 0, 0.65);
  const chuk = useCue('Чукотки', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint="#2a1406" tint2={C.navy} />
      {/* derrick silhouettes parallax */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 360, opacity: 0.55}}>
        {new Array(9).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: i * 240 - (f * (0.4 + (i % 3) * 0.2)) % 240, bottom: 0}}>
            {i % 2 ? <Pumpjack size={180 + (i % 3) * 40} color="#6b5330" stroke={4} /> : <Derrick size={220 + (i % 3) * 40} color="#6b5330" stroke={4} />}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 110, top: 70}}>
        <Kicker text="Нефть Brent · среднегодовая цена, $ за баррель" start={a1 - 30} />
      </div>
      <LineChart
        points={[
          ['1998', 12.7],
          ['1999', 17.9],
          ['2000', 28.5],
          ['2001', 24.4],
          ['2002', 25.0],
          ['2003', 28.8],
          ['2004', 38.3],
          ['2005', 54.5],
        ]}
        max={60}
        at={a1 - 20}
        dur={150}
        x={240}
        y={200}
        width={1100}
        height={430}
      />
      <div style={{position: 'absolute', right: 110, top: 220, display: 'flex', flexDirection: 'column', gap: 30, alignItems: 'flex-end'}}>
        <Chip text="2000 · «РУСАЛ»" start={rus} size={36} />
        <Chip text="2000 · ГУБЕРНАТОР ЧУКОТКИ" start={chuk} size={36} color={C.ice} />
      </div>
      <SourceTag text="Источник цен: Energy Institute / BP Statistical Review of World Energy (округлено)" start={a1} style={{bottom: 30}} />
    </AbsoluteFill>
  );
};

export const BerezovskyClaim: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('2007', 0, 0.2);
  const a2 = useCue('совладельцем', 0, 0.45);
  const a3 = useCue('пяти', 0, 0.85);
  const split = easeInOut(f, 0, 40);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a0f1c" tint2={C.navy} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 960 * split, height: 1080, background: 'linear-gradient(90deg, rgba(210,69,58,0.18), transparent)'}} />
      <div style={{position: 'absolute', right: 0, top: 0, width: 960 * split, height: 1080, background: 'linear-gradient(270deg, rgba(42,75,184,0.22), transparent)'}} />
      <div style={{position: 'absolute', left: 959, top: 140, width: 2, height: 800 * split, background: `linear-gradient(180deg, transparent, ${C.gold}, transparent)`}} />
      <div style={{position: 'absolute', left: 120, top: 140, width: 720, opacity: ease(f, 10, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.red, letterSpacing: 4}}>ИСТЕЦ</div>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, color: C.cream, whiteSpace: 'nowrap'}}>БОРИС БЕРЕЗОВСКИЙ</div>
        <div style={{fontFamily: F.body, fontSize: 30, color: 'rgba(239,231,214,0.75)'}}>живёт в Лондоне с начала 2000-х</div>
      </div>
      <div style={{position: 'absolute', right: 120, top: 140, width: 720, textAlign: 'right', opacity: ease(f, 20, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.ice, letterSpacing: 4}}>ОТВЕТЧИК</div>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 72, color: C.cream, whiteSpace: 'nowrap'}}>РОМАН АБРАМОВИЧ</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 470, width: 1680, opacity: ease(f, a2, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.gold, letterSpacing: 3}}>ПОЗИЦИЯ ИСТЦА (НЕ ПОДТВЕРЖДЕНА СУДОМ)</div>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 46, color: C.cream, marginTop: 10, lineHeight: 1.3}}>был совладельцем «Сибнефти» и был вынужден продать долю слишком дёшево</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center'}}>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold, opacity: ease(f, a3 - 10, 15)}}>СУММА ПРЕТЕНЗИЙ</div>
        <CountUp to={5} at={a3 - 10} dur={30} prefix="> $" suffix=" млрд" size={140} />
      </div>
      <div style={{position: 'absolute', left: 120, bottom: 70}}>
        <Chip text="ИСК ПОДАН · 2007 · ЛОНДОН" start={a1} />
      </div>
    </AbsoluteFill>
  );
};

export const CourtVerdict: React.FC = () => {
  const f = useCurrentFrame();
  const a2 = useCue('отклонил', 0, 0.5);
  const a3 = useCue('ненадёжным', 0, 0.7);
  const a4 = useCue('Суд', 1, 0.85);
  return (
    <AbsoluteFill>
      <ArchivePhoto id="royal_courts" from={[0, 0, 1.05]} to={[-40, -10, 1.18]} darken={0.6} />
      <div style={{position: 'absolute', left: 110, top: 90}}>
        <Kicker text="Высокий суд Лондона · 31.08.2012" />
      </div>
      <div style={{position: 'absolute', left: 110, top: 170, width: 900, opacity: ease(f, 5, 20) * (1 - ease(f, a2 - 20, 15))}}>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.gold, letterSpacing: 3}}>ПОЗИЦИЯ АБРАМОВИЧА</div>
        <div style={{fontFamily: F.body, fontSize: 40, color: C.cream, marginTop: 12, lineHeight: 1.35}}>
          Березовский не был владельцем — платежи были за политическое покровительство,
          <span style={{color: C.goldLight}}> «крышу»</span>
        </div>
      </div>
      <DocCard
        header="[2012] EWHC 2463 (Comm) · Berezovsky v Abramovich"
        title="Иск отклонён полностью"
        lines={['Судья: Элизабет Глостер', 'Все требования Березовского отклонены', 'Суд оценивал спор двух бизнесменов, а не приватизацию в целом']}
        source="judiciary.uk — решение и резюме решения, 31.08.2012"
        at={a2 - 15}
        x={1300}
        y={470}
        width={900}
        rotate={1.5}
        accent={C.royal}
        lineStagger={Math.max(10, Math.round((a4 - a2) / 3))}
      />
      <Stamp text="ИСК ОТКЛОНЁН" at={a2} x={1450} y={250} color={C.red} rotate={-8} size={62} />
      <div style={{position: 'absolute', left: 110, top: 760, width: 760, opacity: ease(f, a3 - 5, 20)}}>
        <QuoteCard quote="an inherently unreliable witness" who="судья Глостер о Березовском" x={380} y={60} width={760} size={50} at={a3 - 5} />
      </div>
    </AbsoluteFill>
  );
};

export const GazpromHeadlines: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Газпром', 0, 0.35);
  const a2 = useCue('13', 0, 0.6);
  const a3 = useCue('крупнейших', 0, 0.85);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0c2a5a" tint2={C.purple} />
      <Dust count={25} seed={8} />
      <NewsClip kicker="Деловая хроника" date="28.09.2005" headline="«Газпром» покупает «Сибнефть» за $13 млрд" deck="Государственный газовый монополист получает контроль над нефтяной компанией Абрамовича" source="AP, RFE/RL, Oil & Gas Journal" x={620} y={420} rotate={-3} at={a1 - 10} width={900} />
      <NewsClip kicker="Рынки" date="10.2005" headline="Крупнейшая сделка в истории российского бизнеса" source="Reuters, Gulf News" x={1380} y={700} rotate={2.5} at={a3 - 15} width={820} />
      <div style={{position: 'absolute', right: 110, top: 120, textAlign: 'right'}}>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold, opacity: ease(f, a2 - 10, 10)}}>≈ 73% АКЦИЙ «СИБНЕФТИ»</div>
        <CountUp to={13} at={a2 - 10} dur={35} prefix="$" suffix=" млрд" size={150} />
      </div>
    </AbsoluteFill>
  );
};
