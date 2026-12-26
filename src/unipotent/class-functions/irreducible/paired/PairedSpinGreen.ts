import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { Rational, gcd } from '../../../../algebra/Rational.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import {
  integerPartitions,
  partitionStatistic,
} from '../../../classical/characters/SymmetricCharacters.js';
import { spinBipartition } from '../../../classical/springer/SpinSpringer.js';
import { springerGreenBlock, type SpringerGreenBlock } from '../../../green/SpringerGreen.js';
import { rationalValue } from '../even-symplectic/EvenPolynomials.js';
import { checkedSign, supported, type SignedDomain } from '../signed/SignedSpinDomain.js';
import { signedQuotients } from '../signed/SignedQuotients.js';
import type {
  Sign,
  SignedSpinFixed,
  SignedSpinColumn,
  SignedSpinPrimary,
} from '../signed/SignedSpinTypes.js';
import type { PairedSpinClass } from './PairedSpinTypes.js';

interface SpinBlock {
  readonly rows: ReadonlyMap<string, number>;
  readonly data: SpringerGreenBlock;
}

const cache = new Map<number, SpinBlock>();
const zero = new Polynomial([]);
const one = new Polynomial([1]);

// In these two series the admissible partitions and the chosen
// central character give a single system on each geometric support.
// The two very-even classes are separated by the maximal family.
function spinSeries(dimension: number): SpinBlock {
  const prior = cache.get(dimension);
  if (prior !== undefined) {
    return prior;
  }
  const relativeRank = Math.floor(dimension / 4);
  const rank = 2 * relativeRank;
  const weyl = signedCharacterData(relativeRank);
  const rows = new Map(weyl.partitions.map((p, i) => [JSON.stringify(p), i]));
  const dimensions: number[] = [];
  for (const partition of integerPartitions(dimension)) {
    let odd = 0,
      valid = true;
    for (let i = 0; i < partition.length; i++) {
      if (partition[i] % 2 === 0) {
        if (partition[i] !== partition[i + 1]) {
          valid = false;
          break;
        }
        i++;
      } else {
        if (partition[i] === partition[i + 1]) {
          valid = false;
          break;
        }
        odd++;
      }
    }
    if (!valid) {
      continue;
    }
    const index = rows.get(JSON.stringify(spinBipartition(partition)));
    if (index !== undefined) {
      // Half the centralizer dimension minus half the absolute rank.
      dimensions[index] = (2 * partitionStatistic(partition) - odd + (dimension % 2)) / 4;
    }
  }
  if (Object.keys(dimensions).length !== rows.size) {
    throw new Error('Incomplete two-block Spin Springer correspondence');
  }
  const data = springerGreenBlock({
    rank,
    positiveRoots: rank * (rank - 1 + (dimension % 2)),
    relativeRank,
    relativePositiveRoots: relativeRank ** 2,
    weyl,
    dimensions,
  });
  const result = { rows, data };
  cache.set(dimension, result);
  return result;
}

interface FlagProblem {
  readonly field: Pick<SignedDomain, 'two' | 'minus'>;
  readonly primary: number;
  readonly point: PairedSpinClass;
  readonly family: Sign;
  readonly odd: boolean;
  readonly count: () => void;
}

// Section 17.7 is the same paired-frame step as Section 16, with
// width one and no GL coefficient. Only the residual line can remain.
function flagSum(
  problem: FlagProblem,
  block: SignedSpinPrimary | undefined,
  columns: readonly SignedSpinColumn[],
): Polynomial {
  const { field, primary, point, odd, family, count } = problem;
  if (block === undefined || block.partition[0] === 1) {
    if (odd !== (block !== undefined)) {
      return zero;
    }
    count();
    const mark = point.complete({ primary, columns: Object.freeze(columns) });
    if (!odd && checkedSign(mark.family, 'Completed maximal family') !== family) {
      return zero;
    }
    return one.scale(checkedSign(mark.spinor, 'Flag spinor'));
  }
  const step = { primary, inverse: false, degree: 1, width: 1, phase: new Rational(0) };
  let value = zero;
  for (const { column, weight } of signedQuotients(field, step, block)) {
    if (supported([column.quotient], -1)) {
      const next = flagSum(problem, column.quotient, [...columns, column]);
      value = value.add(weight.mul(next));
    }
  }
  return value;
}

// Cancel the twist ratio in Q[X,X^-1]. X in the Springer factorization is
// U times a diagonal matrix, so the same column multiplier cancels.
function calibrated(
  base: Polynomial,
  twisted: ValuePolynomial,
  split: ValuePolynomial,
): Polynomial {
  const flag = rationalValue(base.toRationalPolynomial());
  const numerator = rationalValue(twisted);
  const denominator = rationalValue(split);
  const a = flag.numerator.mul(numerator.numerator).mul(denominator.denominator);
  const b = denominator.numerator;
  // Divide by the primitive part. The rational leading scalar is
  // independent of X, including when p_j(1) has a nonunit content.
  const content = b.coefficients.reduce((g, c) => gcd(g, c), 0n);
  return Polynomial.of(
    new RationalLaurentPolynomial(
      a.divExact(b.divExact(content)),
      content * flag.denominator * numerator.denominator,
    ),
  );
}

/** Compute one rational flag function and reuse it for all relative signed permutations. */
export function spinTarget(
  block: SignedSpinFixed,
  primary: number,
  field: Pick<SignedDomain, 'two' | 'minus'>,
  point: PairedSpinClass,
  count: () => void,
): (cycles: Bipartition, family?: Sign) => Polynomial {
  const dimension = block.partition.reduce((s, x) => s + x, 0);
  const odd = dimension % 2 !== 0;
  const rank = Math.floor(dimension / 4);
  const parameter = spinBipartition(block.partition);
  if (parameter.flat().reduce((s, k) => s + k, 0) !== rank) {
    return () => zero;
  }
  const flags = new Map<Sign, Polynomial>();
  return (cycles, family) => {
    if (rank === 0) {
      return one;
    }
    let end: Sign = 1;
    if (!odd) {
      end = checkedSign(family, 'Transported maximal family');
    }
    let base = flags.get(end);
    if (base === undefined) {
      base = flagSum({ field, primary, point, family: end, odd, count }, block, []);
      flags.set(end, base);
    }
    if (base.isZero) {
      return zero;
    }
    const permutationSign = (-1) ** (rank - cycles[0].length - cycles[1].length);
    const correction = permutationSign * (-1) ** (Number(odd) * cycles[1].length);
    if (cycles[0].length === rank) {
      return base;
    }
    if (block.partition[0] === dimension - Number(!odd)) {
      return base.scale(correction);
    }
    const weyl = signedCharacterData(rank);
    const origin = weyl.partitions.findIndex(([positive]) => positive.length === rank);
    const key = JSON.stringify(cycles);
    const row = weyl.partitions.findIndex((p) => JSON.stringify(p) === key);
    if (row < 0 || origin < 0) {
      throw new Error('Incompatible signed return on the Spin block');
    }
    // The determinant system is first in decreasing fibre dimension.
    // Its U column is the first pairing column divided by its diagonal.
    // Character orthogonality therefore selects det(h) times the
    // graded regular character, without factoring the other columns.
    if (parameter[1].length === rank) {
      const determinant = permutationSign * (-1) ** cycles[1].length;
      return calibrated(base, weyl.gradedRegular[row], weyl.gradedRegular[origin]).scale(
        correction * determinant,
      );
    }
    const { rows, data } = spinSeries(dimension);
    const column = rows.get(JSON.stringify(parameter));
    if (column === undefined) {
      throw new Error('The transported cycles and support must belong to the same Spin series');
    }
    return calibrated(base, data.green[row][column], data.green[origin][column]).scale(correction);
  };
}
