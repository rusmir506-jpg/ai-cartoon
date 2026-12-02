import {Easing, interpolate, spring} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0→1 over [start, start+dur] frames with ease-out cubic. */
export const ease = (f: number, start: number, dur: number, easing = Easing.out(Easing.cubic)) =>
  interpolate(f, [start, start + dur], [0, 1], {...clamp, easing});

export const easeInOut = (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const pop = (f: number, start: number, fps = 30, damping = 14) =>
  spring({frame: f - start, fps, config: {damping, stiffness: 140, mass: 0.8}});

/** Fade in at the start and out at the end of a scene of `dur` frames. */
export const sceneFade = (f: number, dur: number, inF = 12, outF = 12) =>
  Math.min(ease(f, 0, inF), 1 - ease(f, dur - outF, outF, Easing.in(Easing.quad)));

/** Deterministic pseudo random. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const fmtInt = (n: number, sep = ' ') => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep);
