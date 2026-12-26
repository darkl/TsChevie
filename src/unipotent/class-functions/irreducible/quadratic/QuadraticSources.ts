import { Rational } from '../../../../algebra/Rational.js';
import {
  ClassicalSymbol,
  bipartitions,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { removeOrdinaryHook } from './QuadraticHooks.js';

/** One coefficient of the symplectic return in the orthogonal basis of Proposition 20.2. */
export interface QuadraticSpinSource {
  /** Source index k, with residual orthogonal dimension (2k+1)². */
  readonly height: number;
  /** Signed permutation over q², before the cycle lengths are doubled. */
  readonly cycles: Bipartition;
  /** Signed removal coefficient divided by the order of the return centralizer. */
  readonly coefficient: Rational;
}

function initial(symbol: ClassicalSymbol, height: number): bigint {
  const [top, bottom] = symbol.rows;
  const degree = 2 * height + 1;
  if (
    top.length + bottom.length !== degree ||
    new Set([...top, ...bottom]).size !== degree ||
    top.some((x) => x >= degree) ||
    bottom.some((x) => x >= degree)
  ) {
    return 0n;
  }
  // 2^k times the coefficient in N_k. The sign is independent of row exchange.
  return (-1n) ** BigInt(bottom.reduce((s, i) => s + i + height, 0));
}

/** Adjoint hook and cohook products paired with the unit sources (22.1). */
export function quadraticSources(
  label: ClassicalSymbol,
  maximumTerms: number,
): readonly QuadraticSpinSource[] {
  const output: QuadraticSpinSource[] = [];
  const cache = new Map<string, bigint>();
  function pairing(
    symbol: ClassicalSymbol,
    cycles: readonly RelativeSignedCycle[],
    k: number,
  ): bigint {
    if (cycles.length === 0) {
      return initial(symbol, k);
    }
    const key = symbol.toString() + ':' + cycles.map((c) => c.sign * c.length).join(',');
    const prior = cache.get(key);
    if (prior !== undefined) {
      return prior;
    }
    const tail = cycles.slice(1);
    let result = 0n;
    removeOrdinaryHook(symbol, cycles[0], (next, sign) => {
      result += sign * pairing(next, tail, k);
    });
    cache.set(key, result);
    return result;
  }
  for (let height = 0; height * (height + 1) <= label.rank; height++) {
    const size = label.rank - height * (height + 1);
    for (const cycles of bipartitions(size)) {
      const product: RelativeSignedCycle[] = [];
      for (const sign of [1, -1] as const) {
        for (const length of cycles[(1 - sign) / 2]) {
          product.push({ length, sign });
        }
      }
      const m = pairing(label, product, height);
      if (m === 0n) {
        continue;
      }
      if (output.length >= maximumTerms) {
        throw new RangeError('Quadratic sources exceed maximumTerms');
      }
      const coefficient = new Rational(m, 2n ** BigInt(height) * signedCycleCentralizer(cycles));
      output.push(Object.freeze({ height, cycles, coefficient }));
    }
  }
  return Object.freeze(output);
}
