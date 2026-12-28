import type { Word } from '../../coxeter/Coxeter.js';

/** Snapshot a word, visiting sparse-array holes before any action. */
export function checkedWord(word: Word, rank: number): Word {
  return Object.freeze(
    Array.from(word, (s) => {
      if (!Number.isSafeInteger(s) || s < 0 || s >= rank) {
        throw new RangeError('A Weyl word requires valid ambient simple-generator indices');
      }
      return s;
    }),
  );
}
