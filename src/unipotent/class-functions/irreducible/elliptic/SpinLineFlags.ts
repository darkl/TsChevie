import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { orthogonalFactorOrder } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { chainCounts } from '../signed/OrdinaryFlags.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { twistColumn, vectorSeries, type LocalTwist } from './SpinGreenSeries.js';

interface PrimitiveSpace {
  readonly size: number;
  /** Determinant square class for an odd length. Alternating spaces use 1. */
  readonly determinant: number;
}

type Chains = ReadonlyMap<number, PrimitiveSpace>;
const zero = new Polynomial([]);
const one = new Polynomial([1]);
const half = new Rational(1, 2);

function connectedOrder(size: number, determinant: number, minus: Sign): LaurentPolynomial {
  const rank = Math.floor(size / 2);
  if (size % 2 !== 0) {
    return orthogonalFactorOrder(rank, undefined);
  }
  if (minus ** rank === determinant) {
    return orthogonalFactorOrder(rank, 'split');
  }
  return orthogonalFactorOrder(rank, 'nonsplit');
}

// |O(M)| / (2 |O(a^⊥)|). In dimension one the complement is trivial.
function normLines(space: PrimitiveSpace, norm: Sign, minus: Sign): Polynomial {
  const { size, determinant } = space;
  if (size === 1) {
    if (determinant === norm) {
      return one;
    }
    return zero;
  }
  const order = connectedOrder(size, determinant, minus);
  const stabilizer = connectedOrder(size - 1, determinant * norm, minus);
  return Polynomial.of(order.divExact(stabilizer)).scale(half);
}

// A norm line shortens one chain twice and negates its primitive form.
// A null line shortens a pair once. On passing between alternating and
// symmetric primitives the symmetric plane has determinant −1.
function quotient(chain: Chains, length: number, norm: number, minus: Sign): Chains {
  const result = new Map(chain);
  const space = chain.get(length)!;
  result.delete(length);

  function add(r: number, size: number, determinant: number): void {
    if (r < 1 || size === 0) {
      return;
    }
    const prior = result.get(r);
    result.set(r, {
      size: (prior?.size ?? 0) + size,
      determinant: (prior?.determinant ?? 1) * determinant,
    });
  }

  if (norm !== 0) {
    add(length, space.size - 1, space.determinant * norm);
    add(length - 2, 1, minus * norm);
  } else if (length % 2 === 0) {
    add(length, space.size - 2, 1);
    add(length - 1, 2, minus);
  } else {
    add(length, space.size - 2, space.determinant * minus);
    add(length - 1, 2, 1);
  }
  return result;
}

// Section 17.7. Higher components of a line in the kernel contribute
// q^higher, even when the graded line has nonzero norm.
function lineFlags(minus: Sign, reference: Sign, count: () => void) {
  const cache = new Map<string, Polynomial>();

  function visit(chains: Chains, rank: number): Polynomial {
    if (rank === 0) {
      const three = chains.get(3);
      if (three === undefined) {
        return zero;
      }
      return one.scale(reference * three.determinant);
    }

    const spaces = [...chains].sort(([j], [k]) => k - j);
    const key = JSON.stringify(spaces);
    const known = cache.get(key);
    if (known !== undefined) {
      return known;
    }
    count();
    let sum = zero;
    let higher = 0;
    for (const [length, space] of spaces) {
      const total = q.pow(space.size).sub(1).divExact(q.sub(1));
      let nullLines = Polynomial.of(total);

      function branch(norm: number, lines: Polynomial): void {
        if (!lines.isZero) {
          const next = quotient(chains, length, norm, minus);
          sum = sum.add(lines.shift(higher).mul(visit(next, rank - 1)));
        }
      }

      if (length % 2 !== 0) {
        for (const norm of [1, -1] as const) {
          const lines = normLines(space, norm, minus);
          nullLines = nullLines.add(lines.scale(-1));
          if (length > 1) {
            branch(norm, lines);
          }
        }
      }
      branch(0, nullLines);
      higher += space.size;
    }
    cache.set(key, sum);
    return sum;
  }
  return visit;
}

interface Projection {
  readonly column: number;
  readonly value: Polynomial;
}

/** Project the untwisted flag function and reconstruct with each system's own ratio. */
export function lineTwist(
  partition: readonly number[],
  signs: readonly Sign[],
  rank: number,
  minus: Sign,
  reference: Sign,
  count: () => void,
): LocalTwist {
  const groups = chainCounts(partition);
  const lengths = [...groups.keys()].filter((j) => j % 2 !== 0);
  // The nontrivial vector centre requires an odd multiplicity.
  if (lengths.every((j) => groups.get(j)! % 2 === 0)) {
    return () => zero;
  }

  const visit = lineFlags(minus, reference, count);
  function value(flips: readonly boolean[]): Polynomial {
    const chains = new Map<number, PrimitiveSpace>();
    let bit = 0;
    for (const [length, size] of groups) {
      let determinant = 1;
      if (length % 2 !== 0) {
        determinant = signs[bit];
        if (flips[bit]) {
          determinant = -determinant;
        }
        bit++;
      }
      chains.set(length, { size, determinant });
    }
    return visit(chains, rank);
  }

  const base = value([]);
  if (partition[0] === 2 * rank + 3) {
    return () => base;
  }

  function project(): readonly Projection[] {
    const series = vectorSeries(rank + 2);
    const systems = series.supports.get(partition.join(',')) ?? [];
    const sums = systems.map(() => zero);
    const flips: boolean[] = [];
    // The origin is the requested rational point. Free bits run from
    // shortest to longest. The remaining bit keeps the discriminant fixed.
    function mark(parity: boolean): void {
      if (flips.length < lengths.length - 1) {
        for (const flip of [false, true]) {
          flips.push(flip);
          mark(parity !== flip);
          flips.pop();
        }
        return;
      }
      const coefficient = value([parity, ...[...flips].reverse()]);
      for (const [index, system] of systems.entries()) {
        let sign = 1;
        for (const [j, active] of system.mask.entries()) {
          if (active && flips[j]) {
            sign = -sign;
          }
        }
        sums[index] = sums[index].add(coefficient.scale(sign));
      }
    }
    mark(false);
    const scale = new Rational(1n, 2n ** BigInt(lengths.length - 1));
    return systems.map(({ column }, j) => ({ column, value: sums[j].scale(scale) }));
  }

  let coefficients: readonly Projection[] | undefined;
  return (cycles) => {
    if (cycles[0].length === rank) {
      return base;
    }
    coefficients ??= project();
    const series = vectorSeries(rank + 2);
    let sum = zero;
    for (const term of coefficients) {
      sum = sum.add(twistColumn(series, term.column, cycles, term.value));
    }
    return sum;
  };
}
