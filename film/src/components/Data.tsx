import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {ease, fmtInt, pop} from '../lib/anim';

/** Number that counts up with glow. */
export const CountUp: React.FC<{
  to: number;
  from?: number;
  at?: number;
  dur?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  size?: number;
  color?: string;
  sep?: string;
  style?: React.CSSProperties;
}> = ({to, from = 0, at = 0, dur = 45, prefix = '', suffix = '', decimals = 0, size = 160, color = C.goldLight, sep = ' ', style}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, dur);
  const v = from + (to - from) * p;
  const txt = decimals > 0 ? v.toFixed(decimals).replace('.', ',') : fmtInt(v, sep);
  return (
    <div
      style={{
        fontFamily: F.display,
        fontWeight: 700,
        fontSize: size,
        color,
        letterSpacing: 2,
        textShadow: `0 0 40px ${color}88, 0 0 90px ${color}44`,
        opacity: ease(f, at, 10),
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {prefix}
      {txt}
      {suffix}
    </div>
  );
};

/** Vertical bar chart with labels. */
export const BarChart: React.FC<{
  bars: {label: string; value: number; display: string; color?: string; note?: string}[];
  max: number;
  at?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  stagger?: number;
}> = ({bars, max, at = 0, x = 360, y = 840, width = 1200, height = 520, stagger = 14}) => {
  const f = useCurrentFrame();
  const bw = width / bars.length;
  return (
    <div style={{position: 'absolute', left: x, top: y - height, width, height}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: 'rgba(239,231,214,0.35)'}} />
      {bars.map((b, i) => {
        const p = ease(f, at + i * stagger, 40);
        const h = (b.value / max) * (height - 90) * p;
        const col = b.color ?? C.gold;
        return (
          <div key={i} style={{position: 'absolute', left: i * bw + bw * 0.2, width: bw * 0.6, bottom: 0, height: height}}>
            <div style={{position: 'absolute', bottom: 0, width: '100%', height: h, background: `linear-gradient(180deg, ${col} 0%, ${col}55 100%)`, boxShadow: `0 0 30px ${col}66`}} />
            <div style={{position: 'absolute', bottom: h + 14, textAlign: 'center', fontFamily: F.display, fontWeight: 700, fontSize: 46, color: C.cream, whiteSpace: 'nowrap', marginLeft: '-20%', width: '140%', opacity: ease(f, at + i * stagger + 25, 15)}}>{b.display}</div>
            <div style={{position: 'absolute', top: height + 16, width: '100%', textAlign: 'center', fontFamily: F.mono, fontSize: 28, color: col}}>{b.label}</div>
            {b.note && <div style={{position: 'absolute', top: height + 56, width: '140%', left: '-20%', textAlign: 'center', fontFamily: F.body, fontSize: 19, color: 'rgba(239,231,214,0.6)'}}>{b.note}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** Line chart drawn progressively. points: [label, value]. */
export const LineChart: React.FC<{
  points: [string, number][];
  max: number;
  at?: number;
  dur?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color?: string;
  unit?: string;
}> = ({points, max, at = 0, dur = 90, x = 260, y = 230, width = 1400, height = 560, color = C.gold, unit = ''}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, dur);
  const pts = points.map(([, v], i) => [(i / (points.length - 1)) * width, height - (v / max) * height] as const);
  const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px},${py}`).join(' ');
  const area = `${d} L${width},${height} L0,${height} Z`;
  return (
    <div style={{position: 'absolute', left: x, top: y, width, height}}>
      <svg width={width} height={height + 60} style={{overflow: 'visible'}}>
        <defs>
          <linearGradient id="lcfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
          <clipPath id="lcclip">
            <rect x={0} y={-50} width={width * p} height={height + 100} />
          </clipPath>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={0} x2={width} y1={height - g * height} y2={height - g * height} stroke="rgba(239,231,214,0.12)" />
        ))}
        <g clipPath="url(#lcclip)">
          <path d={area} fill="url(#lcfill)" />
          <path d={d} fill="none" stroke={color} strokeWidth={5} style={{filter: `drop-shadow(0 0 10px ${color})`}} />
          {pts.map(([px, py], i) => (
            <g key={i}>
              <circle cx={px} cy={py} r={8} fill={C.night} stroke={color} strokeWidth={3} />
              <text x={px} y={py - 22} textAnchor="middle" fontFamily={F.display} fontSize={30} fill={C.cream}>
                {points[i][1]}
                {unit}
              </text>
            </g>
          ))}
        </g>
        {points.map(([l], i) => (
          <text key={l} x={(i / (points.length - 1)) * width} y={height + 44} textAnchor="middle" fontFamily={F.mono} fontSize={24} fill="rgba(239,231,214,0.65)">
            {l}
          </text>
        ))}
      </svg>
    </div>
  );
};

/** Horizontal timeline ribbon. */
export const Timeline: React.FC<{items: {label: string; sub: string; at: number; color?: string}[]; y?: number; x0?: number; x1?: number; at?: number}> = ({
  items,
  y = 540,
  x0 = 160,
  x1 = 1760,
  at = 0,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 40);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080}}>
      <div style={{position: 'absolute', left: x0, top: y, width: (x1 - x0) * p, height: 3, background: `linear-gradient(90deg, ${C.gold}, ${C.violet})`, boxShadow: `0 0 16px ${C.gold}`}} />
      {items.map((it, i) => {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / items.length;
        const s = pop(f, it.at);
        const col = it.color ?? C.gold;
        const up = i % 2 === 0;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, s * 1.5)}}>
            <div style={{position: 'absolute', left: -12, top: -10, width: 24, height: 24, borderRadius: '50%', background: col, boxShadow: `0 0 20px ${col}`, transform: `scale(${s})`}} />
            <div style={{position: 'absolute', left: -1, top: up ? -90 : 14, width: 2, height: 76, background: `${col}88`}} />
            <div style={{position: 'absolute', width: 340, left: -170, top: up ? -200 : 100, textAlign: 'center', transform: `translateY(${(1 - s) * (up ? 20 : -20)}px)`}}>
              <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 40, color: C.cream}}>{it.label}</div>
              <div style={{fontFamily: F.body, fontSize: 23, color: col, marginTop: 4, lineHeight: 1.25}}>{it.sub}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
