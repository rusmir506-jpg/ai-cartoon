import React, {createContext, useContext} from 'react';
import words from '../data/words.json';

export type Word = {w: string; s: number; e: number};
type WordsFile = Record<string, Word[]>;
const WORDS = words as unknown as WordsFile;

export type SceneInfo = {segId: string; dur: number; voOffset: number; voDur: number};
const Ctx = createContext<SceneInfo>({segId: '', dur: 300, voOffset: 0, voDur: 10});

export const SceneProvider: React.FC<{info: SceneInfo; children: React.ReactNode}> = ({info, children}) => <Ctx.Provider value={info}>{children}</Ctx.Provider>;

export const useScene = () => useContext(Ctx);

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/g, '');

/**
 * Frame (relative to the scene start) at which the narrator says a word beginning with `prefix`.
 * Uses Whisper word timestamps of the voice-over (src/data/words.json).
 * Falls back to a fraction of the voice-over if the word is not found.
 */
export const useCue = (prefix: string, nth = 0, fallbackFrac = 0.5): number => {
  const {segId, voOffset, voDur} = useScene();
  const list = WORDS[segId] ?? [];
  const p = norm(prefix);
  let k = 0;
  for (const w of list) {
    if (norm(w.w).startsWith(p)) {
      if (k === nth) return Math.round(voOffset + w.s * 30);
      k++;
    }
  }
  return Math.round(voOffset + voDur * fallbackFrac * 30);
};

/** Frame at which the voice-over of this scene ends. */
export const useVoEnd = () => {
  const {voOffset, voDur} = useScene();
  return Math.round(voOffset + voDur * 30);
};
