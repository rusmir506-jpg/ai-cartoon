import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Backdrop, Dust, Grid} from '../components/Atmosphere';
import {Chip, Kicker, SourceTag} from '../components/Text';
import {CountUp} from '../components/Data';
import {DocCard, NewsClip, QuoteCard, Stamp} from '../components/Paper';
import {Bank, DocIcon, Gavel, Lock, Scales, StarRing} from '../components/Icons';
import {Frost} from './Ch1';
import {C, F} from '../lib/theme';
import {ease, pop} from '../lib/anim';
import {useCue} from '../lib/scene';

const Node: React.FC<{x: number; y: number; at: number; title: string; sub: string; color?: string; icon?: React.ReactNode; w?: number}> = ({x, y, at, title, sub, color = C.gold, icon, w = 420}) => {
  const f = useCurrentFrame();
  const s = pop(f, at);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', opacity: Math.min(1, s * 1.5), transform: `scale(${0.7 + 0.3 * s})`}}>
      {icon}
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 40, color: C.cream, marginTop: 8, textTransform: 'uppercase'}}>{title}</div>
      <div style={{fontFamily: F.body, fontSize: 24, color, marginTop: 4, lineHeight: 1.3}}>{sub}</div>
    </div>
  );
};

const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; at: number; color?: string; dashed?: boolean}> = ({x1, y1, x2, y2, at, color = C.gold, dashed}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 25);
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible'}}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={4} strokeDasharray={dashed ? '14 12' : undefined} style={{filter: `drop-shadow(0 0 8px ${color})`}} />
    </svg>
  );
};

export const WhyFrozen: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Формально', 0, 0.25);
  const a2 = useCue('санкциями', 0, 0.45);
  const a3 = useCue('лицензия', 0, 0.65);
  const a4 = useCue('кому', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b2a4a" tint2={C.purple} />
      <Grid opacity={0.06} />
      <div style={{position: 'absolute', left: 110, top: 90}}>
        <Kicker text="Глава 7 · почему деньги не двигаются" />
      </div>
      <Node x={330} y={340} at={a1} title="Fordstam Ltd" sub="компания Абрамовича — владелец средств" icon={<Bank size={150} draw={ease(f, a1, 30)} />} />
      <Node x={330} y={720} at={a2} title="Под санкциями" sub="активы владельца заморожены" color={C.ice} icon={<Lock size={110} color={C.ice} draw={ease(f, a2, 30)} />} />
      <Arrow x1={560} y1={430} x2={820} y2={430} at={a3 - 10} />
      <Node x={1030} y={340} at={a3} title="Лицензия OFSI" sub="Управление по санкциям Минфина Великобритании" color="#9fc0ff" icon={<DocIcon size={150} color="#9fc0ff" draw={ease(f, a3, 30)} />} />
      <Arrow x1={1250} y1={430} x2={1480} y2={430} at={a4 - 10} dashed />
      <Node x={1640} y={340} at={a4} title="Кому?" sub="получатель и цели — предмет спора" color={C.red} icon={<div style={{fontFamily: F.display, fontWeight: 700, fontSize: 130, color: C.red, height: 150, lineHeight: '150px'}}>?</div>} />
      <SourceTag text="OFSI — Office of Financial Sanctions Implementation, HM Treasury" start={a3} />
    </AbsoluteFill>
  );
};

export const TwoPositions: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('обещал', 0, 0.1);
  const a2 = useCue('настаивает', 0, 0.35);
  const a3 = useCue('Фонд', 0, 0.6);
  const a4 = useCue('получил', 0, 0.92);
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2="#0b2a4a" />
      <div style={{position: 'absolute', left: 959, top: 100, width: 2, height: 520, background: `linear-gradient(180deg, transparent, ${C.gold}, transparent)`}} />
      <div style={{position: 'absolute', left: 110, top: 130, width: 760, opacity: ease(f, a1, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 24, color: '#9fc0ff', letterSpacing: 3}}>ПОЗИЦИЯ АБРАМОВИЧА</div>
        <div style={{fontFamily: F.serif, fontSize: 60, color: C.cream, marginTop: 16, lineHeight: 1.15}}>помощь <span style={{color: '#9fc0ff'}}>всем жертвам</span> войны в Украине</div>
        <div style={{fontFamily: F.mono, fontSize: 20, color: 'rgba(239,231,214,0.6)', marginTop: 14}}>заявление от 02.03.2022</div>
      </div>
      <div style={{position: 'absolute', right: 110, top: 130, width: 760, textAlign: 'right', opacity: ease(f, a2, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 24, color: C.goldLight, letterSpacing: 3}}>ПОЗИЦИЯ ПРАВИТЕЛЬСТВА UK</div>
        <div style={{fontFamily: F.serif, fontSize: 60, color: C.cream, marginTop: 16, lineHeight: 1.15}}>гуманитарные нужды <span style={{color: C.goldLight}}>только в Украине</span></div>
        <div style={{fontFamily: F.mono, fontSize: 20, color: 'rgba(239,231,214,0.6)', marginTop: 14}}>заявления HM Treasury / FCDO, 2024–2025</div>
      </div>
      <div style={{position: 'absolute', left: 460, top: 680, width: 1000, padding: '30px 40px', border: `2px solid ${C.gold}66`, background: 'rgba(5,7,14,0.7)', opacity: ease(f, a3 - 5, 20), display: 'flex', alignItems: 'center', gap: 40}}>
        <Scales size={130} draw={ease(f, a3, 30)} />
        <div>
          <div style={{fontFamily: F.display, fontSize: 44, color: C.cream}}>ФОНД · рук. Майк Пенроуз</div>
          <div style={{fontFamily: F.body, fontSize: 26, color: C.gold}}>бывший глава британского отделения ЮНИСЕФ</div>
          <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 54, color: C.red, marginTop: 10, opacity: ease(f, a4 - 15, 15)}}>ПОЛУЧЕНО: £0</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GovJune2025: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Ривз', 0, 0.3);
  const a2 = useCue('суд', 0, 0.9);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b2a4a" tint2="#2a0f1c" />
      <div style={{position: 'absolute', left: 110, top: 100}}>
        <Kicker text="Июнь 2025 · совместное заявление" />
      </div>
      <QuoteCard quote="Правительство готово добиваться передачи средств в суде" who="министр финансов Рейчел Ривз и глава МИД Дэвид Лэмми (пересказ)" at={a1 - 15} x={900} y={500} width={1400} size={66} />
      <div style={{position: 'absolute', right: 160, bottom: 140, opacity: ease(f, a2 - 10, 15)}}>
        <Gavel size={200} draw={ease(f, a2 - 10, 30)} />
      </div>
      <SourceTag text="Источник: gov.uk, заявление от 03.06.2025; ESPN, Reuters" start={a1} />
    </AbsoluteFill>
  );
};

export const LicenceDec2025: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('лицензию', 0, 0.25);
  const a2 = useCue('Стармер', 0, 0.7);
  const a3 = useCue('90', 0, 0.92);
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b2a4a" tint2={C.purple} />
      <DocCard
        header="Правительство Великобритании · 17.12.2025"
        title="Лицензия OFSI на перевод средств"
        lines={['Сумма: более £2,5 млрд от продажи «Челси»', 'Получатель: новый благотворительный фонд', 'Цель: гуманитарные нужды в Украине']}
        source="gov.uk — «Government gives Abramovich final chance…», 17.12.2025"
        at={a1 - 20}
        x={700}
        y={500}
        width={1050}
        rotate={-1}
        accent={C.gold}
      />
      <div style={{position: 'absolute', left: 260, top: 860, opacity: ease(f, a2, 15)}}>
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 48, color: C.cream}}>«последний шанс» — премьер-министр Кир Стармер</div>
      </div>
      <div style={{position: 'absolute', right: 150, top: 300, textAlign: 'center', opacity: ease(f, a3 - 10, 15)}}>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold}}>СРОК</div>
        <CountUp to={90} at={a3 - 10} dur={25} size={260} />
        <div style={{fontFamily: F.display, fontSize: 60, color: C.cream, marginTop: -20}}>ДНЕЙ</div>
      </div>
    </AbsoluteFill>
  );
};

export const DeadlineMarch2026: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('истекает', 0, 0.12);
  const a2 = useCue('Перевода', 0, 0.2);
  const a3 = useCue('Правительство', 0, 0.35);
  const a4 = useCue('юристы', 0, 0.65);
  const days = Math.max(0, Math.round(90 - 90 * ease(f, 0, Math.max(20, a1))));
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a0f1c" tint2="#0b1633" />
      <div style={{position: 'absolute', left: 110, top: 100, textAlign: 'left'}}>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold}}>ДО КОНЦА СРОКА</div>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 200, color: days === 0 ? C.red : C.cream, textShadow: days === 0 ? `0 0 40px ${C.red}` : undefined}}>{days} дн.</div>
        <div style={{fontFamily: F.mono, fontSize: 30, color: C.cream}}>март 2026</div>
      </div>
      <Stamp text="ПЕРЕВОДА НЕТ" at={a2} x={1350} y={230} color={C.red} rotate={-6} size={76} />
      <div style={{position: 'absolute', left: 110, top: 560, width: 820, padding: '28px 34px', borderLeft: `5px solid ${C.gold}`, background: 'rgba(5,7,14,0.6)', opacity: ease(f, a3, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 22, color: C.gold, letterSpacing: 2}}>ПРАВИТЕЛЬСТВО UK</div>
        <div style={{fontFamily: F.body, fontSize: 32, color: C.cream, marginTop: 10, lineHeight: 1.35}}>Абрамович снова не выполнил обещание; идёт подготовка к судебному разбирательству</div>
      </div>
      <div style={{position: 'absolute', right: 110, top: 560, width: 820, padding: '28px 34px', borderLeft: `5px solid #9fc0ff`, background: 'rgba(5,7,14,0.6)', opacity: ease(f, a4, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 22, color: '#9fc0ff', letterSpacing: 2}}>ЮРИСТЫ АБРАМОВИЧА</div>
        <div style={{fontFamily: F.body, fontSize: 32, color: C.cream, marginTop: 10, lineHeight: 1.35}}>Средства принадлежат Fordstam Ltd; попытка конфискации будет оспорена в суде</div>
      </div>
      <SourceTag text="Источники: Civil Society, GB News, InsiderSport (март 2026); Yahoo/Telegraph — письмо юристов" start={a3} />
    </AbsoluteFill>
  );
};

export const CourtsWeb: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Джерси', 0, 0.2);
  const a2 = useCue('Европейский', 0, 0.55);
  const a3 = useCue('Общий', 0, 0.8);
  const cx = 960;
  const cy = 560;
  const nodes = [
    {x: 380, y: 260, at: a1, title: 'Джерси', sub: 'расследование, связанное с активами; представители отрицают нарушения', color: C.gold},
    {x: 1540, y: 260, at: a2, title: 'ЕСПЧ', sub: 'жалоба Абрамовича · апрель 2026', color: '#9fc0ff'},
    {x: 380, y: 760, at: a3 - 30, title: 'Правительство UK', sub: 'угроза иска о передаче средств', color: C.red},
    {x: 1540, y: 760, at: a3, title: 'Общий суд ЕС', sub: 'дело T-358/25 · 09.09.2026 · иск отклонён (3-й раз)', color: C.goldLight},
  ];
  return (
    <AbsoluteFill>
      <Backdrop tint={C.purple} tint2="#0b1633" />
      <Grid opacity={0.05} />
      {nodes.map((n, i) => (
        <Arrow key={i} x1={cx} y1={cy} x2={n.x} y2={n.y + 60} at={n.at - 10} color={n.color} dashed />
      ))}
      <div style={{position: 'absolute', left: cx - 190, top: cy - 90, width: 380, height: 180, borderRadius: 12, border: `2px solid ${C.ice}`, background: 'rgba(8,20,36,0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 50px rgba(143,220,255,0.3)`}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 70, color: C.cream}}>£2,5 млрд</div>
        <div style={{fontFamily: F.mono, fontSize: 22, color: C.ice}}>заморожено</div>
      </div>
      {nodes.map((n, i) => {
        const s = pop(f, n.at);
        return (
          <div key={i} style={{position: 'absolute', left: n.x - 250, top: n.y, width: 500, padding: '20px 26px', background: 'rgba(5,7,14,0.85)', border: `1.5px solid ${n.color}`, opacity: Math.min(1, s * 1.5), transform: `scale(${0.8 + 0.2 * s})`}}>
            <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 42, color: n.color}}>{n.title}</div>
            <div style={{fontFamily: F.body, fontSize: 24, color: C.cream, marginTop: 6, lineHeight: 1.3}}>{n.sub}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: cx - 70, top: 120, opacity: ease(f, a3, 20)}}>
        <StarRing size={140} progress={ease(f, a3, 30)} />
      </div>
      <SourceTag text="Источники: CURIA (пресс-релиз 124/26, 09.09.2026); The Moscow Times (23.04.2026); ESPN; Guardian" start={a1} />
    </AbsoluteFill>
  );
};

export const October2026: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Redress', 0, 0.15);
  const a2 = useCue('Save', 0, 0.45);
  const a3 = useCue('проценты', 0, 0.65);
  const a4 = useCue('ста', 1, 0.85);
  return (
    <AbsoluteFill>
      <Backdrop tint="#3a2a06" tint2="#0b1633" />
      <div style={{position: 'absolute', left: 110, top: 90}}>
        <Kicker text="Октябрь 2026" />
      </div>
      <NewsClip kicker="Правозащитный разбор" date="08–09.10.2026" headline="Средства «Челси» по-прежнему в подвешенном состоянии" source="REDRESS — Q&A «Unlocking the frozen Chelsea funds»" x={560} y={400} rotate={-2} at={a1 - 15} width={820} />
      <NewsClip kicker="Благотворительность" date="10.2026" headline="Save the Children призывает выйти из тупика" deck="Письмо министру иностранных дел о судьбе замороженных средств" source="Save the Children; billionaires.africa (18.10.2026)" x={600} y={790} rotate={1.5} at={a2 - 10} width={820} dark />
      <div style={{position: 'absolute', right: 110, top: 300, width: 720, textAlign: 'right', opacity: ease(f, a3 - 10, 15)}}>
        <div style={{fontFamily: F.mono, fontSize: 26, color: C.gold}}>НАКОПЛЕННЫЕ ПРОЦЕНТЫ · ОЦЕНКИ</div>
        <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: 16}}>
          <CountUp to={100} at={a3} dur={25} prefix="£" size={120} />
          <span style={{fontFamily: F.display, fontSize: 80, color: C.cream, opacity: ease(f, a4 - 10, 10)}}>–</span>
          <CountUp to={175} from={100} at={a4 - 10} dur={30} prefix="£" suffix="+" size={120} />
        </div>
        <div style={{fontFamily: F.display, fontSize: 50, color: C.cream}}>млн</div>
        <div style={{fontFamily: F.body, fontSize: 22, color: 'rgba(239,231,214,0.65)', marginTop: 12}}>City A.M. (≈ £103 млн, ноябрь 2026) · The Guardian со ссылкой на отчётность Fordstam (≥ £175 млн, сентябрь 2026)</div>
      </div>
    </AbsoluteFill>
  );
};

export const StatusNow: React.FC = () => {
  const f = useCurrentFrame();
  const a1 = useCue('Times', 0, 0.1);
  const a2 = useCue('подтверждений', 0, 0.55);
  const a3 = useCue('решения', 0, 0.8);
  const rows = [
    {k: 'Перевод в Украину', v: 'НЕ ПОДТВЕРЖДЁН', c: C.red, at: a2},
    {k: 'Решение суда о судьбе средств', v: 'НЕТ', c: C.red, at: a3},
    {k: 'Статус средств', v: 'ЗАМОРОЖЕНЫ', c: C.ice, at: a3 + 25},
  ];
  return (
    <AbsoluteFill>
      <Backdrop tint="#0b2a4a" tint2="#1c0b2e" />
      <div style={{position: 'absolute', left: 110, top: 90, opacity: ease(f, a1 - 10, 15) * (1 - ease(f, a2 - 15, 15))}}>
        <Kicker text="Ноябрь 2026 · новый поворот" />
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 110, color: C.cream, marginTop: 20}}>+ £150 млн</div>
        <div style={{fontFamily: F.body, fontSize: 34, color: C.goldLight, maxWidth: 1300}}>компания Абрамовича требует сумму, удержанную покупателями при сделке</div>
        <div style={{fontFamily: F.mono, fontSize: 22, color: 'rgba(239,231,214,0.6)', marginTop: 12}}>по данным The Times, 20.11.2026</div>
      </div>
      <div style={{position: 'absolute', left: 260, top: 300, width: 1400, opacity: ease(f, a2 - 15, 20)}}>
        <div style={{fontFamily: F.mono, fontSize: 28, color: C.gold, marginBottom: 24}}>СТАТУС НА 02.12.2026</div>
        {rows.map((r) => (
          <div key={r.k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '26px 0', borderBottom: '1px solid rgba(239,231,214,0.2)', opacity: ease(f, r.at - 5, 15)}}>
            <span style={{fontFamily: F.body, fontSize: 40, color: C.cream}}>{r.k}</span>
            <span style={{fontFamily: F.display, fontWeight: 700, fontSize: 54, color: r.c, letterSpacing: 3, textShadow: `0 0 20px ${r.c}66`}}>{r.v}</span>
          </div>
        ))}
      </div>
      <Frost progress={ease(f, a3, 50) * 0.6} />
      <SourceTag text="Проверка по открытым источникам на 02.12.2026: gov.uk, Reuters, Guardian, The Times, City A.M., REDRESS" start={a2} />
    </AbsoluteFill>
  );
};

export {Dust};
