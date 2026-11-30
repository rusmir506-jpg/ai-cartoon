import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Card, lerp, sp, useShot, rnd } from "../components/anim";
import { Chip, Plane } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

export const Year2006: React.FC = () => {
  const { f } = useShot();
  return (
    <AbsoluteFill>
      <Abs x={540} y={800}><Counter from={1984} to={2006} at={4} dur={26} size={230} color={C.cyan} /></Abs>
      <Abs x={540} y={1030}><div style={{ width: lerp(f, 20, 40) * 700, height: 3, background: `linear-gradient(90deg,transparent,${C.cyan},transparent)` }} /></Abs>
      <Abs x={540} y={1110}><Pop at={24}><Label size={30} color={C.gold}>ОСЕНЬ · ПЕТЕРБУРГ</Label></Pop></Abs>
    </AbsoluteFill>
  );
};

/** Generic social network UI (no real logo) */
const SocialUi: React.FC<{ at: number }> = ({ at }) => {
  const { f } = useShot();
  return (
    <Card color={C.blue} w={760} h={560} pad={0} style={{ overflow: "hidden" }}>
      <div style={{ height: 76, background: "linear-gradient(90deg,#2f5fbf,#4d7cff)", display: "flex", alignItems: "center", padding: "0 30px", gap: 16 }}>
        <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 34, color: "#fff" }}>«ВКонтакте»</div>
        <div style={{ marginLeft: "auto", width: 200, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.25)" }} />
      </div>
      <div style={{ display: "flex", padding: 26, gap: 26 }}>
        <div style={{ width: 200, height: 240, borderRadius: 16, background: "rgba(255,255,255,0.12)", border: `2px solid ${C.blue}66` }} />
        <div style={{ flex: 1 }}>
          {[0.9, 0.6, 0.75, 0.5, 0.8, 0.65].map((w, i) => (
            <div key={i} style={{ height: 20, borderRadius: 10, background: i === 0 ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)", marginBottom: 22, width: `${w * 100 * lerp(f, at + i * 3, at + i * 3 + 10)}%` }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, padding: "0 26px" }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, height: 90, borderRadius: 14, background: "rgba(77,124,255,0.2)", opacity: lerp(f, at + 10 + i * 3, at + 16 + i * 3) }} />)}
      </div>
    </Card>
  );
};

export const Brothers: React.FC = () => {
  const { cue } = useShot();
  const n = cue("николаем", 20);
  const l = cue("запускает", 40);
  return (
    <AbsoluteFill>
      <Abs x={540} y={420}>
        <div style={{ display: "flex", gap: 26 }}>
          <Pop at={0}><Chip color={C.cyan} size={32}>ПАВЕЛ</Chip></Pop>
          <Pop at={n - 4}><div style={{ fontFamily: F.head, fontSize: 40, color: "#fff", fontWeight: 900 }}>+</div></Pop>
          <Pop at={n}><Chip color={C.violet} size={32}>НИКОЛАЙ</Chip></Pop>
        </div>
      </Abs>
      <Abs x={540} y={860}><Pop at={l - 6} y={100}><SocialUi at={l} /></Pop></Abs>
      <Abs x={540} y={1250}><Pop at={l + 10}><Label size={28} color={C.gold}>ЗАПУСК · 2006</Label></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Biggest: React.FC = () => {
  const { f, cue } = useShot();
  const k = cue("крупнейшая", 30);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 300 }}>
        {Array.from({ length: 90 }).map((_, i) => {
          const at = i * 0.9;
          const a = rnd(i) * Math.PI * 2, r = 40 + Math.sqrt(rnd(i + 4)) * 440;
          const x = 540 + Math.cos(a) * r, y = 480 + Math.sin(a) * r * 0.85;
          const p = Math.floor(rnd(i + 7) * i);
          const a2 = rnd(p) * Math.PI * 2, r2 = 40 + Math.sqrt(rnd(p + 4)) * 440;
          const o = lerp(f, at, at + 6);
          return <g key={i} opacity={o}><line x1={540 + Math.cos(a2) * r2} y1={480 + Math.sin(a2) * r2 * 0.85} x2={x} y2={y} stroke={C.blue} strokeOpacity={0.35} strokeWidth={1.5} />
            <circle cx={x} cy={y} r={5 + rnd(i + 2) * 7} fill={C.cyan} style={{ filter: glow(C.cyan, 0.5) }} /></g>;
        })}
      </svg>
      <Abs x={540} y={1250}><Pop at={k - 2}><Card color={C.gold} pad={22}><span style={{ fontFamily: F.head, fontWeight: 900, fontSize: 42, color: "#fff", textShadow: textGlow(C.gold, 0.4) }}>№1 СОЦСЕТЬ РУНЕТА</span></Card></Pop></Abs>
    </AbsoluteFill>
  );
};

export const PaperPlanes: React.FC = () => {
  const { f, cue } = useShot();
  const throwAt = cue("бросает", 40);
  const age = cue("семь", 6);
  return (
    <AbsoluteFill>
      <Abs x={540} y={330}><Pop at={age}><Counter from={20} to={27} at={age - 2} dur={12} size={100} color={C.gold} fmt={(n) => `${Math.round(n)} ЛЕТ`} /></Pop></Abs>
      {/* building facade with window */}
      <svg width={1080} height={1100} style={{ position: "absolute", left: 0, top: 380 }}>
        <rect x={60} y={40} width={520} height={1000} fill="rgba(20,25,70,0.6)" stroke={C.blue} strokeWidth={4} style={{ filter: glow(C.blue, 0.5) }} />
        {[0, 1, 2, 3].map((r) => [0, 1].map((c) => (
          <rect key={`${r}${c}`} x={110 + c * 240} y={100 + r * 230} width={180} height={160} fill={r === 1 && c === 1 ? "rgba(255,216,77,0.35)" : "rgba(62,240,255,0.08)"} stroke={r === 1 && c === 1 ? C.gold : C.blue} strokeWidth={3} />
        )))}
      </svg>
      {/* planes flying out of the window */}
      {Array.from({ length: 12 }).map((_, i) => {
        const t = f - throwAt - i * 5;
        if (t < 0) return null;
        const x = 530 + t * (7 + rnd(i) * 6), y = 820 + t * (2 + rnd(i + 3) * 6) + Math.sin(t / 6 + i) * 30;
        return (
          <Abs key={i} x={x} y={y}>
            <div style={{ transform: `rotate(${10 + Math.sin(t / 8 + i) * 18}deg)`, opacity: Math.max(0, 1 - t / 70), display: "flex", alignItems: "center", gap: 8 }}>
              <svg width={90} height={60} viewBox="0 0 120 80"><path d="M4 40 L116 6 L78 74 L58 50 Z M58 50 L116 6" fill="rgba(255,190,140,0.35)" stroke="#ffb38a" strokeWidth={4} style={{ filter: glow("#ff9a6a", 0.6) }} /></svg>
            </div>
          </Abs>
        );
      })}
      <Abs x={830} y={600}><Pop at={cue("пятитысячных", 120) - 4}><Card color={C.gold} pad={20} style={{ textAlign: "center" }}><Neon size={56} color={C.gold}>5000 ₽</Neon><Label size={20} color={C.dim}>КУПЮРЫ-САМОЛЁТИКИ</Label></Card></Pop></Abs>
      <Abs x={830} y={1260}><Pop at={throwAt + 10}><Chip color={C.cyan} size={26}>МАЙ 2012 · ПЕТЕРБУРГ</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};
