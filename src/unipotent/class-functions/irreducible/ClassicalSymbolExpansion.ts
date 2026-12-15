import { Rational } from '../../../algebra/Rational.js';
import {
  bipartitions,
  type Bipartition,
  type SymbolRows,
} from '../../classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../../classical/characters/SignedCharacters.js';
import { partitionCentralizer } from '../../classical/characters/SymmetricCharacters.js';
import { symbolBipartition } from '../../levi/shared/ClassicalLeviCharacters.js';
import type { EvenTorusCycle } from './even-symplectic/EvenMixedPositions.js';

interface FourierColumn {
  readonly h: number;
  readonly pair: Bipartition;
  readonly weight: Rational;
}

/** Waldspurger §2.1. Keep both orders of the even symbol, including at defect zero. */
export function* symbolFourier(
  rows: SymbolRows,
  ordered: boolean,
  budget: number,
): Generator<FourierColumn, void, undefined> {
  // Work in the supplied ordered frame. ClassicalSymbol normalizes shifts
  // and can swap the rows, which would change the extension label.
  const singles = rows
    .flat()
    .filter((x) => rows[0].includes(x) !== rows[1].includes(x))
    .sort((a, b) => a - b);
  const denominator = 2n ** BigInt(Math.floor(singles.length / 2));
  if (denominator ** 2n > BigInt(budget)) {
    throw new RangeError('Symbol Fourier family exceeds maximumTerms');
  }
  const doubles = rows[0].filter((x) => rows[1].includes(x));
  const selected = (upper: readonly number[]) =>
    singles.filter((x, i) => upper.includes(x) !== ((singles.length - i) % 2 === 1));
  const original = selected(rows[0]);
  const top = [...doubles],
    bottom = [...doubles];
  function* visit(i: number): Generator<FourierColumn, void, undefined> {
    if (i < singles.length) {
      for (const target of [top, bottom]) {
        target.push(singles[i]);
        yield* visit(i + 1);
        target.pop();
      }
      return;
    }
    if (!ordered && top.length < bottom.length) {
      return;
    }
    const dual = selected(top);
    const parity = original.length * dual.length + original.filter((x) => dual.includes(x)).length;
    const h = (top.length - bottom.length - Number(!ordered)) / 2;
    const first = [...top].sort((a, b) => a - b),
      second = [...bottom].sort((a, b) => a - b);
    let orderedRows: SymbolRows = [first, second];
    if (h < 0) {
      orderedRows = [second, first];
    }
    const pair = symbolBipartition({ rows: orderedRows });
    yield { h, pair, weight: new Rational((-1) ** parity, denominator) };
  }
  yield* visit(0);
}

export interface SignedTerm {
  readonly cycles: readonly EvenTorusCycle[];
  readonly weight: Rational;
}

/** Character average on W(B_N), including the coordinate sign in §§3.3, 3.8 and 3.10. */
export function* signedTerms(
  pair: Bipartition,
  twist: number,
  factor: number,
): Generator<SignedTerm, void, undefined> {
  const rank = pair.flat().reduce((sum, n) => sum + n, 0);
  for (const parts of bipartitions(rank)) {
    let trace = signedCharacter(pair, parts);
    if (trace === 0n) {
      continue;
    }
    if ((twist * parts[1].length) % 2 !== 0) {
      trace = -trace;
    }
    const z =
      partitionCentralizer(parts[0]) *
      partitionCentralizer(parts[1]) *
      2n ** BigInt(parts[0].length + parts[1].length);
    const cycles: EvenTorusCycle[] = [];
    for (const [i, partition] of parts.entries()) {
      for (const length of partition) {
        cycles.push({ length, relativeLength: length, sign: ([1, -1] as const)[i], factor });
      }
    }
    yield { cycles, weight: new Rational(trace, z) };
  }
}
