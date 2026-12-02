import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {ease, pop} from '../lib/anim';

/** Large headline revealed word by word through a rising mask. */
export const KineticTitle: React.FC<{
  text: string;
  start?: number;
  size?: number;
  color?: string;
  stagger?: number;
  font?: string;
  weight?: number;
  align?: 'left' | 'center' | 'right';
  glow?: string;
  letterSpacing?: number;
  style?: React.CSSProperties;
}> = ({text, start = 0, size = 110, color = C.cream, stagger = 4, font = F.display, weight = 700, align = 'center', glow, letterSpacing = 2, style}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{fontFamily: font, fontSize: size, fontWeight: weight, color, lineHeight: 1.05, textAlign: align, letterSpacing, textTransform: 'uppercase', ...style}}>
      {words.map((w, i) => {
        const p = ease(f, start + i * stagger, 18);
        return (
          <span key={i} style={{display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', paddingBottom: '0.08em', marginRight: '0.25em'}}>
            <span
              style={{
                display: 'inline-block',
                transform: `translateY(${(1 - p) * 110}%)`,
                opacity: p,
                textShadow: glow ? `0 0 30px ${glow}, 0 0 60px ${glow}` : undefined,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small uppercase label with a gold rule. */
export const Kicker: React.FC<{text: string; start?: number; color?: string; style?: React.CSSProperties}> = ({text, start = 0, color = C.gold, style}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: p, ...style}}>
      <div style={{width: 80 * p, height: 2, background: color, boxShadow: `0 0 12px ${color}`}} />
      <div style={{fontFamily: F.display, fontSize: 30, letterSpacing: 8, color, fontWeight: 500, textTransform: 'uppercase'}}>{text}</div>
    </div>
  );
};

/** Date / place chip. */
export const Chip: React.FC<{text: string; start?: number; color?: string; style?: React.CSSProperties; size?: number}> = ({
  text,
  start = 0,
  color = C.gold,
  style,
  size = 30,
}) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <div
      style={{
        display: 'inline-block',
        transform: `scale(${0.6 + 0.4 * s})`,
        opacity: Math.min(1, s * 1.4),
        border: `1.5px solid ${color}`,
        color,
        padding: `${size * 0.25}px ${size * 0.6}px`,
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: 2,
        background: 'rgba(5,7,14,0.65)',
        boxShadow: `0 0 18px ${color}55, inset 0 0 12px ${color}22`,
        borderRadius: 4,
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Typewriter text (for documents). */
export const Typewriter: React.FC<{text: string; start?: number; cps?: number; style?: React.CSSProperties; cursor?: boolean}> = ({
  text,
  start = 0,
  cps = 40,
  style,
  cursor = true,
}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor(((f - start) / 30) * cps));
  const shown = text.slice(0, n);
  const blink = Math.floor(f / 15) % 2 === 0;
  return (
    <div style={{whiteSpace: 'pre-wrap', ...style}}>
      {shown}
      {cursor && n < text.length && blink ? '▍' : ''}
    </div>
  );
};

/** Source / attribution line, always visible on factual graphics. */
export const SourceTag: React.FC<{text: string; start?: number; style?: React.CSSProperties}> = ({text, start = 10, style}) => {
  const f = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        bottom: 56,
        fontFamily: F.mono,
        fontSize: 20,
        color: 'rgba(239,231,214,0.62)',
        letterSpacing: 1,
        opacity: ease(f, start, 20),
        ...style,
      }}
    >
      {text}
    </div>
  );
};

/** Lower third with name + description. */
export const LowerThird: React.FC<{title: string; subtitle?: string; start?: number; style?: React.CSSProperties}> = ({title, subtitle, start = 10, style}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const p2 = ease(f, start + 8, 22);
  return (
    <div style={{position: 'absolute', left: 110, bottom: 150, ...style}}>
      <div style={{height: 3, width: 520 * p, background: `linear-gradient(90deg, ${C.gold}, transparent)`, marginBottom: 14}} />
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 64, color: C.cream, letterSpacing: 3, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>{title}</div>
      {subtitle && (
        <div style={{fontFamily: F.body, fontSize: 28, color: C.goldLight, opacity: p2, marginTop: 6, transform: `translateX(${(1 - p2) * -30}px)`}}>{subtitle}</div>
      )}
    </div>
  );
};
