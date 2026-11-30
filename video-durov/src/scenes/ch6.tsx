import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Card, Stamp, lerp, sp, useShot, rnd } from "../components/anim";
import { Globe, PLACES } from "../components/Globe";
import { CalTile, Chip, Plane } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

export const Arrest: React.FC = () => {
  const { f, cue } = useShot();
  const a = cue("августе", 40);
  const z = cue("задерживают", 90);
  const lb = cue("бурже", 140);
  return (
    <AbsoluteFill>
      <Globe cy={880} size={980} highlight={["250"]} hl={C.red} keys={[{ f: 0, lon: 50, lat: 30, scale: 420 }, { f: z, lon: 3, lat: 48, scale: 1500 }, { f: z + 120, lon: 2.5, lat: 49, scale: 1700 }]}
        routes={[{ from: PLACES.baku, to: PLACES.paris, f0: a - 6, f1: z + 4, color: C.gold }]}
        markers={[{ at: PLACES.paris, label: "ЛЕ БУРЖЕ · ПАРИЖ", f: z + 2, color: C.red, dx: 30, dy: -90 }]} />
      <Abs x={260} y={420}><Pop at={a - 4}><div style={{ transform: "rotate(-5deg)" }}><CalTile month="АВГУСТ 2024" day={24} w={300} /></div></Pop></Abs>
      <Abs x={540} y={1240}><Stamp at={lb} text="ЗАДЕРЖАН" color={C.red} size={66} rot={-6} /></Abs>
    </AbsoluteFill>
  );
};

export const Charges: React.FC = () => {
  const { f, cue } = useShot();
  const p = cue("пять", 60);
  return (
    <AbsoluteFill>
      <Abs x={540} y={640}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 280px)", gap: 14 }}>
          {Array.from({ length: 12 }).map((_, i) => (
            <Pop key={i} at={i * 2} y={30}>
              <div style={{ padding: "14px 18px", borderRadius: 12, border: `2px solid ${C.red}88`, background: "rgba(255,59,92,0.1)", fontFamily: F.mono, fontWeight: 700, fontSize: 22, color: "#fff" }}>
                ОБВИНЕНИЕ {String(i + 1).padStart(2, "0")}
                <div style={{ height: 10, marginTop: 10, borderRadius: 5, width: `${60 + rnd(i) * 40}%`, background: "rgba(255,255,255,0.2)" }} />
              </div>
            </Pop>
          ))}
        </div>
      </Abs>
      <Abs x={540} y={1100}>
        <Pop at={p - 10}>
          <Card color={C.gold} pad={26} style={{ textAlign: "center" }}>
            <Label size={24} color={C.gold}>ЗАЛОГ</Label>
            <Counter from={0} to={5000000} at={p - 6} dur={24} size={92} color={C.gold} fmt={(n) => `€${Math.round(n).toLocaleString("ru-RU")}`} />
          </Card>
        </Pop>
      </Abs>
      <Abs x={540} y={1280}><Pop at={p + 20}><Chip color={C.red} size={24}>ВЫЕЗД ИЗ ФРАНЦИИ ЗАПРЕЩЁН</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Restrictions: React.FC = () => {
  const { f, cue } = useShot();
  const m = cue("пятнадцать", 30);
  const s = cue("следствие", 100);
  const months = Math.round(lerp(f, m - 6, m + 30, 0, 15));
  return (
    <AbsoluteFill>
      <Abs x={540} y={460}><Label size={28} color={C.dim}>ПОД СУДЕБНЫМ КОНТРОЛЕМ</Label></Abs>
      <Abs x={540} y={680}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 150px)", gap: 14 }}>
          {Array.from({ length: 15 }).map((_, i) => {
            const on = i < months;
            return <div key={i} style={{ height: 80, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontWeight: 700, fontSize: 24,
              border: `2px solid ${on ? C.red : "rgba(120,150,255,0.25)"}`, background: on ? "rgba(255,59,92,0.18)" : "transparent", color: on ? "#fff" : C.dim }}>
              {["СЕН", "ОКТ", "НОЯ", "ДЕК", "ЯНВ", "ФЕВ", "МАР", "АПР", "МАЙ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ"][i]}</div>;
          })}
        </div>
      </Abs>
      <Abs x={540} y={960}><Neon size={110} color={C.red}>{months} МЕС.</Neon></Abs>
      <Abs x={540} y={1110}><Pop at={m + 32}><Chip color={C.green} size={26}>НОЯБРЬ 2025 · ОГРАНИЧЕНИЯ СНЯТЫ</Chip></Pop></Abs>
      <Abs x={540} y={1230}><Pop at={s}><Chip color={C.gold} size={26}>СЛЕДСТВИЕ ВО ФРАНЦИИ ПРОДОЛЖАЕТСЯ</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Wanted: React.FC = () => {
  const { f, cue } = useShot();
  const t = cue("терроризму", 70);
  const r = cue("розыск", 140);
  return (
    <AbsoluteFill>
      <Abs x={540} y={330}><Pop at={0}><Chip color={C.red}>ИЮЛЬ 2026 · ФСБ</Chip></Pop></Abs>
      <Abs x={540} y={820}>
        <Pop at={2} y={80}>
          <div style={{ width: 620, padding: 40, borderRadius: 16, background: "linear-gradient(180deg,#efe6d2,#d8ccb0)", boxShadow: `0 0 60px ${C.red}55, 0 40px 80px rgba(0,0,0,0.6)`, transform: "rotate(2deg)", textAlign: "center", boxSizing: "border-box" }}>
            <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 40, color: "#2a0a10" }}>ОБВИНЕНИЕ</div>
            <div style={{ height: 3, background: "#2a0a10", margin: "16px 0" }} />
            <div style={{ fontFamily: F.mono, fontSize: 28, color: "#2a0a10", opacity: lerp(f, t - 6, t + 4), fontWeight: 700 }}>СОДЕЙСТВИЕ ТЕРРОРИСТИЧЕСКОЙ<br />ДЕЯТЕЛЬНОСТИ</div>
            <div style={{ fontFamily: F.mono, fontSize: 22, color: "#5a3a40", marginTop: 12, opacity: lerp(f, t, t + 10) }}>ч. 1.1 ст. 205.1 УК РФ</div>
            {[0.8, 0.6, 0.7].map((w, i) => <div key={i} style={{ height: 12, width: `${w * 100}%`, background: "#a89a80", borderRadius: 6, margin: "18px auto 0" }} />)}
          </div>
        </Pop>
      </Abs>
      <Abs x={560} y={900}><Stamp at={r} text="МЕЖДУНАРОДНЫЙ РОЗЫСК" color={C.red} size={40} rot={-10} /></Abs>
    </AbsoluteFill>
  );
};

export const Denies: React.FC = () => {
  const { f } = useShot();
  return (
    <AbsoluteFill>
      <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 380 }}>
        {/* scales */}
        <g transform={`translate(540,120) rotate(${Math.sin(f / 8) * 4})`}>
          <path d="M-300 0 L300 0" stroke={C.cyan} strokeWidth={8} style={{ filter: glow(C.cyan, 0.8) }} />
          {[-300, 300].map((x) => <g key={x}><path d={`M${x} 0 L${x - 80} 180 M${x} 0 L${x + 80} 180`} stroke={C.cyan} strokeWidth={3} /><path d={`M${x - 110} 180 Q ${x} 260 ${x + 110} 180 Z`} fill="rgba(62,240,255,0.15)" stroke={C.cyan} strokeWidth={5} /></g>)}
        </g>
        <path d="M540 120 L540 560 M420 560 L660 560" stroke={C.cyan} strokeWidth={8} style={{ filter: glow(C.cyan, 0.8) }} />
      </svg>
      <Abs x={540} y={1150}><Pop at={4}><Neon size={68} color={C.cyan}>ВИНУ НЕ ПРИЗНАЁТ</Neon></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Finale: React.FC = () => {
  const { f, cue } = useShot();
  const d = cue("другие", 70);
  const no = cue("нет", 160);
  const end = no + 30;
  return (
    <AbsoluteFill>
      <div style={{ opacity: 1 - lerp(f, no - 6, no + 4) }}>
        <Abs x={290} y={620}><Pop at={2}><Card color={C.blue} w={440} pad={30} style={{ textAlign: "center" }}><Label size={22} color={C.blue}>ОДНИ ТРЕБУЮТ</Label><div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 40, color: "#fff", marginTop: 14 }}>БОЛЬШЕ<br />КОНТРОЛЯ</div></Card></Pop></Abs>
        <Abs x={790} y={760}><Pop at={d - 4}><Card color={C.red} w={440} pad={30} style={{ textAlign: "center" }}><Label size={22} color={C.red}>ДРУГИЕ ТРЕБУЮТ</Label><div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 40, color: "#fff", marginTop: 14 }}>БОЛЬШЕ<br />ДАННЫХ</div></Card></Pop></Abs>
        <Abs x={540} y={1090}><div style={{ transform: `translateX(${Math.sin(f / 10) * 20}px) rotate(${Math.sin(f / 14) * 6}deg)` }}><Plane size={180} at={6} /></div></Abs>
      </div>
      <Abs x={540} y={820}><div style={{ transform: `scale(${2.2 - 1.2 * sp(f, no - 2, 9, 220)})`, opacity: f >= no - 2 ? Math.min(1, sp(f, no - 2) * 1.5) * (1 - lerp(f, end, end + 10)) : 0 }}><Neon size={300} color={C.cyan}>«НЕТ»</Neon></div></Abs>
      {f > end && (
        <div style={{ position: "absolute", inset: 0, background: `rgba(3,4,12,${lerp(f, end, end + 14)})` }}>
          <Abs x={540} y={700}><Pop at={end + 8}><Neon size={140} color={C.cyan}>ПАВЕЛ</Neon></Pop></Abs>
          <Abs x={540} y={860}><Pop at={end + 12}><Neon size={140} color={C.gold}>ДУРОВ</Neon></Pop></Abs>
          <Abs x={540} y={990}><Pop at={end + 20}><Label size={26} color="#fff">ЧЕЛОВЕК, КОТОРЫЙ ГОВОРИТ «НЕТ»</Label></Pop></Abs>
          <Abs x={540} y={1220}>
            <div style={{ opacity: lerp(f, end + 24, end + 36), textAlign: "center", fontFamily: F.mono, fontSize: 20, color: C.dim, lineHeight: 1.6, width: 900 }}>
              ИСТОЧНИКИ: THE MOSCOW TIMES, ВЕДОМОСТИ, MEDUZA, REUTERS, TECHCRUNCH,<br />SEC, FRANCE 24, ИНТЕРФАКС. ОБВИНЕНИЯ НЕ ОЗНАЧАЮТ ВИНОВНОСТЬ.
            </div>
          </Abs>
        </div>
      )}
    </AbsoluteFill>
  );
};
