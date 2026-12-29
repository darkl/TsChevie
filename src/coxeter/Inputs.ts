import type { Word } from './Coxeter.js';

/** Check the record boundary before reading or snapshotting optional allowances. */
export function checkOptions<T>(options: T, label: string): void {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new RangeError('Expected ' + label + ' option record');
  }
}

/** Guard before Array.from, which otherwise reads numbers and plain records
 * as empty inputs. Leave range and sparse-hole checks to the relevant domain. */
export function requireIndices(indices: readonly number[], label: string): void {
  if (!Array.isArray(indices) && (!ArrayBuffer.isView(indices) || !('length' in indices))) {
    throw new RangeError(label + ' requires an array of indices');
  }
}

/** Keep an ordered input across an asynchronous module load. */
export function snapshotIndices(indices: readonly number[], label: string): readonly number[] {
  requireIndices(indices, label);
  return Object.freeze(Array.from(indices));
}

/** Snapshot a word, visiting sparse-array holes before any action. */
export function checkedWord(word: Word, rank: number, label: string = 'A Weyl word'): Word {
  requireIndices(word, label);
  return Object.freeze(
    Array.from(word, (s) => {
      if (!Number.isSafeInteger(s) || s < 0 || s >= rank) {
        throw new RangeError(label + ' requires valid ambient simple-generator indices');
      }
      return s;
    }),
  );
}

/** Canonical shortlex order, using generator indices rather than their printed digits. */
export function compareWords(a: Word, b: Word): number {
  if (a.length !== b.length) {
    return a.length - b.length;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return a[i] - b[i];
    }
  }
  return 0;
}
