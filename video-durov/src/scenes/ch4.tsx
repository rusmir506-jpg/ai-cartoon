import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Card, Stamp, lerp, sp, useShot, rnd } from "../components/anim";
import { Globe } from "../components/Globe";
import { Chip, Phone, Plane } from "../components/Icons";
import { C, F, glow, textGlow } from "../theme";

export const TgLaunch: React.FC = () => {
  const { f, cue } = useShot();
  const tg = cue("telegram", 40);
  const msgs = [["Привет!", 0], ["Это новый мессенджер", 1], ["Быстро и с шифрованием", 0], ["Без рекламы", 1]] as const;
  return (
    <AbsoluteFill>
      <Abs x={540} y={1300}><Pop at={20}><Chip color={C.cyan}>2013 · ПАВЕЛ И НИКОЛАЙ</Chip></Pop></Abs>
      <Abs x={540} y={820}>
        <Pop at={0} y={100}>
          <Phone w={440} h={760}>
            <div style={{ padding: "90px 24px 0", display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ fontFamily: F.head, fontWeight: 800, fontSize: 34, color: "#fff", textAlign: "center", marginBottom: 10, textShadow: textGlow(C.cyan, 0.3), opacity: lerp(f, tg - 6, tg + 4) }}>Telegram</div>
              {msgs.map(([m, side], i) => (
                <Pop key={i} at={tg + i * 8} y={30}>
                  <div style={{ alignSelf: side ? "flex-end" : "flex-start", marginLeft: side ? 80 : 0, marginRight: side ? 0 : 80, padding: "18px 24px", borderRadius: 24,
                    background: side ? `linear-gradient(135deg, ${C.blue}, ${C.cyan})` : "rgba(255,255,255,0.12)", fontFamily: F.body, fontWeight: 700, fontSize: 28, color: "#fff" }}>{m}</div>
                </Pop>
              ))}
            </div>
          </Phone>
        </Pop>
      </Abs>
    </AbsoluteFill>
  );
};

export const PlaneLogo: React.FC = () => {
  const { f, cue } = useShot();
  const s = cue("самолётик", 50);
  return (
    <AbsoluteFill>
      <Abs x={300} y={560}><Pop at={2}><Card color={C.gold} pad={22} style={{ textAlign: "center" }}><Neon size={44} color={C.gold}>5000 ₽</Neon><Label size={18} color={C.dim}>2012</Label></Card></Pop></Abs>
      <Abs x={540} y={600}><div style={{ opacity: lerp(f, 8, 16) }}><Neon size={70} color={C.dim}>→</Neon></div></Abs>
      <Abs x={780} y={560}><Pop at={10}><div style={{ transform: "scale(0.55)" }}><Plane size={220} at={10} color={C.gold} /></div></Pop></Abs>
      <Abs x={540} y={1010}>
        <div style={{ transform: `scale(${0.7 + 0.3 * sp(f, s - 8)}) rotate(${Math.sin(f / 18) * 4}deg)`, opacity: lerp(f, s - 10, s - 2) }}>
          <svg width={360} height={360} style={{ overflow: "visible" }}>
            <circle cx={180} cy={180} r={170} fill="none" stroke={C.cyan} strokeWidth={6} style={{ filter: glow(C.cyan, 1.2) }} />
          </svg>
          <div style={{ position: "absolute", left: 60, top: 70 }}><Plane size={240} at={s - 8} color="#ffffff" /></div>
        </div>
      </Abs>
      <Abs x={540} y={1260}><Pop at={s + 4}><Label size={28} color={C.cyan}>ТОТ САМЫЙ САМОЛЁТИК</Label></Pop></Abs>
    </AbsoluteFill>
  );
};

export const Block: React.FC = () => {
  const { f, cue } = useShot();
  const b = cue("блокирует", 25);
  const s = cue("сдаётся", 90);
  const blocked = f >= b && f < s;
  return (
    <AbsoluteFill>
      <Globe cy={760} size={900} highlight={["643"]} hl={blocked ? C.red : C.cyan} keys={[{ f: 0, lon: 70, lat: 50, scale: 460 }, { f: 140, lon: 80, lat: 52, scale: 500 }]} />
      {blocked && (
        <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 300 }}>
          {Array.from({ length: 30 }).map((_, i) => {
            const x = rnd(i) * 1080, y = rnd(i + 5) * 900; const o = lerp(f, b + i, b + i + 4);
            return <text key={i} x={x} y={y} fill={C.red} opacity={o * 0.7} fontFamily={F.mono} fontSize={20}>{`${Math.floor(rnd(i + 1) * 255)}.${Math.floor(rnd(i + 2) * 255)}.x.x ✕`}</text>;
          })}
        </svg>
      )}
      <Abs x={540} y={330}><Pop at={0}><Neon size={90} color={blocked ? C.red : C.cyan}>{f < s ? "2018" : "2020"}</Neon></Pop></Abs>
      <Abs x={540} y={760}>{f >= b && <Stamp at={b} text="БЛОКИРОВКА" color={C.red} size={60} rot={-8} style={{ opacity: f >= s ? 0 : 1 }} />}</Abs>
      <Abs x={540} y={760}><Stamp at={s} text="РАЗБЛОКИРОВАН" color={C.green} size={56} rot={-8} /></Abs>
      <Abs x={540} y={1260}><Pop at={b + 10}><Chip color={blocked ? C.red : C.green} size={26}>{f < s ? "МИЛЛИОНЫ IP-АДРЕСОВ ПОД БЛОКОМ" : "РОСКОМНАДЗОР ОТСТУПАЕТ · 2020"}</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const TonIco: React.FC = () => {
  const { f, cue } = useShot();
  const m = cue("миллиард", 30);
  const st = cue("останавливает", 130);
  return (
    <AbsoluteFill>
      <Abs x={540} y={560}>
        <div style={{ transform: `perspective(900px) rotateY(${f * 4}deg)` }}>
          <div style={{ width: 300, height: 300, borderRadius: "50%", border: `8px solid ${C.cyan}`, background: "radial-gradient(circle, rgba(62,240,255,0.25), rgba(10,20,60,0.9))",
            boxShadow: `0 0 60px ${C.cyan}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: F.head, fontWeight: 900, fontSize: 90, color: "#fff", textShadow: textGlow(C.cyan, 0.6) }}>TON</span>
          </div>
        </div>
      </Abs>
      <Abs x={540} y={880}><Pop at={m - 6}><Counter from={0} to={1.7} at={m - 4} dur={30} size={120} color={C.green} fmt={(n) => `$${n.toFixed(1).replace(".", ",")} МЛРД`} /></Pop></Abs>
      <Abs x={540} y={980}><Pop at={m + 10}><Label size={24} color={C.dim}>ICO · 2018</Label></Pop></Abs>
      <Abs x={540} y={720}><Stamp at={st - 2} text="SEC: СТОП" color={C.red} size={80} rot={-10} /></Abs>
      <Abs x={540} y={1200}><Pop at={st + 10}><Chip color={C.gold} size={26}>2020 · ИНВЕСТОРАМ ВЕРНУЛИ ≈$1,2 МЛРД</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};
