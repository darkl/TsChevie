// Type-B hook recursion follows MIT Chevie.jl src/tbl/weylbc.jl,
// Jean Michel & Goetz Pfeiffer (C) 1994--2012; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { Bipartition } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { rimHooks } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { brokenStrips, brokenStripWeights } from './BrokenStrips.js';
import type { BrokenStripStatistics } from './BrokenStrips.js';
import type { HeckeCharacterValues } from './HeckeCharacterTypes.js';

interface PairStrip extends BrokenStripStatistics {
  readonly inner: Bipartition;
}

const stripCache = new Map<string, readonly PairStrip[]>();

/** Distribute a positive cycle's broken strip across the two Young diagrams. */
function pairStrips(pair: Bipartition, area: number): readonly PairStrip[] {
  const key = JSON.stringify([pair, area]);
  const previous = stripCache.get(key);
  if (previous !== undefined) {
    return previous;
  }

  const result: PairStrip[] = [];
  for (let left = 0; left <= area; left++) {
    for (const a of brokenStrips(pair[0], left)) {
      for (const b of brokenStrips(pair[1], area - left)) {
        result.push(
          Object.freeze({
            inner: Object.freeze([a.inner, b.inner] as const),
            horizontal: a.horizontal + b.horizontal,
            vertical: a.vertical + b.vertical,
            components: a.components + b.components,
          }),
        );
      }
    }
  }

  const frozen = Object.freeze(result);
  stripCache.set(key, frozen);
  return frozen;
}

/** Content of the bottom-left removed box, with row and column both zero-based. */
function hookContent(outer: readonly number[], inner: readonly number[]): number {
  for (let row = outer.length - 1; row >= 0; row--) {
    if (outer[row] > (inner[row] ?? 0)) {
      return (inner[row] ?? 0) - row;
    }
  }
  throw new Error('A connected removed hook must contain a box');
}

/**
 * Homogeneous type-B Murnaghan--Nakayama on the native very-good T-lifts.
 * Special roots are (A,B), chain roots (a,b). Positive cycles remove broken
 * strips; negative cycles remove a connected hook from one component. The
 * normalized Q=-A/B and q=-a/b rule is homogenized before substitution, so
 * every exponent is nonnegative and zero or repeated roots remain valid.
 */
export function typeBCharacterEvaluator(
  special: readonly [Polynomial, Polynomial],
  chain: readonly [Polynomial, Polynomial],
): (outer: Bipartition, cycles: Bipartition) => Polynomial {
  const [a, b] = chain;
  const weight = brokenStripWeights(a, b);
  const cache = new Map<string, Polynomial>();
  const factors = new Map<string, Polynomial>();
  const entry = (outer: Bipartition, cycles: Bipartition): Polynomial => {
    if (cycles[0].length + cycles[1].length === 0) {
      return Polynomial.of(1);
    }

    const key = JSON.stringify([outer, cycles]);
    const previous = cache.get(key);
    if (previous !== undefined) {
      return previous;
    }

    let result = Polynomial.of(0);
    if (cycles[0].length !== 0) {
      const rest: Bipartition = [cycles[0].slice(1), cycles[1]];
      for (const strip of pairStrips(outer, cycles[0][0])) {
        const factor = weight(strip);
        if (!factor.isZero) {
          result = result.add(factor.mul(entry(strip.inner, rest)));
        }
      }
    } else {
      const size = cycles[1][0];
      const rank = outer[0].reduce((n, x) => n + x, 0) + outer[1].reduce((n, x) => n + x, 0);
      const rest: Bipartition = [cycles[0], cycles[1].slice(1)];
      // The last negative cycle uses one special generator and this many chain letters.
      const length = 2 * rank - size - 1;
      for (const component of [0, 1] as const) {
        for (const hook of rimHooks(outer[component], size)) {
          const exponent = rank - 1 + hookContent(outer[component], hook.inner);
          const parity = (length + hook.height - 1 + exponent) % 2;
          const id = `n:${component},${exponent},${length - exponent},${parity}`;
          let factor = factors.get(id);
          if (factor === undefined) {
            // A connected hook guarantees 0 <= exponent <= length. Rescaling
            // the native normalized rule cancels all parameter denominators.
            factor = special[component].mul(a.pow(exponent)).mul(b.pow(length - exponent));
            if (parity !== 0) {
              factor = factor.neg();
            }
            factors.set(id, factor);
          }

          if (!factor.isZero) {
            let inner: Bipartition;
            if (component === 0) {
              inner = [hook.inner, outer[1]];
            } else {
              inner = [outer[0], hook.inner];
            }
            result = result.add(factor.mul(entry(inner, rest)));
          }
        }
      }
    }

    cache.set(key, result);
    return result;
  };

  return entry;
}

/** Fill a complete B/C table with a single shared cache of hook contributions. */
export function typeBCharacterValues(
  pairs: readonly Bipartition[],
  special: readonly [Polynomial, Polynomial],
  chain: readonly [Polynomial, Polynomial],
): HeckeCharacterValues {
  const entry = typeBCharacterEvaluator(special, chain);
  return Object.freeze(
    pairs.map((row) => Object.freeze(pairs.map((column) => entry(row, column)))),
  );
}
