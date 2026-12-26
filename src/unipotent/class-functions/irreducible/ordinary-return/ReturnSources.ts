import { Rational } from '../../../../algebra/Rational.js';
import {
  ClassicalSymbol,
  bipartitions,
  type Bipartition,
  type SymbolRows,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import { removeOrdinaryHook } from '../quadratic/QuadraticHooks.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

/** One word of (33.3), with rational normalization for the total or the graph component. */
export interface OrthogonalReturnSource {
  /** Residual dimension (2h)². Even h contributes to the total and odd h to the graph. */
  readonly height: number;
  /** Signed type over q² before doubling lengths. */
  readonly cycles: Bipartition;
  /** Coefficient with return centralizer denominator and the sign of the X insertion. */
  readonly coefficient: Rational;
  /** Form of the residual space, including the vacuous split space at height zero. */
  readonly form: Sign;
}

/** Sign of the row containing the largest single bead. Zero denotes a fixed configuration. */
export function leadingRow([top, bottom]: SymbolRows): Sign | 0 {
  let i = top.length - 1,
    j = bottom.length - 1;
  while (i >= 0 && j >= 0 && top[i] === bottom[j]) {
    i--;
    j--;
  }
  if (i < 0 && j < 0) {
    return 0;
  }
  if (j < 0 || (i >= 0 && top[i] > bottom[j])) {
    return 1;
  }
  return -1;
}

// Use the first h (or h−1) beads for B*. This reference also
// fixes the sign in the integrality calculation at height h.
function cutoff(h: number, form: Sign): number {
  return h - Number(form === -1);
}

/** The marked distribution with positive coefficient in the primitive of height h. */
export function referenceSymbol(h: number, form: Sign): ClassicalSymbol {
  const beads = Array.from({ length: 2 * h }, (_, i) => i);
  const start = cutoff(h, form);
  return new ClassicalSymbol([beads.slice(start), beads.slice(0, start)]);
}

function primitive(symbol: ClassicalSymbol, h: number): bigint {
  const [a, b] = symbol.rows;
  const beads = [...a, ...b];
  if (beads.length !== 2 * h || new Set(beads).size !== 2 * h || beads.some((x) => x >= 2 * h)) {
    return 0n;
  }
  const length = cutoff(h, ((-1) ** (symbol.defect / 2)) as Sign);
  let second = b;
  if (leadingRow(symbol.rows) === -1) {
    second = a;
  }
  const exponent = second.reduce((s, i) => s + i, (length * (length - 1)) / 2);
  return (-1n) ** BigInt(exponent);
}

// For a cohook the corrected move has one extra minus. In the
// difference space the factor τ cancels it, and exchanging the
// two ordered rows at either end reverses the coefficient.
function pairing(h: number) {
  const anti = h % 2 === 1;
  const cache = new Map<string, bigint>();
  function remove(symbol: ClassicalSymbol, cycles: readonly RelativeSignedCycle[]): bigint {
    const side = leadingRow(symbol.rows);
    if (anti && side === 0) {
      return 0n;
    }
    if (cycles.length === 0) {
      return primitive(symbol, h);
    }
    const key = symbol.toString() + ':' + cycles.map((c) => c.sign * c.length).join(',');
    const prior = cache.get(key);
    if (prior !== undefined) {
      return prior;
    }
    const [first, ...tail] = cycles;
    let result = 0n;
    removeOrdinaryHook(symbol, first, (next, sign, ordered) => {
      let factor: number = first.sign;
      if (anti) {
        factor = side * leadingRow(ordered);
      }
      if (factor !== 0) {
        result += sign * BigInt(factor) * remove(next, tail);
      }
    });
    cache.set(key, result);
    return result;
  }
  return remove;
}

/** Rational coefficients for √2 X and √2 Z, or X alone at equal rows, before the cuspidal signs. */
export function returnSources(
  symbol: ClassicalSymbol,
  limit: number,
): readonly OrthogonalReturnSource[] {
  const output: OrthogonalReturnSource[] = [];
  const delta = (-1) ** (symbol.defect / 2);
  const equal = leadingRow(symbol.rows) === 0;
  for (let h = 0; h * h <= symbol.rank; h++) {
    if (equal && h !== 0) {
      continue;
    }
    const size = symbol.rank - h * h;
    const entry = pairing(h);
    for (const cycles of bipartitions(size)) {
      const form = (delta * (-1) ** cycles[1].length) as Sign;
      if (h === 0 && form === -1) {
        continue;
      }
      const raw = entry(
        symbol,
        orbits(cycles).map((c) => ({ length: c.degree, sign: c.sign })),
      );
      if (raw === 0n) {
        continue;
      }
      if (output.length >= limit) {
        throw new RangeError('Orthogonal return sources exceed maximumTerms');
      }
      // Work on one ordered configuration throughout. A moving orbit
      // contributes twice the vacuum coefficient, a fixed orbit once.
      let m = raw;
      if (!equal) {
        m *= 2n;
      }
      if (h % 2 === 0 && size % 2 !== 0) {
        m = -m;
      }
      const coefficient = new Rational(m, 2n ** BigInt(h) * signedCycleCentralizer(cycles));
      output.push(Object.freeze({ height: h, cycles, form, coefficient }));
    }
  }
  return Object.freeze(output);
}
