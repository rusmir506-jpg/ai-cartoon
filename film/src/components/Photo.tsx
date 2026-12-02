import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {useScene} from '../lib/scene';
import {C, F} from '../lib/theme';
import {ease, lerp} from '../lib/anim';
import credits from '../data/credits.json';
import {Backdrop} from './Atmosphere';
import {CourthouseIllustration, PortraitCard, StadiumIllustration} from './Illustrations';

type Credit = {file: string; title: string; author: string; license: string; url: string; date?: string};
const CREDITS = credits as Record<string, Credit>;

/**
 * Archival photograph with parallax: a blurred, darkened copy fills the frame (background layer)
 * while the sharp photo drifts slower in a framed "print". Credit + licence label always shown.
 * Image files are pre-processed by scripts/fetch_images.py (graded + blurred variants).
 */
export const ArchivePhoto: React.FC<{
  id: string;
  from?: [number, number, number]; // x, y, scale at start
  to?: [number, number, number];
  frame?: 'full' | 'print';
  printWidth?: number;
  printX?: number;
  printY?: number;
  rotate?: number;
  showCredit?: boolean;
  label?: string;
  darken?: number;
  objectPosition?: string;
}> = ({id, from = [0, 0, 1.05], to = [0, 0, 1.15], frame = 'full', printWidth = 1100, printX = 960, printY = 520, rotate = 0, showCredit = true, label = 'АРХИВНОЕ ФОТО', darken = 0.35, objectPosition = '50% 35%'}) => {
  const f = useCurrentFrame();
  const {dur: durationInFrames} = useScene();
  const t = Math.min(1, f / Math.max(1, durationInFrames));
  const x = lerp(from[0], to[0], t);
  const y = lerp(from[1], to[1], t);
  const s = lerp(from[2], to[2], t);
  const c = CREDITS[id];
  if (!c) {
    // No licensed photo downloaded yet → clearly-labelled vector illustration.
    if (id.startsWith('stamford')) return <StadiumIllustration frozen={id === 'stamford_pitch' ? 1 : 0} lights={id === 'stamford_pitch' ? 0.4 : 1} crowd={id !== 'stamford_pitch'} />;
    if (id === 'royal_courts') return <CourthouseIllustration />;
    return (
      <AbsoluteFill>
        <Backdrop />
        <PortraitCard x={printX + x} y={printY + y} scale={(printWidth / 620) * s * (0.94 + 0.06 * ease(f, 0, 24))} />
      </AbsoluteFill>
    );
  }
  const sharp = staticFile(`images/${id}.jpg`);
  const blur = staticFile(`images/${id}_blur.jpg`);
  const appear = ease(f, 0, 24);

  return (
    <AbsoluteFill>
      {frame === 'full' ? (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Img src={sharp} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', objectPosition, transform: `translate(${x}px, ${y}px) scale(${s})`}} />
          <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(4,5,10,${darken * 0.6}) 0%, rgba(4,5,10,${darken}) 60%, rgba(4,5,10,${darken + 0.35}) 100%)`}} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Img src={blur} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${-x * 0.4}px, ${-y * 0.4}px) scale(${1.15 + (s - 1) * 0.5})`, opacity: 0.55}} />
          <AbsoluteFill style={{background: 'rgba(4,5,10,0.45)'}} />
          <div
            style={{
              position: 'absolute',
              left: printX - printWidth / 2 + x,
              top: printY + y,
              width: printWidth,
              transform: `translateY(-50%) rotate(${rotate}deg) scale(${0.94 + 0.06 * appear + (s - 1) * 0.4})`,
              opacity: appear,
              padding: 14,
              background: '#f3ecdc',
              boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)',
            }}
          >
            <Img src={sharp} style={{width: '100%', display: 'block', filter: 'contrast(1.05)'}} />
          </div>
        </AbsoluteFill>
      )}
      {showCredit && c && (
        <div style={{position: 'absolute', right: 60, bottom: 40, textAlign: 'right', fontFamily: F.mono, fontSize: 17, color: 'rgba(239,231,214,0.7)', opacity: ease(f, 10, 20), maxWidth: 900}}>
          <span style={{color: C.gold, letterSpacing: 2}}>{label}</span>
          {c.date ? ` · ${c.date}` : ''}
          <br />
          {c.author} · {c.license} · Wikimedia Commons
        </div>
      )}
    </AbsoluteFill>
  );
};
