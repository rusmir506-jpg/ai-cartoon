import React from 'react';
import {staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../lib/theme';
import {ease, pop} from '../lib/anim';

/**
 * Newspaper-style card. Mastheads are generic (no real newspaper branding is imitated);
 * headlines paraphrase real reporting and always carry a "source" line.
 */
export const NewsClip: React.FC<{
  kicker: string;
  headline: string;
  deck?: string;
  source: string;
  date: string;
  x: number;
  y: number;
  width?: number;
  rotate?: number;
  at?: number;
  scale?: number;
  dark?: boolean;
}> = ({kicker, headline, deck, source, date, x, y, width = 760, rotate = 0, at = 0, scale = 1, dark = false}) => {
  const f = useCurrentFrame();
  const s = pop(f, at, 30, 16);
  const drift = (f - at) * 0.04;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) rotate(${rotate + drift * 0.05}deg) scale(${scale * (1.25 - 0.25 * s)})`,
        opacity: Math.min(1, s * 1.5),
        background: dark ? '#141824' : `url(${staticFile('textures/paper.jpg')}) center/cover`,
        color: dark ? C.cream : C.ink,
        padding: '26px 34px 22px',
        boxShadow: '0 25px 70px rgba(0,0,0,0.65)',
      }}
    >
      <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: `3px double ${dark ? C.grey : C.ink}`, paddingBottom: 8, marginBottom: 14, fontFamily: F.news, fontSize: 20, letterSpacing: 3, textTransform: 'uppercase'}}>
        <span>{kicker}</span>
        <span>{date}</span>
      </div>
      <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 50, lineHeight: 1.08}}>{headline}</div>
      {deck && <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 25, marginTop: 12, lineHeight: 1.3, opacity: 0.85}}>{deck}</div>}
      <div style={{marginTop: 16, fontFamily: F.mono, fontSize: 17, opacity: 0.7}}>По материалам: {source}</div>
    </div>
  );
};

/** Official-document style card (paraphrase / short quote with attribution). */
export const DocCard: React.FC<{
  header: string;
  title: string;
  lines: string[];
  source: string;
  x?: number;
  y?: number;
  width?: number;
  at?: number;
  rotate?: number;
  accent?: string;
  lineStagger?: number;
}> = ({header, title, lines, source, x = 960, y = 540, width = 1000, at = 0, rotate = 0, accent = C.gold, lineStagger = 12}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 22);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) translateY(${(1 - p) * 60}px) rotate(${rotate}deg)`,
        opacity: p,
        background: 'linear-gradient(180deg, #f4f1ea 0%, #e6e1d6 100%)',
        color: '#151820',
        padding: '34px 46px 30px',
        boxShadow: '0 30px 90px rgba(0,0,0,0.7)',
        borderTop: `10px solid ${accent}`,
      }}
    >
      <div style={{fontFamily: F.mono, fontSize: 19, letterSpacing: 3, color: '#545a6a', textTransform: 'uppercase'}}>{header}</div>
      <div style={{fontFamily: F.display, fontWeight: 700, fontSize: 46, marginTop: 10, marginBottom: 18, lineHeight: 1.1, textTransform: 'uppercase'}}>{title}</div>
      {lines.map((l, i) => {
        const q = ease(f, at + 14 + i * lineStagger, 16);
        return (
          <div key={i} style={{fontFamily: F.body, fontSize: 27, lineHeight: 1.4, opacity: q, transform: `translateX(${(1 - q) * 20}px)`, display: 'flex', gap: 14, marginBottom: 6}}>
            <span style={{color: accent, fontWeight: 700}}>▪</span>
            <span>{l}</span>
          </div>
        );
      })}
      <div style={{marginTop: 18, paddingTop: 12, borderTop: '1px solid #b9b3a5', fontFamily: F.mono, fontSize: 17, color: '#545a6a'}}>Источник: {source}</div>
    </div>
  );
};

/** Rubber stamp slamming onto the frame. */
export const Stamp: React.FC<{text: string; at: number; x: number; y: number; color?: string; rotate?: number; size?: number}> = ({
  text,
  at,
  x,
  y,
  color = C.red,
  rotate = -12,
  size = 72,
}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const s = pop(f, at, 30, 11);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${2.2 - 1.2 * s})`,
        opacity: Math.min(0.92, s * 2),
        border: `6px solid ${color}`,
        color,
        padding: '10px 30px',
        fontFamily: F.display,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: 6,
        textTransform: 'uppercase',
        borderRadius: 8,
        mixBlendMode: 'normal',
        textShadow: `0 0 20px ${color}66`,
        background: 'rgba(0,0,0,0.15)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Quote card with attribution. */
export const QuoteCard: React.FC<{quote: string; who: string; at?: number; x?: number; y?: number; width?: number; accent?: string; size?: number}> = ({
  quote,
  who,
  at = 0,
  x = 960,
  y = 540,
  width = 1300,
  accent = C.gold,
  size = 52,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 24);
  return (
    <div style={{position: 'absolute', left: x, top: y, width, transform: `translate(-50%, -50%)`, opacity: p}}>
      <div style={{fontFamily: F.serif, fontSize: 160, color: accent, lineHeight: 0.6, height: 70, opacity: 0.8}}>“</div>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: size, color: C.cream, lineHeight: 1.25, transform: `translateY(${(1 - p) * 20}px)`}}>{quote}</div>
      <div style={{marginTop: 26, fontFamily: F.mono, fontSize: 24, color: accent, opacity: ease(f, at + 15, 20)}}>— {who}</div>
    </div>
  );
};
