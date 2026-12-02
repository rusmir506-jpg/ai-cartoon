import React from 'react';
import {C} from '../lib/theme';

/** Line-art icons drawn in a 200×200 box. `draw` (0..1) animates the stroke. */
type P = {size?: number; color?: string; draw?: number; stroke?: number; style?: React.CSSProperties; fill?: string};

const Wrap: React.FC<P & {children: React.ReactNode}> = ({size = 200, color = C.gold, draw = 1, stroke = 5, style, fill = 'none', children}) => (
  <svg viewBox="0 0 200 200" width={size} height={size} style={{overflow: 'visible', filter: `drop-shadow(0 0 8px ${color}88)`, ...style}}>
    <g fill={fill} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      {React.Children.map(children, (ch) =>
        React.isValidElement(ch) ? React.cloneElement(ch as React.ReactElement<any>, {pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw}) : ch,
      )}
    </g>
  </svg>
);

export const Derrick: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 15 L55 185 M100 15 L145 185 M70 130 L130 130 M78 95 L122 95 M86 60 L114 60 M55 185 L145 185 M70 130 L122 95 M130 130 L78 95" />
    <path d="M100 15 L100 5" />
  </Wrap>
);
export const Pumpjack: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M20 180 L180 180 M70 180 L95 95 L120 180 M30 80 L170 110 M30 80 Q18 95 28 120 L40 180 M160 108 L160 150 M140 150 L180 150 M150 150 L150 180 M170 150 L170 180" />
  </Wrap>
);
export const Trophy: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M60 25 L140 25 L135 90 Q100 125 65 90 Z M60 40 Q20 40 30 75 Q40 95 65 90 M140 40 Q180 40 170 75 Q160 95 135 90 M100 112 L100 150 M70 150 L130 150 L135 175 L65 175 Z" />
  </Wrap>
);
export const Yacht: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M5 130 L195 130 L170 160 L25 160 Z M35 130 L45 105 L160 105 L175 130 M60 105 L68 85 L140 85 L150 105 M85 85 L90 68 L125 68 L130 85" />
  </Wrap>
);
export const Gavel: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M60 40 L110 90 M45 55 L95 105 M60 40 L45 55 M110 90 L95 105 M78 72 L160 154 M150 164 L170 144 M30 185 L110 185 M45 185 L45 170 L95 170 L95 185" />
  </Wrap>
);
export const Lock: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M45 90 L155 90 L155 180 L45 180 Z M70 90 L70 60 Q70 25 100 25 Q130 25 130 60 L130 90 M100 125 L100 150" />
  </Wrap>
);
export const Snowflake: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 10 L100 190 M22 55 L178 145 M22 145 L178 55 M100 40 L85 25 M100 40 L115 25 M100 160 L85 175 M100 160 L115 175 M48 70 L30 75 M48 70 L43 52 M152 130 L170 125 M152 130 L157 148 M48 130 L43 148 M48 130 L30 125 M152 70 L157 52 M152 70 L170 75" />
  </Wrap>
);
export const Duck: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M40 120 Q40 170 100 170 Q165 170 165 120 Q165 95 135 100 Q140 50 105 45 Q70 45 75 85 Q50 85 40 120 Z M75 70 L50 78 L72 85 M100 65 L100 66" />
  </Wrap>
);
export const Gear: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 20 L112 45 L140 35 L142 64 L170 72 L155 97 L175 118 L148 128 L150 157 L122 152 L110 178 L90 158 L65 172 L58 145 L30 140 L42 114 L22 95 L48 82 L45 55 L73 58 Z" />
    <circle cx={100} cy={100} r={28} />
  </Wrap>
);
export const Factory: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M15 180 L15 100 L60 75 L60 100 L105 75 L105 100 L150 75 L150 180 Z M160 180 L160 40 L182 40 L182 180 M10 180 L190 180 M40 130 L55 130 M85 130 L100 130 M120 130 L135 130" />
  </Wrap>
);
export const Scales: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 20 L100 175 M60 175 L140 175 M30 50 L170 50 M30 50 L10 110 L50 110 Z M170 50 L150 110 L190 110 Z M10 110 Q30 130 50 110 M150 110 Q170 130 190 110" />
  </Wrap>
);
export const Ball: React.FC<P> = (p) => (
  <Wrap {...p}>
    <circle cx={100} cy={100} r={80} />
    <path d="M100 65 L133 89 L120 128 L80 128 L67 89 Z M100 65 L100 22 M133 89 L174 76 M120 128 L145 162 M80 128 L55 162 M67 89 L26 76" />
  </Wrap>
);
export const Barrel: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M50 30 Q100 15 150 30 L150 170 Q100 185 50 170 Z M50 30 Q100 45 150 30 M50 75 Q100 90 150 75 M50 125 Q100 140 150 125" />
  </Wrap>
);
export const Bank: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M20 70 L100 25 L180 70 Z M30 70 L170 70 M45 80 L45 150 M80 80 L80 150 M120 80 L120 150 M155 80 L155 150 M25 160 L175 160 M15 178 L185 178" />
  </Wrap>
);
export const DocIcon: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M45 15 L125 15 L160 50 L160 185 L45 185 Z M125 15 L125 50 L160 50 M70 85 L135 85 M70 115 L135 115 M70 145 L115 145" />
  </Wrap>
);
export const Wrench: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M140 25 Q115 25 108 50 Q104 65 110 75 L35 150 Q25 165 40 175 Q55 182 65 168 L135 95 Q150 100 165 92 Q180 80 178 60 L158 75 L140 70 L135 50 L152 32 Q146 25 140 25 Z" />
  </Wrap>
);
export const Book: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 45 Q60 25 20 35 L20 165 Q60 155 100 175 Q140 155 180 165 L180 35 Q140 25 100 45 Z M100 45 L100 175" />
  </Wrap>
);
export const Star: React.FC<P> = (p) => (
  <Wrap {...p}>
    <path d="M100 20 L120 75 L178 77 L132 112 L148 168 L100 135 L52 168 L68 112 L22 77 L80 75 Z" />
  </Wrap>
);
export const Clock: React.FC<P & {hand?: number}> = ({hand = 0, ...p}) => (
  <svg viewBox="0 0 200 200" width={p.size ?? 200} height={p.size ?? 200} style={{overflow: 'visible', filter: `drop-shadow(0 0 8px ${(p.color ?? C.gold)}88)`, ...p.style}}>
    <g fill="none" stroke={p.color ?? C.gold} strokeWidth={p.stroke ?? 5} strokeLinecap="round">
      <circle cx={100} cy={100} r={80} />
      <line x1={100} y1={100} x2={100 + 55 * Math.sin(hand)} y2={100 - 55 * Math.cos(hand)} />
      <line x1={100} y1={100} x2={100 + 35 * Math.sin(hand / 12)} y2={100 - 35 * Math.cos(hand / 12)} />
    </g>
  </svg>
);

/** Ring of 12 stars (generic, used for "European Union" label). */
export const StarRing: React.FC<{size?: number; color?: string; progress?: number}> = ({size = 300, color = C.goldLight, progress = 1}) => (
  <svg viewBox="-110 -110 220 220" width={size} height={size} style={{filter: `drop-shadow(0 0 10px ${color})`}}>
    {new Array(12).fill(0).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      const vis = progress * 12 > i ? 1 : 0;
      return (
        <polygon
          key={i}
          transform={`translate(${Math.sin(a) * 80} ${-Math.cos(a) * 80}) scale(0.9)`}
          points="0,-10 2.9,-3.1 9.5,-3.1 4.3,1.6 6.2,8.1 0,4.2 -6.2,8.1 -4.3,1.6 -9.5,-3.1 -2.9,-3.1"
          fill={color}
          opacity={vis}
        />
      );
    })}
  </svg>
);
