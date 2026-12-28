import type { Word } from './Coxeter.js';

/** Snapshot a word, visiting sparse-array holes before any action. */
export function checkedWord(word: Word, rank: number, label: string = 'A Weyl word'): Word {
  return Object.freeze(
    Array.from(word, (s) => {
      if (!Number.isSafeInteger(s) || s < 0 || s >= rank) {
        throw new RangeError(label + ' requires valid ambient simple-generator indices');
      }
      return s;
    }),
  );
}
