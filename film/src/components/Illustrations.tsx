import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {rand} from '../lib/anim';

/**
 * Vector illustrations used where an archival photograph is not (yet) available.
 * They are always labelled "ИЛЛЮСТРАЦИЯ" on screen so they are never mistaken for photos.
 */

export const IllustrationLabel: React.FC<{text?: string}> = ({text = 'ИЛЛЮСТРАЦИЯ'}) => (
  <div style={{position: 'absolute', right: 60, bottom: 40, fontFamily: F.mono, fontSize: 17, color: 'rgba(239,231,214,0.6)', letterSpacing: 2}}>{text}</div>
);

export const StadiumIllustration: React.FC<{frozen?: number; lights?: number; crowd?: boolean}> = ({frozen = 0, lights = 1, crowd = true}) => {
  const f = useCurrentFrame();
  const pitchCol = frozen > 0.5 ? '#2a4a5a' : '#0f3a26';
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #050914 0%, #0b1633 55%, #081022 100%)'}}>
      <svg viewBox="0 0 1920 1080" style={{width: '100%', height: '100%'}}>
        <defs>
          <radialGradient id="flood" cx="50%" cy="0%" r="80%">
            <stop offset="0%" stopColor="#dfe9ff" stopOpacity={0.55 * lights} />
            <stop offset="100%" stopColor="#dfe9ff" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pitchCol} />
            <stop offset="100%" stopColor={frozen > 0.5 ? '#3d6a80' : '#18603c'} />
          </linearGradient>
        </defs>
        {/* far stand */}
        <polygon points="160,300 1760,300 1640,470 280,470" fill="#101a3a" />
        {new Array(9).fill(0).map((_, i) => (
          <line key={i} x1={175 + i * 13} y1={315 + i * 18} x2={1745 - i * 13} y2={315 + i * 18} stroke="#1d2b5a" strokeWidth={3} />
        ))}
        <polygon points="120,240 1800,240 1760,300 160,300" fill="#0a1128" stroke={C.chelsea} strokeWidth={3} />
        <text x={960} y={282} textAnchor="middle" fontFamily={F.display} fontSize={36} fill="#9fc0ff" letterSpacing={20}>
          STAMFORD BRIDGE
        </text>
        {/* side stands */}
        <polygon points="0,380 280,470 60,1080 0,1080" fill="#0c1530" />
        <polygon points="1920,380 1640,470 1860,1080 1920,1080" fill="#0c1530" />
        {/* pitch */}
        <polygon points="280,470 1640,470 1860,1080 60,1080" fill="url(#pitch)" />
        {new Array(8).fill(0).map((_, i) => {
          const y0 = 470 + ((1080 - 470) * i) / 8;
          const y1 = 470 + ((1080 - 470) * (i + 1)) / 8;
          const xl0 = 280 - (220 * (y0 - 470)) / 610;
          const xl1 = 280 - (220 * (y1 - 470)) / 610;
          return i % 2 ? <polygon key={i} points={`${xl0},${y0} ${1920 - xl0},${y0} ${1920 - xl1},${y1} ${xl1},${y1}`} fill="rgba(255,255,255,0.035)" /> : null;
        })}
        <g fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3}>
          <polygon points="330,490 1590,490 1780,1060 140,1060" />
          <line x1={960} y1={490} x2={960} y2={1060} />
          <ellipse cx={960} cy={720} rx={190} ry={70} />
        </g>
        {/* crowd */}
        {crowd &&
          new Array(260).fill(0).map((_, i) => {
            const x = 190 + rand(i) * 1540;
            const y = 310 + rand(i + 7) * 150;
            const on = Math.sin(f / 6 + i) > 0.6;
            return <circle key={i} cx={x} cy={y} r={3} fill={on ? '#ffffff' : i % 3 ? '#3a5bd0' : '#cfd8ff'} opacity={0.6} />;
          })}
        {/* floodlight towers */}
        {[220, 1700].map((x) => (
          <g key={x}>
            <line x1={x} y1={40} x2={x} y2={300} stroke="#2a3558" strokeWidth={8} />
            <rect x={x - 70} y={20} width={140} height={46} fill="#eef4ff" opacity={0.85 * lights} />
            <circle cx={x} cy={43} r={130} fill="#dfe9ff" opacity={0.18 * lights} />
          </g>
        ))}
        <rect x={0} y={0} width={1920} height={1080} fill="url(#flood)" />
        {frozen > 0 && <rect x={0} y={0} width={1920} height={1080} fill="#8fdcff" opacity={0.12 * frozen} />}
      </svg>
      <IllustrationLabel />
    </AbsoluteFill>
  );
};

export const CourthouseIllustration: React.FC = () => {
  const f = useCurrentFrame();
  const windows = (x: number, y: number, n: number, w: number, h: number, gap: number) =>
    new Array(n).fill(0).map((_, i) => (
      <path key={i} d={`M${x + i * (w + gap)},${y + h} L${x + i * (w + gap)},${y + w / 2} Q${x + i * (w + gap) + w / 2},${y - w / 3} ${x + i * (w + gap) + w},${y + w / 2} L${x + i * (w + gap) + w},${y + h} Z`} fill={`rgba(246,213,139,${0.18 + 0.12 * Math.sin(f / 30 + i)})`} stroke="#6b5a3a" strokeWidth={2} />
    ));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0a0f22 0%, #141a33 60%, #07090f 100%)'}}>
      <svg viewBox="0 0 1920 1080" style={{width: '100%', height: '100%', transform: `scale(${1.05 + f * 0.0003})`}}>
        <g fill="#1a1f33" stroke="#3a4266" strokeWidth={2}>
          <rect x={260} y={420} width={1400} height={560} />
          <polygon points="760,420 960,170 1160,420" />
          <rect x={300} y={240} width={150} height={740} />
          <polygon points="300,240 375,90 450,240" />
          <rect x={1470} y={240} width={150} height={740} />
          <polygon points="1470,240 1545,90 1620,240" />
          <rect x={880} y={140} width={80} height={60} />
        </g>
        <path d="M840,980 L840,700 Q960,560 1080,700 L1080,980 Z" fill="#05060b" stroke={C.gold} strokeWidth={3} />
        {windows(500, 480, 8, 70, 140, 82)}
        {windows(500, 740, 3, 70, 160, 82)}
        {windows(1140, 740, 3, 70, 160, 82)}
        {windows(320, 300, 1, 110, 160, 0)}
        {windows(1490, 300, 1, 110, 160, 0)}
        <circle cx={960} cy={330} r={46} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.7} />
        <rect x={0} y={980} width={1920} height={100} fill="#05060b" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 50% at 50% 40%, transparent 30%, rgba(0,0,0,0.65) 100%)'}} />
      <IllustrationLabel text="ИЛЛЮСТРАЦИЯ · Королевские суды, Лондон" />
    </AbsoluteFill>
  );
};

/** Graphic dossier portrait: silhouette + data, clearly not a photograph. */
export const PortraitCard: React.FC<{x?: number; y?: number; scale?: number; caption?: string; years?: string}> = ({x = 1300, y = 540, scale = 1, caption = 'РОМАН АБРАМОВИЧ', years = 'род. 1966, Саратов'}) => {
  const f = useCurrentFrame();
  const scan = (f * 6) % 760;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${scale})`, width: 620, height: 780, background: 'linear-gradient(160deg, #141b36 0%, #0a0d1c 100%)', border: `2px solid ${C.gold}88`, boxShadow: `0 30px 90px rgba(0,0,0,0.7), 0 0 40px ${C.gold}22`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${C.gold}14 1px, transparent 1px), linear-gradient(90deg, ${C.gold}14 1px, transparent 1px)`, backgroundSize: '40px 40px'}} />
      <svg viewBox="0 0 620 640" style={{position: 'absolute', left: 0, top: 30, width: 620, height: 640}}>
        <defs>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={C.goldLight} stopOpacity={0.9} />
            <stop offset="35%" stopColor="#1a2140" stopOpacity={1} />
            <stop offset="100%" stopColor="#0d1124" stopOpacity={1} />
          </linearGradient>
        </defs>
        <path d="M310 90 C390 90 425 150 422 225 C420 290 395 345 350 372 L352 410 C450 430 540 470 575 560 L590 640 L30 640 L45 560 C80 470 170 430 268 410 L270 372 C225 345 200 290 198 225 C195 150 230 90 310 90 Z" fill="url(#rim)" stroke={C.gold} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: scan, height: 2, background: `linear-gradient(90deg, transparent, ${C.goldLight}, transparent)`, opacity: 0.6}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '22px 28px', background: 'rgba(5,7,14,0.85)', borderTop: `1px solid ${C.gold}66`}}>
        <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 44, color: C.cream, letterSpacing: 3}}>{caption}</div>
        <div style={{fontFamily: F.mono, fontSize: 20, color: C.gold}}>{years}</div>
      </div>
      <div style={{position: 'absolute', left: 20, top: 16, fontFamily: F.mono, fontSize: 16, color: 'rgba(239,231,214,0.55)', letterSpacing: 2}}>ГРАФИЧЕСКИЙ ПОРТРЕТ · НЕ ФОТО</div>
    </div>
  );
};
