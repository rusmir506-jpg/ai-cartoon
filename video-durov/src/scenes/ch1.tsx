import React from "react";
import { AbsoluteFill } from "remotion";
import { Abs, Counter, Label, Neon, Pop, Card, Draw, Stamp, lerp, useShot } from "../components/anim";
import { Globe, PLACES } from "../components/Globe";
import { Chip } from "../components/Icons";
import { C, F, textGlow } from "../theme";

export const MapLeningrad: React.FC = () => {
  const { cue } = useShot();
  const y = cue("восемьдесят", 18);
  return (
    <AbsoluteFill>
      <Globe cy={880} size={980} highlight={["643"]} keys={[{ f: 0, lon: 60, lat: 40, scale: 340 }, { f: 30, lon: 32, lat: 58, scale: 900 }, { f: 200, lon: 31, lat: 58, scale: 960 }]}
        markers={[{ at: PLACES.spb, label: "ЛЕНИНГРАД", f: 22, dx: 30, dy: -90 }]} />
      <Abs x={540} y={1250}><Pop at={y}><Counter from={1960} to={1984} at={y} dur={20} size={110} color={C.gold} /></Pop></Abs>
    </AbsoluteFill>
  );
};

export const MapTurin: React.FC = () => {
  const { cue } = useShot();
  const t = cue("турине", 20);
  const o = cue("отец", 60);
  return (
    <AbsoluteFill>
      <Globe cy={820} size={980} highlight={["380"]} keys={[{ f: 0, lon: 31, lat: 58, scale: 900 }, { f: t, lon: 14, lat: 50, scale: 1100 }, { f: t + 120, lon: 12, lat: 49, scale: 1180 }]}
        routes={[{ from: PLACES.spb, to: PLACES.turin, f0: 4, f1: t + 4, color: C.cyan }]}
        markers={[{ at: PLACES.spb, label: "ЛЕНИНГРАД", f: 0, dx: 20, dy: -80 }, { at: PLACES.turin, label: "ТУРИН · ИТАЛИЯ", f: t, color: C.green, dx: -280, dy: 20 }]} />
      <Abs x={540} y={330}><Pop at={0}><Label size={30} color={C.dim}>ДЕТСТВО</Label></Pop></Abs>
      <Abs x={540} y={1250}><Pop at={o - 4}><Chip color={C.green}>ОТЕЦ ПРЕПОДАЁТ В ИТАЛИИ</Chip></Pop></Abs>
    </AbsoluteFill>
  );
};

export const University: React.FC = () => {
  const { f, cue } = useShot();
  const fil = cue("филфак", 10);
  const red = cue("красный", 80);
  return (
    <AbsoluteFill>
      <Abs x={540} y={560}>
        <svg width={700} height={420} style={{ overflow: "visible" }}>
          <Draw d="M40 140 L350 20 L660 140 Z M60 160 L640 160" at={0} dur={18} color={C.cyan} width={5} />
          {[110, 210, 310, 390, 490, 590].map((x, i) => <Draw key={x} d={`M${x} 180 L${x} 360`} at={4 + i * 2} dur={12} color={C.cyan} width={6} />)}
          <Draw d="M30 380 L670 380 M10 410 L690 410" at={10} dur={16} color={C.cyan} width={5} />
        </svg>
      </Abs>
      <Abs x={540} y={880}><Pop at={fil}><Neon size={62} color={C.cyan}>ФИЛФАК СПбГУ</Neon></Pop></Abs>
      <Abs x={540} y={1140}>
        <Pop at={red - 10} y={60}>
          <div style={{ position: "relative" }}>
            <div style={{ width: 520, height: 300, borderRadius: 18, background: "linear-gradient(135deg,#7a1020,#3a0610)", border: `3px solid ${C.gold}`, boxShadow: `0 0 50px ${C.red}66`,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
              <div style={{ fontFamily: F.head, fontWeight: 900, fontSize: 46, color: C.gold, textShadow: textGlow(C.gold, 0.3) }}>ДИПЛОМ</div>
              <Label size={22} color="#ffd9a0">С ОТЛИЧИЕМ · 2006</Label>
            </div>
            <div style={{ position: "absolute", right: -40, bottom: -30 }}><Stamp at={red + 6} text="КРАСНЫЙ" color={C.gold} size={40} rot={-8} /></div>
          </div>
        </Pop>
      </Abs>
    </AbsoluteFill>
  );
};
