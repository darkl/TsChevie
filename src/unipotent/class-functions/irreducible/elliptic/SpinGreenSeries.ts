import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  partitionTuples,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import {
  signedCharacterData,
  signedCyclePolynomial,
} from '../../../classical/characters/SignedCharacters.js';
import { partitionStatistic } from '../../../classical/characters/SymmetricCharacters.js';
import { spinBipartition } from '../../../classical/springer/SpinSpringer.js';
import { relativeGreenColumns, type SpringerGreenBlock } from '../../../green/SpringerGreen.js';
import { valueQuotient } from '../../../green/factorization/GreenPolynomials.js';
import { springerSymbols } from '../../../classical/springer/ClassicalSpringer.js';
import { classicalClassParameter } from '../../../classical/springer/ClassicalClassParameters.js';
import { conjugatePolynomial } from '../spin/SpinTrace.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

export type SpinResidual = 0 | 1 | 3 | 4 | 6;

/** The twist ratio of (17.9), before the geometric regular correction. */
export type LocalTwist = (cycles: Bipartition) => Polynomial;

/** Memoize corrected values in one fixed rational frame, keyed by signed cycle type. */
export function cachedTwist(evaluate: LocalTwist): LocalTwist {
  const cache = new Map<string, Polynomial>();
  return (cycles) => {
    const key = JSON.stringify(cycles);
    let value = cache.get(key);
    if (value === undefined) {
      value = evaluate(cycles);
      cache.set(key, value);
    }
    return value;
  };
}

interface SpinBlock {
  readonly origin: number;
  readonly rows: ReadonlyMap<string, number>;
  readonly data: Pick<SpringerGreenBlock, 'green'>;
}

const cache = new Map<string, SpinBlock>();
const zero = new Polynomial([]);

/** Section 24.5 correction sgn(π)ν^i for the triangular seed of index i. */
export function triangularCorrection(index: number, rank: number, cycles: Bipartition): Sign {
  const exponent = rank - cycles[0].length - cycles[1].length + (index % 2) * cycles[1].length;
  if (exponent % 2 === 0) {
    return 1;
  }
  return -1;
}

/** Attach the pinned regular sign once for each twist of a triangular series. */
export function triangularTwist(index: number, rank: number, normalized: LocalTwist): LocalTwist {
  return cachedTwist((cycles) =>
    normalized(cycles).scale(triangularCorrection(index, rank, cycles)),
  );
}

/** Geometric correction in Section 17.5 for the connected-centralizer lift. */
export function regularCorrection(residual: SpinResidual, rank: number, cycles: Bipartition): Sign {
  if (residual !== 4) {
    return triangularCorrection(triangularIndex(residual), rank, cycles);
  }
  if (cycles[1].length % 2 === 0) {
    return 1;
  }
  return -1;
}

function indices(relativeRank: number): ReadonlyMap<string, number> {
  return new Map(
    signedCharacterData(relativeRank).partitions.map((p, j) => [JSON.stringify(p), j]),
  );
}

function greenBlock(
  relativeRank: number,
  rows: ReadonlyMap<string, number>,
  dimensions: readonly number[],
): SpinBlock {
  const weyl = signedCharacterData(relativeRank);
  if (Object.keys(dimensions).length !== rows.size) {
    throw new Error('Incomplete local Spin Springer correspondence');
  }
  const data = relativeGreenColumns({
    relativePositiveRoots: relativeRank ** 2,
    weyl,
    dimensions,
  });
  const origin = weyl.partitions.findIndex(([positive]) => positive.length === relativeRank);
  return { rows, origin, data };
}

function triangularIndex(dimension: number): number {
  return (Math.sqrt(8 * dimension + 1) - 1) / 2;
}

// If a and b count odd lengths congruent to 1 and 3 modulo four,
// their minimum total is 2a²−a+2b²+b = T_i + 4ab at fixed charge a−b.
// The free increments on both lists and the pairs of even lengths
// are three partitions of total size t−ab. This keeps the enumeration
// in the relative rank t even when the cuspidal seed is large.
function* faithfulShapes(index: number, rank: number): Generator<number[], void, undefined> {
  let a = 0;
  let b = 0;
  if (index % 2 === 0) {
    b = index / 2;
  } else {
    a = (index + 1) / 2;
  }

  for (; a * b <= rank; a++, b++) {
    for (const [first, second, pairs] of partitionTuples(rank - a * b, 3)) {
      if (first.length > a || second.length > b) {
        continue;
      }
      const shape = pairs.flatMap((k) => [2 * k, 2 * k]);
      for (let j = 0; j < a; j++) {
        shape.push(4 * (a - j - 1 + (first[j] ?? 0)) + 1);
      }
      for (let j = 0; j < b; j++) {
        shape.push(4 * (b - j - 1 + (second[j] ?? 0)) + 3);
      }
      yield shape.sort((x, y) => y - x);
    }
  }
}

// Each admissible partition carries at most one system of the chosen
// faithful central character. The end node distinguishes very-even classes.
function twoBlockSeries(dimension: number, relativeRank: number): SpinBlock {
  const key = dimension + ':' + relativeRank;
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const rows = indices(relativeRank);
  const dimensions: number[] = [];
  const seed = triangularIndex(dimension - 4 * relativeRank);

  for (const partition of faithfulShapes(seed, relativeRank)) {
    const index = rows.get(JSON.stringify(spinBipartition(partition)));
    if (index === undefined || dimensions[index] !== undefined) {
      throw new Error('Invalid faithful Spin Springer correspondence');
    }
    const odd = partition.filter((x) => x % 2 !== 0).length;
    dimensions[index] = (2 * partitionStatistic(partition) - odd + (dimension % 2)) / 4;
  }

  const result = greenBlock(relativeRank, rows, dimensions);
  cache.set(key, result);
  return result;
}

/** One interval character with the longest odd length fixed at zero. */
export interface VectorSystem {
  readonly mask: readonly boolean[];
  readonly column: number;
}

interface VectorSeries extends SpinBlock {
  readonly supports: ReadonlyMap<string, readonly VectorSystem[]>;
}

const vectorCache = new Map<number, VectorSeries>();

/** Defect two in the original interval basis before any component-table permutations. */
export function vectorSeries(rank: number): VectorSeries {
  const prior = vectorCache.get(rank);
  if (prior !== undefined) {
    return prior;
  }
  const relativeRank = rank - 2;
  const rows = indices(relativeRank);
  const dimensions: number[] = [];
  const supports = new Map<string, VectorSystem[]>();
  for (const group of springerSymbols('D', rank)) {
    const systems: VectorSystem[] = [];
    for (const { symbol, sp, Au, dimBu } of group) {
      if (symbol[0].length - symbol[1].length !== 2) {
        continue;
      }
      const column = rows.get(JSON.stringify(sp));
      if (column === undefined) {
        throw new Error('Missing defect-two Weyl label');
      }
      dimensions[column] = dimBu;
      systems.push({ mask: Au, column });
    }
    if (systems.length > 0) {
      const { partition } = classicalClassParameter(group[0].symbol, 'D', 0);
      supports.set(partition.join(','), systems);
    }
  }
  const result = { ...greenBlock(relativeRank, rows, dimensions), supports };
  vectorCache.set(rank, result);
  return result;
}

// Cancel the twist ratio in Q[X,X^-1]. X in the Springer factorization is
// U times a diagonal matrix, so the same column multiplier cancels.
function rationalRatio(
  base: Polynomial,
  twisted: ValuePolynomial,
  split: ValuePolynomial,
): Polynomial {
  return Polynomial.of(valueQuotient([base.toRationalPolynomial(), twisted], split));
}

/** Apply (17.9) componentwise over Q(i) before field specialization. */
export function twistColumn(
  block: SpinBlock,
  column: number,
  cycles: Bipartition,
  base: Polynomial,
): Polynomial {
  if (base.isZero) {
    return zero;
  }
  const { rows, origin, data } = block;
  const row = rows.get(JSON.stringify(cycles));
  if (row === undefined || origin < 0) {
    throw new Error('Missing signed cycle in local Spin series');
  }
  const scale = (p: Polynomial): Polynomial =>
    rationalRatio(p, data.green[row][column], data.green[origin][column]);
  if (base.coefficients.every((c) => c.isRational)) {
    return scale(base);
  }

  // The primitive character of the residual D3 has order four.
  const conjugate = conjugatePolynomial(base);
  const i = CyclotomicNumber.rootOfUnity(4);
  const real = base.add(conjugate).scale(new Rational(1, 2));
  const imaginary = base.add(conjugate.scale(-1)).scale(i.mul(new Rational(-1, 2)));
  return scale(real).add(scale(imaginary).scale(i));
}

/**
 * Genuine two-block series with residual dimension zero or one. Use
 * the positive split flag sum as reference. For t distinct odd chains
 * the genuine degree is 2^floor((t−1)/2). See docs/graph-spin.md and
 * Proposition 8.2 of the split F4 paper for the residual line.
 */
export function positiveSpinColumn(partition: readonly number[], residual: 0 | 1 = 0): LocalTwist {
  const dimension = partition.reduce((sum, n) => sum + n, 0);
  const rank = (dimension - residual) / 4;
  if (residual === 0 && partition[0] === dimension - 1) {
    return triangularTwist(0, rank, () => new Polynomial([1]));
  }
  const block = twoBlockSeries(dimension, rank);
  const column = block.rows.get(JSON.stringify(spinBipartition(partition)));
  if (column === undefined) {
    throw new Error('Missing genuine Spin Springer label');
  }
  const odd = partition.filter((x) => x % 2 !== 0).length;
  const degree = 2n ** BigInt(Math.floor((odd - 1) / 2));
  return triangularTwist(residual, rank, (cycles) => {
    const row = block.rows.get(JSON.stringify(cycles));
    if (row === undefined) {
      throw new Error('Missing genuine Spin cycle type');
    }
    return Polynomial.of(block.data.green[row][column]).scale(degree);
  });
}

/** Twist a single faithful local system using its rational flag value. */
export function twoBlockTwist(
  partition: readonly number[],
  residual: number,
  flags: () => Polynomial,
): LocalTwist {
  const dimension = partition.reduce((sum, part) => sum + part, 0);
  const rank = (dimension - residual) / 4;
  const parameter = spinBipartition(partition);
  if (parameter.flat().reduce((sum, k) => sum + k, 0) !== rank) {
    return () => zero;
  }
  // Every twist uses the same split flag sum in this rational frame.
  let base: Polynomial | undefined;
  return (cycles) => {
    const value = (base ??= flags());
    if (value.isZero || cycles[0].length === rank || parameter[0][0] === rank) {
      return value;
    }
    // The determinant system on the first support needs only the ratio
    // of graded regular characters. The common degree product cancels.
    if ((residual === 0 || residual === 1) && parameter[1].length === rank) {
      const determinant = (-1) ** (rank - cycles[0].length);
      return rationalRatio(value, q.sub(1).pow(rank), signedCyclePolynomial(cycles)).scale(
        determinant,
      );
    }
    const block = twoBlockSeries(dimension, rank);
    const column = block.rows.get(JSON.stringify(parameter));
    if (column === undefined) {
      throw new Error('Missing two-block Springer label');
    }
    return twistColumn(block, column, cycles, value);
  };
}
