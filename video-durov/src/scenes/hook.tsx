import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Stamp, Card, lerp, sp, useShot, rnd } from "../components/anim";
import { Chip, Plane } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

const CaseCard: React.FC<{ country: string; color: string; at: number; stampAt: number; tilt: number }> = ({ country, color, at, stampAt, tilt }) => (
  <Pop at={at} y={80}>
    <div style={{ position: "relative", transform: `rotate(${tilt}deg)` }}>
      <Card color={color} w={420} h={520} pad={34}>
        <Label size={22} color={color}>УГОЛОВНОЕ ДЕЛО</Label>
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 52, color: "#fff", marginTop: 20, textShadow: textGlow(color, 0.4) }}>{country}</div>
        {[0.9, 0.7, 0.85, 0.6, 0.8].map((w, i) => <div key={i} style={{ height: 14, width: `${w * 100}%`, borderRadius: 7, background: "rgba(255,255,255,0.18)", marginTop: 26 }} />)}
      </Card>
      <div style={{ position: "absolute", left: 40, top: 300 }}><Stamp at={stampAt} text="ОТКРЫТО" color={C.red} size={50} rot={-12} /></div>
    </div>
  </Pop>
);

export const TwoCases: React.FC = () => {
  const { cue } = useShot();
  return (
    <AbsoluteFill>
      <Abs x={290} y={760}><CaseCard country="ФРАНЦИЯ" color={C.blue} at={2} stampAt={cue("двух", 50)} tilt={-5} /></Abs>
      <Abs x={790} y={800}><CaseCard country="РОССИЯ" color={C.red} at={cue("уголовные", 12)} stampAt={cue("странах", 60)} tilt={5} /></Abs>
    </AbsoluteFill>
  );
};

export const BillionUsers: React.FC = () => {
  const { f, cue } = useShot();
  const b = cue("миллиарда", 40);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1300} style={{ position: "absolute", left: 0, top: 200 }}>
        {Array.from({ length: 70 }).map((_, i) => {
          const a = rnd(i) * Math.PI * 2, r = 120 + rnd(i + 9) * 380;
          const x = 540 + Math.cos(a + f / 200) * r, y = 560 + Math.sin(a + f / 200) * r * 0.8;
          const o = lerp(f, i * 0.6, i * 0.6 + 6);
          return <g key={i} opacity={o}><line x1={540} y1={560} x2={x} y2={y} stroke={C.blue} strokeOpacity={0.12} /><circle cx={x} cy={y} r={4 + rnd(i + 3) * 6} fill={i % 4 ? C.cyan : C.violet} style={{ filter: glow(C.cyan, 0.4) }} /></g>;
        })}
      </svg>
      <Abs x={540} y={760}><div style={{ transform: `rotate(${Math.sin(f / 15) * 4}deg)` }}><Plane size={260} at={0} /></div></Abs>
      <Abs x={540} y={1140}>
        <Pop at={b - 10}><Counter from={0} to={1000000000} at={b - 8} dur={26} size={92} color={C.cyan} fmt={(n) => Math.round(n).toLocaleString("ru-RU")} /></Pop>
      </Abs>
      <Abs x={540} y={1250}><Pop at={b + 6}><Label size={26} color={C.dim}>АКТИВНЫХ ПОЛЬЗОВАТЕЛЕЙ В МЕСЯЦ</Label></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Refusal: React.FC = () => {
  const { f, cue } = useShot();
  const lost = cue("потерял", 30);
  const ref = cue("отказался", 80);
  return (
    <AbsoluteFill>
      {/* collapsing tiles = "потерял всё" */}
      <Abs x={540} y={560}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 110px)", gap: 14 }}>
          {Array.from({ length: 18 }).map((_, i) => {
            const k = lerp(f, lost + rnd(i) * 10, lost + 10 + rnd(i) * 10);
            return <div key={i} style={{ height: 70, borderRadius: 12, border: `2px solid ${C.blue}`, background: "rgba(77,124,255,0.15)", opacity: lerp(f, i, i + 6) * (1 - k),
              transform: `translateY(${k * (200 + rnd(i) * 300)}px) rotate(${k * (rnd(i + 1) - 0.5) * 90}deg)`, boxShadow: `0 0 14px ${C.blue}66` }} />;
          })}
        </div>
      </Abs>
      <Abs x={540} y={1020}>
        <Pop at={ref - 14} y={60}>
          <Card color={C.cyan} pad={30} style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <svg width={90} height={100}><rect x={10} y={42} width={70} height={52} rx={10} fill="none" stroke={C.cyan} strokeWidth={6} /><path d="M24 42 L24 28 C24 4 66 4 66 28 L66 42" fill="none" stroke={C.cyan} strokeWidth={6} /></svg>
            <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 38, color: "#fff", lineHeight: 1.2 }}>ДАННЫЕ<br />ПОЛЬЗОВАТЕЛЕЙ</div>
          </Card>
        </Pop>
      </Abs>
      <Abs x={560} y={1040}><Stamp at={ref + 4} text="ОТКАЗ" color={C.red} size={90} rot={-10} /></Abs>
    </AbsoluteFill>
  );
};

export const Title: React.FC = () => {
  const { f, cue, dur } = useShot();
  const name = cue("павла", 8);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {[260, 340, 420].map((r, i) => (
          <circle key={r} cx={540} cy={760} r={r * (0.6 + 0.4 * sp(f, i * 4, 16))} fill="none" stroke={i === 1 ? C.violet : C.blue} strokeWidth={2}
            strokeDasharray={i === 1 ? "4 18" : "120 40"} transform={`rotate(${f * (i % 2 ? -0.6 : 0.8)} 540 760)`} opacity={0.6} style={{ filter: glow(C.blue, 0.5) }} />
        ))}
      </svg>
      <Abs x={540} y={560}><Pop at={0}><Label color={C.dim} size={30}>ДОКУМЕНТАЛЬНАЯ ИСТОРИЯ</Label></Pop></Abs>
      <Abs x={540} y={690}><Neon size={150} color={C.cyan} flicker={name}>ПАВЕЛ</Neon></Abs>
      <Abs x={540} y={850}><Neon size={150} color={C.gold} flicker={name + 6}>ДУРОВ</Neon></Abs>
      <Abs x={540} y={990}><div style={{ width: lerp(f, name + 10, name + 30) * 760, height: 3, background: `linear-gradient(90deg,transparent,${C.cyan},transparent)`, boxShadow: `0 0 18px ${C.cyan}` }} /></Abs>
      <Abs x={540} y={1060}><Pop at={Math.min(name + 14, dur - 10)}><Label color="#fff" size={30}>ЧЕЛОВЕК, КОТОРЫЙ ГОВОРИТ «НЕТ»</Label></Pop></Abs>
    </AbsoluteFill>
  );
};
