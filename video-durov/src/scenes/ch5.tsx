import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Card, lerp, sp, useShot, rnd } from "../components/anim";
import { Globe, PLACES } from "../components/Globe";
import { Chip, LineChart } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

export const MapDubai: React.FC = () => {
  const { cue } = useShot();
  const d = cue("дубае", 16);
  return (
    <AbsoluteFill>
      <Globe cy={880} size={980} highlight={["784"]} hl={C.gold} keys={[{ f: 0, lon: 20, lat: 40, scale: 380 }, { f: d + 6, lon: 54, lat: 25, scale: 900 }, { f: d + 80, lon: 55, lat: 25, scale: 960 }]}
        markers={[{ at: PLACES.dubai, label: "ДУБАЙ · ШТАБ TELEGRAM", f: d, color: C.gold, dx: -360, dy: 30 }]} />
    </AbsoluteFill>
  );
};

const PassportCard: React.FC<{ name: string; color: string; at: number; x: number; rot: number }> = ({ name, color, at, x, rot }) => {
  const { f } = useShot();
  const s = sp(f, at, 13, 140);
  return (
    <Abs x={540 + x * s} y={800}>
      <div style={{ opacity: Math.min(1, s * 1.5), transform: `rotate(${rot * s}deg) scale(${0.6 + 0.4 * s})` }}>
        <div style={{ width: 300, height: 420, borderRadius: 22, background: `linear-gradient(160deg, ${color}, #0a0c22)`, border: `3px solid ${C.gold}88`, boxShadow: `0 0 40px ${color}66, 0 30px 60px rgba(0,0,0,0.6)`,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, padding: 16, boxSizing: "border-box" }}>
          <svg width={110} height={110}><circle cx={55} cy={55} r={48} fill="none" stroke={C.gold} strokeWidth={4} /><circle cx={55} cy={55} r={30} fill="none" stroke={C.gold} strokeWidth={3} strokeDasharray="5 7" /></svg>
          <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 26, color: C.gold, textAlign: "center", lineHeight: 1.2, whiteSpace: "pre-line" }}>{name}</div>
          <Label size={18} color="#ffe9b0">ПАСПОРТ</Label>
        </div>
      </div>
    </Abs>
  );
};

export const Passports: React.FC = () => {
  const { cue } = useShot();
  return (
    <AbsoluteFill>
      <PassportCard name={"СЕНТ-КИТС\nИ НЕВИС"} color="#1f6b3a" at={cue("сент-китс", 20) - 4} x={-300} rot={-10} />
      <PassportCard name="ОАЭ" color="#6b1f2a" at={cue("эмираты", 40) - 4} x={0} rot={0} />
      <PassportCard name="ФРАНЦИЯ" color="#1f2f6b" at={cue("франция", 60) - 4} x={300} rot={10} />
      <Abs x={540} y={1240}><Pop at={cue("франция", 60) + 8}><Chip color={C.gold} size={26}>+ РОССИЙСКОЕ ГРАЖДАНСТВО</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Profit: React.FC = () => {
  const { f, cue } = useShot();
  const p = cue("прибыль", 20);
  return (
    <AbsoluteFill>
      <Abs x={540} y={760}><LineChart pts={[-3, -3.5, -2.8, -2.2, -1.5, -0.6, 0.4, 1.2]} at={0} dur={p + 6} w={860} h={420} color={f > p ? C.green : C.red} /></Abs>
      <Abs x={540} y={1150}><Pop at={p - 2}><Counter from={0} to={547} at={p - 8} dur={12} size={110} color={C.green} fmt={(n) => `+$${Math.round(n)} МЛН`} /></Pop></Abs>
      <Abs x={540} y={1260}><Pop at={p + 6}><Label size={24} color={C.dim}>ПРИБЫЛЬ ЗА 2024 · ПО ДАННЫМ ДУРОВА</Label></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Billion: React.FC = () => {
  const { f, cue } = useShot();
  const m = cue("миллиард", 50);
  return (
    <AbsoluteFill>
      <Globe cy={760} size={860} keys={[{ f: 0, lon: 30, lat: 20, scale: 400 }, { f: 120, lon: 80, lat: 20, scale: 400 }]}
        markers={Array.from({ length: 22 }).map((_, i) => ({ at: [-120 + rnd(i) * 260, -30 + rnd(i + 5) * 85] as [number, number], label: "", f: Math.round(i * (m / 22)), color: C.cyan }))} />
      <Abs x={540} y={330}><Pop at={2}><Chip color={C.cyan}>МАРТ 2025</Chip></Pop></Abs>
      <Abs x={540} y={1210}><Pop at={m - 6} from={1.6} damping={10}><Neon size={130} color={C.cyan}>1 МЛРД+</Neon></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Wealth: React.FC = () => {
  const { f, cue } = useShot();
  const n = cue("пятнадцать", 70);
  return (
    <AbsoluteFill>
      <Abs x={540} y={1050}>
        <div style={{ display: "flex", gap: 40, alignItems: "flex-end" }}>
          {[5, 8, 12, 9, 6].map((h, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column-reverse" }}>
              {Array.from({ length: h }).map((_, k) => {
                const at = 6 + i * 3 + k * 2;
                return <div key={k} style={{ width: 120, height: 22, marginTop: -4, borderRadius: "50%", background: "linear-gradient(180deg,#ffe78a,#b58a1a)", border: "2px solid #fff3c0",
                  boxShadow: `0 0 12px ${C.gold}66`, opacity: lerp(f, at, at + 3), transform: `translateY(${(1 - sp(f, at, 12, 220)) * -80}px)` }} />;
              })}
            </div>
          ))}
        </div>
      </Abs>
      <Abs x={540} y={480}>
        <Pop at={0}>
          <Card color={C.gold} w={940} pad={34} style={{ textAlign: "center" }}>
            <Label size={26} color={C.gold}>СОСТОЯНИЕ · ОЦЕНКА FORBES · 2024</Label>
            <div style={{ marginTop: 16 }}><Counter from={0} to={15.5} at={8} dur={n + 14} size={108} color={C.gold} fmt={(v) => `$${v.toFixed(1).replace(".", ",")} МЛРД`} /></div>
          </Card>
        </Pop>
      </Abs>
    </AbsoluteFill>
  );
};
