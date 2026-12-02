import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import geo from '../data/geo.json';
import {C, F} from '../lib/theme';
import {ease, easeInOut, lerp, pop} from '../lib/anim';

type GeoMap = {name: string; countries: {name: string; d: string; hl: boolean}[]; cities: Record<string, [number, number]>};
const MAPS = geo as unknown as Record<string, GeoMap>;

export type Pin = {city: string; label: string; sub?: string; at: number; color?: string; side?: 'left' | 'right'};
export type Route = {from: string; to: string; at: number; dur?: number; color?: string; dashed?: boolean};

/**
 * Animated SVG map. Camera moves between keyframes [frame, cx, cy, zoom].
 * `highlight` countries draw their outline progressively with a glow.
 */
export const MapView: React.FC<{
  map: 'russia' | 'europe' | 'world';
  camera?: [number, number, number, number][];
  highlight?: string[];
  highlightColor?: string;
  pins?: Pin[];
  routes?: Route[];
  drawStart?: number;
  pulse?: {country: string; at: number; color: string}[];
}> = ({map, camera = [[0, 960, 540, 1]], highlight = [], highlightColor = C.gold, pins = [], routes = [], drawStart = 0, pulse = []}) => {
  const f = useCurrentFrame();
  const m = MAPS[map];
  // camera interpolation
  let cam = camera[0];
  for (let i = 0; i < camera.length - 1; i++) {
    const [f0, x0, y0, z0] = camera[i];
    const [f1, x1, y1, z1] = camera[i + 1];
    if (f >= f0) {
      const t = easeInOut(f, f0, f1 - f0);
      cam = [f, lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t)];
    }
  }
  const [, cx, cy, z] = cam;
  const draw = ease(f, drawStart, 70);
  const pt = (k: string) => m.cities[k] ?? [0, 0];

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{width: '100%', height: '100%'}}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}>
          {m.countries.map((c, i) => {
            const isHl = highlight.includes(c.name);
            const pu = pulse.find((p) => p.country === c.name);
            const pulseA = pu ? ease(f, pu.at, 20) * (0.35 + 0.25 * Math.sin((f - pu.at) / 6)) : 0;
            return (
              <path
                key={i}
                d={c.d}
                fill={pu && f >= pu.at ? pu.color : isHl ? `${highlightColor}` : '#16213f'}
                fillOpacity={pu && f >= pu.at ? pulseA : isHl ? 0.12 * draw : 0.55}
                stroke={isHl ? highlightColor : '#33406b'}
                strokeWidth={(isHl ? 2.2 : 0.8) / z}
                strokeOpacity={isHl ? 1 : 0.7}
                pathLength={isHl ? 1 : undefined}
                strokeDasharray={isHl ? 1 : undefined}
                strokeDashoffset={isHl ? 1 - draw : undefined}
                filter={isHl ? 'url(#glow)' : undefined}
              />
            );
          })}
          {routes.map((r, i) => {
            const [x1, y1] = pt(r.from);
            const [x2, y2] = pt(r.to);
            const mx = (x1 + x2) / 2;
            const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.25;
            const p = ease(f, r.at, r.dur ?? 40);
            const col = r.color ?? C.goldLight;
            return (
              <g key={i} opacity={p > 0 ? 1 : 0}>
                <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={col} strokeWidth={3 / z} pathLength={1} strokeDasharray={r.dashed ? '0.01 0.01' : 1} strokeDashoffset={r.dashed ? 0 : 1 - p} opacity={r.dashed ? p : 0.95} filter="url(#glow)" />
              </g>
            );
          })}
          {pins.map((p, i) => {
            const [x, y] = pt(p.city);
            const s = pop(f, p.at);
            const col = p.color ?? C.gold;
            const ring = ((f - p.at) % 45) / 45;
            const side = p.side ?? 'right';
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${1 / z})`} opacity={f >= p.at ? 1 : 0}>
                <circle r={40 * ring} fill="none" stroke={col} strokeWidth={2} opacity={1 - ring} />
                <circle r={9 * s} fill={col} filter="url(#glow)" />
                <g opacity={Math.min(1, s)} transform={`translate(${side === 'right' ? 22 : -22} 0)`}>
                  <text x={0} y={-4} textAnchor={side === 'right' ? 'start' : 'end'} fontFamily={F.display} fontWeight={600} fontSize={40} fill={C.cream} style={{letterSpacing: 2}}>
                    {p.label}
                  </text>
                  {p.sub && (
                    <text x={0} y={34} textAnchor={side === 'right' ? 'start' : 'end'} fontFamily={F.mono} fontSize={26} fill={col}>
                      {p.sub}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
