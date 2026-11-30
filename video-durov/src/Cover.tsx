import React from "react";
import { AbsoluteFill } from "remotion";
import { Background, Overlay } from "./components/Background";
import { Abs, Label, Neon, Stamp } from "./components/anim";
import { Chip, Plane } from "./components/Icons";
import { C, F, glow, textGlow } from "./theme";

/** Обложка 1080×1920; ключевой текст в центральной зоне 3:4 (y≈240–1680). */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg0 }}>
    <Background crisis={0.3} hue={2.1} />
    <AbsoluteFill style={{ background: "radial-gradient(40% 22% at 50% 50%, rgba(62,240,255,0.28), transparent 70%)" }} />
    <Abs x={540} y={300}><Chip color={C.cyan} size={30} at={-60}>ДОКУМЕНТАЛЬНАЯ ИСТОРИЯ</Chip></Abs>
    <Abs x={540} y={440}><Neon size={150} color={C.cyan}>ПАВЕЛ</Neon></Abs>
    <Abs x={540} y={590}><Neon size={150} color={C.gold}>ДУРОВ</Neon></Abs>
    {/* plane in the crosshair */}
    <Abs x={540} y={930}>
      <svg width={460} height={460} style={{ overflow: "visible" }}>
        <circle cx={230} cy={230} r={200} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="30 14" style={{ filter: glow(C.red, 0.8) }} />
        <path d="M230 0 L230 90 M230 370 L230 460 M0 230 L90 230 M370 230 L460 230" stroke={C.red} strokeWidth={5} style={{ filter: glow(C.red, 0.8) }} />
      </svg>
      <div style={{ position: "absolute", left: 100, top: 110 }}><Plane size={250} at={-60} color="#ffffff" /></div>
    </Abs>
    <Abs x={250} y={830}><Stamp at={-60} text="ФРАНЦИЯ" color={C.blue} size={44} rot={-14} /></Abs>
    <Abs x={830} y={1060}><Stamp at={-60} text="РОССИЯ" color={C.red} size={44} rot={10} /></Abs>
    <Abs x={540} y={1320}>
      <div style={{ textAlign: "center", fontFamily: F.head, fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 54, color: "#fff", whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,0.9)" }}>1 МЛРД ПОЛЬЗОВАТЕЛЕЙ</div>
        <div style={{ fontSize: 60, color: C.red, textShadow: textGlow(C.red, 0.8), marginTop: 12, whiteSpace: "nowrap" }}>2 УГОЛОВНЫХ ДЕЛА</div>
      </div>
    </Abs>
    <Abs x={540} y={1500}><Label size={28} color={C.dim}>ПОЧЕМУ СОЗДАТЕЛЬ TELEGRAM ГОВОРИТ «НЕТ»</Label></Abs>
    <Abs x={540} y={1610}>
      <div style={{ display: "flex", gap: 18 }}>
        {["2006", "2013", "2024", "2026"].map((y, i) => (
          <div key={y} style={{ fontFamily: F.mono, fontWeight: 700, fontSize: 28, color: i >= 2 ? C.red : C.cyan, padding: "6px 16px", borderRadius: 10,
            border: `2px solid ${i >= 2 ? C.red : C.cyan}88`, boxShadow: `0 0 16px ${i >= 2 ? C.red : C.cyan}44` }}>{y}</div>
        ))}
      </div>
    </Abs>
    <Overlay />
  </AbsoluteFill>
);
