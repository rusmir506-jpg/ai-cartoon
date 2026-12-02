import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Grid} from '../components/Atmosphere';
import {MapView} from '../components/MapView';
import {Chip, Kicker, KineticTitle, SourceTag} from '../components/Text';
import {CountUp} from '../components/Data';
import {DocCard, NewsClip, Stamp} from '../components/Paper';
import {ArchivePhoto} from '../components/Photo';
import {Lock, Snowflake, StarRing} from '../components/Icons';
import {Frost} from './Ch1';
import {C, F} from '../lib/theme';
import {ease, pop} from '../lib/anim';
import {useCue, useScene} from '../lib/scene';

export const Invasion: React.FC = () => {
  const f = useCurrentFrame();
  const {dur} = useScene();
  const a1 = useCue('вторжение', 0, 0.4);
  const a2 = useCue('бизнесменов', 0, 0.7);
  return (
    <AbsoluteFill>
      <Backdrop tint="#4a0d10" tint2="#0b0f1f" intensity={0.8} />
      <MapView
        map="europe"
        camera={[
          [0, 1150, 560, 1.0],
          [dur, 1250, 560, 1.35],
        ]}
        pins={[
          {city: 'kyiv', label: 'Киев', at: a1 - 10},
          {city: 'london', label: 'Лондон', at: a2, side: 'left', color: C.ice},
        ]}
        pulse={[{country: 'Ukraine', at: a1 - 10, color: '#d2453a'}]}
      />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="Глава 6" color={C.red} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 150, color: C.cream, marginTop: 10, opacity: ease(f, 5, 20), letterSpacing: 4}}>24.02.2022</div>
        <div style={{fontFamily: F.body, fontSize: 36, color: C.cream, opacity: ease(f, a1, 20), maxWidth: 760}}>Полномасштабное вторжение России в Украину</div>
      </div>
    </AbsoluteFill>
  );
};

export const SaleStatement: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('объявляет', 0, 0.1);
  const a2 = useCue('поступления', 0, 0.4);
  const a3 = useCue('займов', 0, 0.85);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.chelsea} tint2="#1c0b2e" />
      <Grid opacity={0.05} />
      <div style={{position: 'absolute', left: 110, top: 90}}>
        <Kicker text="2 марта 2022 · заявление Абрамовича" color="#9fc0ff" />
      </div>
      <DocCard
        header="Заявление · chelseafc.com · 02.03.2022 (пересказ)"
        title="Я принял решение продать клуб"
        lines={[
          'Продажа не будет ускорена — процесс пойдёт обычным порядком',
          'Чистые поступления — в фонд помощи всем жертвам войны в Украине',
          'Возврата займов клубу требовать не будет',
        ]}
        source="Официальный сайт ФК «Челси», заявление Романа Абрамовича, 02.03.2022"
        at={a1 - 15}
        x={960}
        y={560}
        width={1400}
        accent={C.chelsea}
        lineStagger={Math.max(12, Math.round((a3 - a2) / 2))}
      />
      <div style={{position: 'absolute', right: 140, top: 140, opacity: ease(f, a2, 15)}}>
        <Chip text="ЗАЯВЛЕНИЕ САМОГО АБРАМОВИЧА" size={26} color="#9fc0ff" start={a2} />
      </div>
    </AbsoluteFill>
  );
};

export const SanctionsMarch: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('санкции', 0, 0.15);
  const a2 = useCue('Путиным', 0, 0.45);
  const a3 = useCue('Евросоюз', 0, 0.7);
  const a4 = useCue('оспаривает', 0, 0.9);
  const frost = ease(f, a1, 90);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b2a4a" tint2="#140a24" />
      <NewsClip kicker="Мировые новости" date="10.03.2022" headline="Великобритания замораживает активы Абрамовича" deck="Владелец «Челси» — среди семи бизнесменов в новом санкционном списке" source="BBC, Reuters, Al Jazeera" x={600} y={330} rotate={-2.5} at={a1 - 20} width={940} />
      <DocCard
        header="Правительство Великобритании · 10.03.2022"
        title="Санкции: Р. А. Абрамович"
        lines={['Заморозка активов', 'Запрет на въезд', 'Обоснование властей: многолетние связи с В. Путиным']}
        source="gov.uk — пресс-релиз от 10.03.2022 (позиция правительства)"
        at={a1 + 15}
        x={1380}
        y={560}
        width={820}
        rotate={1.5}
        accent={C.red}
        lineStagger={Math.max(10, Math.round((a2 - a1) / 3))}
      />
      <div style={{position: 'absolute', left: 260, top: 640, display: 'flex', alignItems: 'center', gap: 30, opacity: ease(f, a3 - 10, 20)}}>
        <StarRing size={230} progress={ease(f, a3 - 10, 30)} />
        <div>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.cream}}>15.03.2022</div>
          <div style={{fontFamily: F.body, fontSize: 30, color: C.goldLight}}>санкции Евросоюза</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 260, top: 900, opacity: ease(f, a4, 15)}}>
        <Chip text="АБРАМОВИЧ ОСПАРИВАЕТ САНКЦИИ В СУДЕ" start={a4} size={28} color={C.ice} />
      </div>
      <Frost progress={frost * 0.7} />
    </AbsoluteFill>
  );
};

export const ClubFrozen: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('лицензии', 0, 0.2);
  const a2 = useCue('билеты', 0, 0.4);
  const a3 = useCue('заморожен', 0, 0.9);
  const items = ['продажа новых билетов', 'подписание игроков', 'продление контрактов'];
  return (
    <AbsoluteFill>
      <ArchivePhoto id="stamford_pitch" from={[0, 0, 1.12]} to={[0, 0, 1.05]} darken={0.55} />
      <AbsoluteFill style={{background: `rgba(143,220,255,${0.15 * ease(f, a3 - 20, 30)})`, mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: 110, top: 110}}>
        <Kicker text="Март–май 2022 · спецлицензия правительства" color={C.ice} start={a1 - 10} />
      </div>
      <div style={{position: 'absolute', left: 90, top: 560, padding: '30px 40px', background: 'rgba(5,7,14,0.75)', border: `1px solid ${C.ice}44`}}>
        {items.map((t, i) => {
          const p = ease(f, a2 + i * 12, 15);
          return (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 26, opacity: p, transform: `translateX(${(1 - p) * -40}px)`}}>
              <div style={{width: 64, height: 64, border: `3px solid ${C.red}`, color: C.red, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display}}>✕</div>
              <div style={{fontFamily: F.display, fontSize: 56, color: C.cream, textTransform: 'uppercase', letterSpacing: 2, textShadow: '0 2px 20px rgba(0,0,0,0.9)'}}>{t}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 140, bottom: 170, textAlign: 'right', opacity: ease(f, a3 - 15, 15)}}>
        <Snowflake size={150} color={C.ice} draw={ease(f, a3 - 15, 30)} />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.ice, letterSpacing: 4}}>КЛУБ ЗАМОРОЖЕН</div>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.cream}}>действующий клубный чемпион мира (февраль 2022)</div>
      </div>
      <Frost progress={ease(f, a3 - 30, 60)} />
    </AbsoluteFill>
  );
};

export const BoehlyDeal: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('консорциум', 0, 0.1);
  const a2 = useCue('30', 0, 0.45);
  const a3 = useCue('2,5', 0, 0.65);
  const a4 = useCue('1,75', 0, 0.85);
  const h1 = ease(f, a3 - 5, 30);
  const h2 = ease(f, a4 - 5, 30);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.chelsea} tint2="#062a3a" />
      <Grid opacity={0.05} />
      <div style={{position: 'absolute', left: 110, top: 100}}>
        <Kicker text="Покупатель" color="#9fc0ff" />
        <div style={{marginTop: 16, width: 900}}>
          <KineticTitle text="Тодд Боли + Clearlake Capital" start={a1 - 10} size={78} align="left" />
        </div>
        <div style={{fontFamily: F.body, fontSize: 30, color: 'rgba(239,231,214,0.75)', opacity: ease(f, a1 + 10, 20)}}>консорциум, BlueCo 22 Ltd</div>
        <div style={{marginTop: 40}}>
          <Chip text="30.05.2022 · СДЕЛКА ЗАКРЫТА" start={a2} size={34} />
        </div>
      </div>
      {/* stacked bars */}
      <div style={{position: 'absolute', right: 260, bottom: 160, width: 380, height: 760}}>
        <div style={{position: 'absolute', bottom: 0, width: '100%', height: 440 * h1, background: `linear-gradient(180deg, ${C.goldLight}, ${C.gold})`, boxShadow: `0 0 30px ${C.gold}66`}} />
        <div style={{position: 'absolute', bottom: 440 * h1 + 8, width: '100%', height: 308 * h2, background: 'linear-gradient(180deg, #5f8dff, #0b3fa8)', boxShadow: '0 0 30px rgba(95,141,255,0.4)'}} />
        <div style={{position: 'absolute', left: -470, bottom: 180, width: 440, textAlign: 'right', opacity: h1}}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 80, color: C.goldLight}}>£2,5 млрд</div>
          <div style={{fontFamily: F.body, fontSize: 26, color: C.cream}}>за акции клуба</div>
        </div>
        <div style={{position: 'absolute', left: -470, bottom: 560, width: 440, textAlign: 'right', opacity: h2}}>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 80, color: '#9fc0ff'}}>£1,75 млрд</div>
          <div style={{fontFamily: F.body, fontSize: 26, color: C.cream}}>обещанные инвестиции</div>
        </div>
      </div>
      <SourceTag text="Источник: ФК «Челси», официальное сообщение о завершении сделки, 30.05.2022" start={a2} />
    </AbsoluteFill>
  );
};

export const FrozenAccount: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Ключевая', 0, 0.05);
  const a2 = useCue('Fordstam', 0, 0.65);
  const a3 = useCue('остаются', 0, 0.85);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b3050" tint2="#0a0614" />
      <div style={{position: 'absolute', left: 360, top: 200, width: 1200, height: 640, border: `2px solid ${C.ice}88`, background: 'rgba(8,20,36,0.85)', boxShadow: `0 0 60px rgba(143,220,255,0.25)`, opacity: ease(f, a1, 20), transform: `scale(${0.95 + 0.05 * ease(f, a1, 30)})`}}>
        <div style={{padding: '30px 46px', borderBottom: `1px solid ${C.ice}44`, display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 26, color: C.ice}}>
          <span>СЧЁТ В БРИТАНСКОМ БАНКЕ</span>
          <span>ВЛАДЕЛЕЦ: FORDSTAM LTD</span>
        </div>
        <div style={{padding: '50px 46px'}}>
          <div style={{fontFamily: F.mono, fontSize: 26, color: 'rgba(239,231,214,0.6)'}}>СРЕДСТВА ОТ ПРОДАЖИ ФК «ЧЕЛСИ»</div>
          <CountUp to={2500000000} at={a1 + 10} dur={60} prefix="£" size={140} color={C.cream} sep="," />
          <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 30, opacity: ease(f, a2, 15)}}>
            <Lock size={80} color={C.ice} draw={ease(f, a2, 25)} />
            <span style={{fontFamily: F.display, fontSize: 54, color: C.ice, letterSpacing: 6}}>СТАТУС: ЗАМОРОЖЕН</span>
          </div>
        </div>
      </div>
      <Stamp text="FROZEN · 2022 →" at={a3} x={1360} y={760} color={C.ice} rotate={-6} size={60} />
      <Frost progress={ease(f, a2, 60)} />
      <div style={{opacity: pop(f, 0) * 0}} />
    </AbsoluteFill>
  );
};
