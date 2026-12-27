import { frame } from '../../irreducible/e7/Factors.js';
import type { OddE7Column } from '../../irreducible/e7/odd/Columns.js';
import { integer } from '../Exact.js';
import { spinDiagonalCocycle, type SpinDiagonalInput, type SpinDiagonalPair } from './Diagonal.js';
import { spinJordanTransport, type SpinJordanPair } from './Jordan.js';
import {
  field,
  multiply,
  operator,
  reduce,
  spinCayleyClass,
  spinDeterminantSign,
  spinorNorm,
  type Sign,
  type SpinIsometry,
  type SpinLinearMap,
} from './Forms.js';
import { cutSize, planeSign, spinJordanDeterminant, type SpinLinearJordanPair } from './Regular.js';

/** One returning classical component carrying a nontrivial restriction
 * of the generalized Springer character of the indicated triple. */
export interface OddE7TripleFactor {
  readonly kind: 'linear' | 'unitary' | 'vector' | 'half-spin';
  /** Local simple nodes on the first component of the cycle, in diagram order. */
  readonly simple: readonly number[];
  readonly degree: number;
  readonly dimension: number;
  readonly partition: readonly number[];
  /** For a half-spin character, is the first (sum) fork selected? */
  readonly sumFork?: boolean;
}

/** Rational transport from the normalized positive open mark to the
 * actual mark on a single component of the target centralizer. */
export type OddE7FactorTransport =
  | SpinLinearMap
  | SpinIsometry
  | SpinLinearJordanPair
  | SpinJordanPair
  | SpinDiagonalInput
  | SpinDiagonalPair;

/** One comparison for each active returned component. On a regular
 * column one may instead give the three projected rank-one factors,
 * grouped by Frobenius cycles in increasing order of their first node. */
export type OddE7TriplePosition =
  | readonly OddE7FactorTransport[]
  | { readonly planes: readonly SpinLinearJordanPair[] };

/** Relative open comparison, in the two systems' lexicographic node order. */
export type OddE7TripleTransports = readonly [OddE7TriplePosition, OddE7TriplePosition];

function parts(name: string): readonly number[] {
  if (name.startsWith('(')) {
    return name.slice(1, name.indexOf(')')).split(',').map(Number);
  }
  return Array.from(name.replace(/\(.*\)$/, ''), Number);
}

/** Return the component order used by the two signed Green products. */
export function tripleFactors(c: OddE7Column): readonly (readonly OddE7TripleFactor[])[] {
  const factors = frame(c.domain);
  return c.triples.map((nodes) => {
    const result: OddE7TripleFactor[] = [];
    for (const [i, { cycle, model }] of factors.entries()) {
      const simple = cycle[0];
      if (!simple.some((j) => nodes.includes(j))) {
        continue;
      }
      const degree = cycle.length;
      const partition = parts(model.classLabels[c.columns[i]]);
      const base = { simple, degree, partition };
      if (model.complementary.length !== 0) {
        const dimension = 2 * simple.length;
        if (nodes.includes(simple[0]) && nodes.includes(simple[1])) {
          result.push({ ...base, kind: 'vector', dimension });
        } else {
          result.push({
            ...base,
            kind: 'half-spin',
            dimension,
            sumFork: nodes.includes(simple[0]),
          });
        }
      } else {
        const dimension = simple.length + 1;
        let kind: 'linear' | 'unitary' = 'linear';
        if (c.domain.centralizer.phi[cycle[degree - 1][0]] !== simple[0]) {
          kind = 'unitary';
        }
        result.push({ ...base, kind, dimension });
      }
    }
    return result;
  });
}

// The vector character on the two forks sees just κ(μ). All active
// D supports here have odd lengths of multiplicity one, so read it
// on the odd primitive lines without choosing a maximal family.
function vectorSign(x: SpinJordanPair): Sign {
  const { fieldSize, gram } = x;
  const a = spinCayleyClass({ fieldSize, gram, ...x.reference });
  const b = spinCayleyClass({ fieldSize, gram, ...x.actual });
  const odd = a.partition.filter((k) => k % 2 !== 0);
  if (
    odd.length === 0 ||
    odd.length !== a.signs.length ||
    a.partition.join() !== b.partition.join()
  ) {
    throw new RangeError('Expected matching D partitions with simple odd chains');
  }
  const mu = (a.signs[0] * b.signs[0]) as Sign;
  if (a.signs.some((v, i) => v * b.signs[i] !== mu)) {
    throw new RangeError('The primitive lines require a common multiplier');
  }
  return mu;
}

// The product of the selected simple-root characters on a split
// adjoint D torus gives κ(μ) on the two forks. An alternating set
// gives the spinor sign after dividing out the first-space scaling,
// with an extra κ(μ) precisely for the sum fork.
function orthogonal(factor: OddE7TripleFactor, x: OddE7FactorTransport): Sign {
  if (!('gram' in x)) {
    throw new RangeError('Supply a quadratic space for the D factor');
  }
  if ('actual' in x && factor.kind === 'vector') {
    return vectorSign(x);
  }
  if ('first' in x || ('matrix' in x && 'reference' in x)) {
    const j = spinDiagonalCocycle(x);
    if (factor.kind === 'vector') {
      return -1;
    }
    return ((-1) ** (j + Number(factor.sumFork))) as Sign;
  }
  let sign: Sign;
  if ('actual' in x) {
    sign = spinorNorm(spinJordanTransport(x));
  } else {
    sign = spinorNorm(x);
  }
  if (factor.kind === 'vector') {
    return 1;
  }
  return sign;
}

function compare(factor: OddE7TripleFactor, x: OddE7FactorTransport, q: bigint): Sign {
  if (integer(x.fieldSize) !== q ** BigInt(factor.degree)) {
    throw new RangeError('Wrong return field on a triple factor');
  }
  const { p, f } = field(x.fieldSize);
  const copies = f * (1 + Number(factor.kind === 'unitary'));
  const n = copies * factor.dimension;
  if ('actual' in x) {
    if (cutSize(x) !== n) {
      throw new RangeError('Wrong dimension on a Jordan triple factor');
    }
    const L = operator(x.reference, n, p);
    let power = L;
    for (let k = 1; k <= factor.partition[0]; k++) {
      const rank = factor.partition.reduce((s, j) => s + Math.max(0, j - k), 0);
      if (reduce(power, p).pivot.length !== rank * copies) {
        throw new RangeError('Wrong partition on a triple factor');
      }
      power = multiply(power, L, p);
    }
  } else if (x.matrix.length !== n) {
    throw new RangeError('Wrong dimension on a triple factor');
  }
  if (factor.kind === 'vector' || factor.kind === 'half-spin') {
    return orthogonal(factor, x);
  }
  if (
    'gram' in x !== (factor.kind === 'unitary') ||
    'first' in x ||
    ('matrix' in x && 'reference' in x)
  ) {
    throw new RangeError('Use a linear or Hermitian comparison for the selected A factor');
  }
  if ('actual' in x) {
    return spinJordanDeterminant(x);
  }
  return spinDeterminantSign(x);
}

/** Node cycles for the two regular projections. */
export function tripleCycles(c: OddE7Column): readonly (readonly (readonly number[])[])[] {
  return c.triples.map((nodes) => {
    const seen = new Set<number>();
    const cycles: number[][] = [];
    for (const node of nodes) {
      if (seen.has(node)) {
        continue;
      }
      const orbit: number[] = [];
      let i = node;
      do {
        orbit.push(i);
        seen.add(i);
        i = c.domain.centralizer.phi[i];
      } while (i !== node);
      cycles.push(orbit);
    }
    return cycles;
  });
}

function regular(
  cycles: readonly (readonly number[])[],
  planes: readonly SpinLinearJordanPair[],
  q: bigint,
): number {
  if (cycles.length !== planes.length) {
    throw new RangeError('Use one regular plane for each triple cycle');
  }
  let result = 1;
  for (const [k, cycle] of cycles.entries()) {
    const plane = planes[k];
    if (integer(plane.fieldSize) !== q ** BigInt(cycle.length)) {
      throw new RangeError('Use one regular plane over the field of each node cycle');
    }
    result *= planeSign(plane);
  }
  return result;
}

/** Compare the two open systems before translating either lift. Each
 * position uses its own normalized reference in the same ambient finite
 * orbit. Their common diagonal translate cancels in the product. */
export function tripleComparison(
  c: OddE7Column,
  transports: OddE7TripleTransports,
  q: bigint,
): Sign {
  if (c.triples.length !== 2 || transports.length !== 2) {
    throw new RangeError('Expected two active triple positions');
  }
  let result = 1;
  for (const [i, factors] of tripleFactors(c).entries()) {
    const data = transports[i];
    if ('planes' in data) {
      for (const { partition, dimension, kind } of factors) {
        const d = Number(kind === 'half-spin' || kind === 'vector');
        if (partition[0] !== dimension - d) {
          throw new RangeError('Simple-root projection requires a regular active factor');
        }
      }
      result *= regular(tripleCycles(c)[i], data.planes, q);
    } else {
      if (data.length !== factors.length) {
        throw new RangeError('Use one comparison per active classical factor');
      }
      for (const [j, factor] of factors.entries()) {
        result *= compare(factor, data[j], q);
      }
    }
  }
  return result as Sign;
}
