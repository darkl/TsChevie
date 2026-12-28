import { Coxeter, type Word } from '../../../coxeter/Coxeter.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import type { WeylCharacterTable } from '../Types.js';
import type { CosetFactor } from './Context.js';

/** Shared based embedding of a D fork involution in the signed B group. */
export interface DFrame {
  readonly standard: WeylCharacterTable;
  readonly toStandard: Word;
  readonly toOriginal: Word;
  readonly b: Coxeter;
  readonly bf: Word;
  embed(word: Word): Word;
}
/** Native relabeling taking a D4 transposition to the standard fork swap. */
function forkFrame(native: Word): Word {
  const r = native.map((_, i) => i);
  if (native[0] === 1 && native[1] === 0 && native.slice(2).every((s, i) => s === i + 2)) {
    return r;
  }
  if (native.length !== 4 || native[2] !== 2) {
    throw new RangeError('A twisted D provider requires a fork involution');
  }
  const moved = [0, 1, 3].filter((s) => native[s] !== s);
  if (moved.length !== 2 || native[moved[0]] !== moved[1] || native[moved[1]] !== moved[0]) {
    throw new RangeError('A twisted D4 provider requires a transposition');
  }
  r[moved[0]] = 0;
  r[moved[1]] = 1;
  r[[0, 1, 3].find((s) => !moved.includes(s))!] = 3;
  return r;
}

const frames = new WeakMap<CosetFactor, Map<string, Promise<DFrame>>>();
async function buildFrame(factor: CosetFactor, theta: Word): Promise<DFrame> {
  const frame = factor.algebra.group.cartantype[0][1],
    n = frame.length;
  // r maps original local generators to standard native D generators.
  const native = frame.map((s) => frame.indexOf(theta[s]));
  const r = forkFrame(native);
  const standard = await weylCharacterTable(new Coxeter('D', n));
  const sf = standard.group.cartantype[0][1];
  const toStandard = Array<number>(n),
    toOriginal = Array<number>(n);
  for (const [i, s] of frame.entries()) {
    toStandard[s] = sf[r[i]];
    toOriginal[sf[r[i]]] = s;
  }
  const b = new Coxeter('B', n),
    bf = b.cartantype[0][1];
  function embed(word: Word): Word {
    return word.flatMap((s) => {
      const i = sf.indexOf(s);
      if (i === 0) {
        return [bf[0], bf[1], bf[0]];
      }
      return [bf[i]];
    });
  }

  return Object.freeze({
    standard,
    toStandard: Object.freeze(toStandard),
    toOriginal: Object.freeze(toOriginal),
    b,
    bf,
    embed,
  });
}
/** Reuse the same fork transport in ordinary and generic matrices and tables. */
export function dFrame(factor: CosetFactor, theta: Word): Promise<DFrame> {
  let cache = frames.get(factor);
  if (cache === undefined) {
    cache = new Map<string, Promise<DFrame>>();
    frames.set(factor, cache);
  }
  const key = theta.join(','),
    previous = cache.get(key);
  if (previous !== undefined) {
    return previous;
  }
  const result = buildFrame(factor, theta);
  cache.set(key, result);
  return result;
}
