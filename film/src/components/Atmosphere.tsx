import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C} from '../lib/theme';
import {rand} from '../lib/anim';

/** Deep gradient background with a slowly breathing colour glow. */
export const Backdrop: React.FC<{tint?: string; tint2?: string; intensity?: number}> = ({
  tint = C.purple,
  tint2 = C.blue,
  intensity = 1,
}) => {
  const f = useCurrentFrame();
  const x = 30 + Math.sin(f / 140) * 12;
  const y = 40 + Math.cos(f / 170) * 10;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 60% at ${x}% ${y}%, ${tint}${alpha(0.55 * intensity)} 0%, transparent 70%),
          radial-gradient(ellipse 60% 70% at ${100 - x}% ${100 - y}%, ${tint2}${alpha(0.6 * intensity)} 0%, transparent 70%),
          linear-gradient(180deg, ${C.night} 0%, ${C.black} 100%)`,
      }}
    />
  );
};

const alpha = (a: number) =>
  Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0');

/** Film grain from pre-rendered noise tiles, re-positioned each frame. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.07}) => {
  const f = useCurrentFrame();
  const i = Math.floor(f / 2) % 6;
  const ox = Math.floor(rand(f) * 512);
  const oy = Math.floor(rand(f + 99) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`textures/grain${i}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        opacity,
        mixBlendMode: 'overlay',
        pointerEvents: 'none',
      }}
    />
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 50%, transparent 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

/** Drifting gold dust / bokeh particles. */
export const Dust: React.FC<{count?: number; color?: string; speed?: number; seed?: number}> = ({
  count = 40,
  color = C.goldLight,
  speed = 1,
  seed = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(count).fill(0).map((_, i) => {
        const r = rand(i * 7 + seed);
        const size = 2 + rand(i * 3 + seed) * 6;
        const x = (rand(i + seed * 13) * 1920 + f * (0.15 + r * 0.5) * speed) % 2000 - 40;
        const y = (rand(i * 11 + seed) * 1080 - f * (0.1 + r * 0.35) * speed + 2000) % 1120 - 20;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (20 + r * 40) + i));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: color,
              opacity: (0.15 + r * 0.45) * tw,
              boxShadow: `0 0 ${size * 3}px ${color}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Diagonal light sweep, useful on titles. */
export const LightSweep: React.FC<{progress: number; color?: string; width?: number}> = ({
  progress,
  color = 'rgba(255,230,170,0.35)',
  width = 260,
}) => (
  <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen'}}>
    <div
      style={{
        position: 'absolute',
        top: -400,
        left: -600 + progress * 3200,
        width,
        height: 2000,
        transform: 'rotate(20deg)',
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
      }}
    />
  </AbsoluteFill>
);

/** Thin glowing grid that suggests data / documents. */
export const Grid: React.FC<{opacity?: number; size?: number; color?: string}> = ({
  opacity = 0.08,
  size = 80,
  color = C.violet,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
        backgroundPosition: `${(f * 0.3) % size}px ${(f * 0.2) % size}px`,
        maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 80%)',
      }}
    />
  );
};

/** Static image used as a full-frame plate. */
export const Plate: React.FC<{src: string; opacity?: number}> = ({src, opacity = 1}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity}} />
);
