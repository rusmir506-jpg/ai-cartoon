import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Label, Neon, Pop, Card, Stamp, lerp, sp, useShot, rnd } from "../components/anim";
import { Chip, DocSheet, Donut } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

export const FsbRequest: React.FC = () => {
  const { f, cue } = useShot();
  const req = cue("требует", 70);
  const euro = cue("евромайдана", 130);
  return (
    <AbsoluteFill>
      <Abs x={540} y={480}><Pop at={cue("словам", 40)}><Label size={26} color={C.dim}>ПО СЛОВАМ ДУРОВА</Label></Pop></Abs>
      <Abs x={540} y={860}>
        <Pop at={Math.min(req - 10, 36)} y={80}>
          <DocSheet title="ЗАПРОС" lines={4} w={660}>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: "#1b2250", lineHeight: 1.6 }}>
              <div>ОТ: <b>ФСБ</b></div>
              <div>КОМУ: «ВКонтакте»</div>
              <div style={{ marginTop: 10, padding: "8px 12px", background: f > euro ? "rgba(255,59,92,0.25)" : "transparent", border: f > euro ? `2px solid ${C.red}` : "2px solid transparent", borderRadius: 8 }}>
                ВЫДАТЬ ДАННЫЕ ОРГАНИЗАТОРОВ ГРУПП ЕВРОМАЙДАНА
              </div>
            </div>
          </DocSheet>
        </Pop>
      </Abs>
      <Abs x={540} y={1270}><Pop at={2}><Chip color={C.red}>ДЕКАБРЬ 2013</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Refuse: React.FC = () => {
  const { f } = useShot();
  return (
    <AbsoluteFill>
      <Abs x={540} y={800}><div style={{ transform: `scale(${2.2 - 1.2 * sp(f, 0, 9, 220)})`, opacity: Math.min(1, sp(f, 0) * 1.5) }}><Neon size={300} color={C.red}>НЕТ</Neon></div></Abs>
    </AbsoluteFill>
  );
};

export const LostCompany: React.FC = () => {
  const { f, cue } = useShot();
  const dol = cue("доли", 40);
  const gen = cue("гендиректора", 80);
  const pull = lerp(f, dol, dol + 20);
  return (
    <AbsoluteFill>
      <Abs x={540} y={340}><Pop at={0}><Neon size={110} color={C.gold}>2014</Neon></Pop></Abs>
      <Abs x={540} y={720}>
        <div style={{ opacity: 1 - pull * 0.9 }}><Donut share={0.12} at={0} pull={pull * 1.2} size={460} label="12%" color={C.cyan} /></div>
      </Abs>
      <Abs x={540} y={720}><Stamp at={dol + 4} text="ДОЛЯ ПРОДАНА" color={C.red} size={44} rot={-10} /></Abs>
      <Abs x={540} y={1150}>
        <Pop at={gen - 12}>
          <div style={{ position: "relative" }}>
            <Card color={C.blue} pad={24}><span style={{ fontFamily: F.head, fontWeight: 800, fontSize: 40, color: "#fff" }}>ГЕНДИРЕКТОР «ВК»</span></Card>
            <svg width={560} height={110} style={{ position: "absolute", left: -10, top: -6, overflow: "visible" }}>
              <path d={`M0 55 L${560 * lerp(f, gen, gen + 8)} 55`} stroke={C.red} strokeWidth={10} style={{ filter: glow(C.red, 0.8) }} />
            </svg>
          </div>
        </Pop>
      </Abs>
    </AbsoluteFill>
  );
};

/** Split-flap departure board */
const Flap: React.FC<{ text: string; at: number; size?: number; color?: string }> = ({ text, at, size = 44, color = C.gold }) => {
  const { f } = useShot();
  const chars = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789";
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {text.split("").map((ch, i) => {
        const settle = at + i * 2 + 6;
        const show = f >= settle ? ch : f >= at ? chars[Math.floor(rnd(i * 31 + f) * chars.length)] : " ";
        return <div key={i} style={{ width: size * 0.78, height: size * 1.3, borderRadius: 6, background: "#0b0d1e", border: "1px solid #2a2f55", display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: F.mono, fontWeight: 700, fontSize: size, color, textShadow: textGlow(color, 0.25), position: "relative" }}>{show}
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: "rgba(0,0,0,0.7)" }} /></div>;
      })}
    </div>
  );
};

export const Departure: React.FC = () => {
  const { f, cue } = useShot();
  const r = cue("россии", 30);
  return (
    <AbsoluteFill>
      <Abs x={540} y={620}>
        <Card color={C.gold} pad={30}>
          <Label size={24} color={C.dim}>ВЫЛЕТ · DEPARTURE · 2014</Label>
          <div style={{ marginTop: 22 }}><Flap text="ПЕТЕРБУРГ" at={0} /></div>
          <div style={{ marginTop: 16 }}><Flap text="ВЫЕЗД" at={6} color={C.cyan} /></div>
        </Card>
      </Abs>
      <svg width={1080} height={500} style={{ position: "absolute", left: 0, top: 860 }}>
        {(() => { const p = lerp(f, r - 10, r + 30); const x = 100 + p * 900, y = 380 - p * 300; return (
          <g transform={`translate(${x},${y}) rotate(-20)`} opacity={1 - lerp(f, r + 20, r + 32)}>
            <path d="M-60 0 L60 0 M10 0 L-20 -45 M10 0 L-20 45 M-50 0 L-62 -20 M-50 0 L-62 20" stroke={C.cyan} strokeWidth={8} strokeLinecap="round" style={{ filter: glow(C.cyan, 1) }} />
          </g>); })()}
        <path d={`M100 380 Q 500 300 ${100 + lerp(f, r - 10, r + 30) * 900} ${380 - lerp(f, r - 10, r + 30) * 300}`} stroke={C.cyan} strokeOpacity={0.4} strokeWidth={3} strokeDasharray="10 12" fill="none" />
      </svg>
      <Abs x={540} y={1280}><Pop at={r - 4}><Neon size={60} color={C.red}>ВЫЕЗД ИЗ РОССИИ</Neon></Pop></Abs>
    </AbsoluteFill>
  );
};
