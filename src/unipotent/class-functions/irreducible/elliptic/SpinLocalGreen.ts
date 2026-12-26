import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { finiteField } from '../../../../algebra/FiniteField.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  checkedSign,
  fixedDeterminant,
  quadraticSigns,
  supported,
  type QuadraticSigns,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';
import { twoBlockFlags } from './SpinGreenFlags.js';
import {
  regularCorrection,
  twoBlockTwist,
  type LocalTwist,
  type SpinResidual,
} from './SpinGreenSeries.js';
import { lineTwist } from './SpinLineFlags.js';
import type {
  SpinGreenParameter,
  SpinGreenTerm,
  SpinGreenTermInput,
  SpinGreenValue,
  SpinLocalGreen,
} from './SpinGreenTypes.js';

const zero = new Polynomial([]);
const one = new Polynomial([1]);
type TwoBlock = Exclude<SpinGreenParameter, { residualDimension: 4 }>;

function rankSign(rank: number): Sign {
  if (rank % 2 === 0) {
    return 1;
  }
  return -1;
}

function size(parts: readonly number[]): number {
  let total = 0;
  for (const [i, part] of parts.entries()) {
    if (!Number.isSafeInteger(part) || part < 1 || (i > 0 && parts[i - 1] < part)) {
      throw new RangeError('Use descending partitions of positive integer lengths');
    }
    total += part;
  }
  if (!Number.isSafeInteger(total)) {
    throw new RangeError('Partition size exceeds safe indexing');
  }
  return total;
}

function twoChainFunction(
  field: QuadraticSigns,
  block: SignedSpinFixed,
  input: TwoBlock,
  rank: number,
  count: () => void,
): LocalTwist {
  const spinor = checkedSign(input.spinor, 'Input spinor');
  if (typeof input.complete !== 'function') {
    throw new RangeError('Supply the spinor signs of the two-chain frame completions');
  }
  if (input.residualDimension === 6) {
    checkedSign(input.cutZeroSign, 'Primitive sign at cut zero');
    checkedSign(input.primitive, 'Primitive quartic character');
  }
  if (!supported([block], -1)) {
    return () => zero;
  }

  function flags(): Polynomial {
    return twoBlockFlags(field, 0, block, rank, (columns, residual) => {
      if (residual === undefined) {
        return zero;
      }
      // The residual regular projection has shape (3) or (5,1).
      const expected = input.residualDimension;
      if (
        (expected === 3 && residual.partition[0] !== 3) ||
        (expected === 6 && residual.partition[0] !== 5)
      ) {
        return zero;
      }
      count();
      const mark = input.complete({ columns, residual });
      const scalar = spinor * checkedSign(mark, 'Proper frame completion');

      // The two vector classes in dimension six are the parity of the
      // determinant cut. The spinor sign accounts for the other two cuts.
      if (input.residualDimension === 6 && residual.signs[0] !== input.cutZeroSign) {
        return one.scale(CyclotomicNumber.rootOfUnity(4, input.primitive).mul(scalar));
      }
      return one.scale(scalar);
    });
  }

  let base: Polynomial | undefined;
  return twoBlockTwist(block.partition, input.residualDimension, () => (base ??= flags()));
}

/** Reconstruct B_h from its regular normalization, including the geometric correction. */
export function markedSpinGreen(
  splitRank: number,
  rank: number,
  residual: SpinResidual,
  cycles: Bipartition,
  normalized: Polynomial,
  source: CyclotomicNumber = CyclotomicNumber.of(1),
): SpinGreenValue {
  const correction = regularCorrection(residual, rank, cycles);
  const regularValue = source.mul(correction);
  return Object.freeze({
    correction,
    groupRankSign: rankSign(splitRank),
    centreRankSign: rankSign(cycles[0].length),
    regularValue,
    normalized,
    value: normalized.scale(regularValue),
  });
}

/**
 * Compute the marked local Spin Green function on an odd-field unipotent class.
 * Choose the residual dimension 3, 4 or 6 of the inducing Levi, independently of
 * the ambient rank. The result retains the untwisted flag polynomial and can
 * evaluate any signed cycle twist with its own regular mark.
 * @throws RangeError for an invalid class, form, reference mark or term budget.
 * @example
 * const block = spinLocalGreen(3, {
 *   residualDimension: 4, form: 'split', referenceSign: 1,
 *   partition: [3, 1, 1, 1], signs: [1, -1],
 * });
 * block.twist([[], [1]]).value.toRationalPolynomial().toString(); // 'q^2 - q'
 */
export function spinLocalGreen(
  fieldSize: number | bigint,
  parameter: SpinGreenParameter,
): SpinLocalGreen {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Marked Spin Green functions require odd characteristic');
  }
  const input = parameter;
  const residual = input.residualDimension;
  if (residual !== 3 && residual !== 4 && residual !== 6) {
    throw new RangeError('Select a residual dimension of three, four or six');
  }
  const block: SignedSpinFixed = {
    eigenvalue: 1,
    partition: Object.freeze([...input.partition]),
    signs: Object.freeze([...input.signs]),
  };
  const dimension = size(block.partition);
  let width = 4;
  if (residual === 4) {
    width = 2;
  }
  const rank = (dimension - residual) / width;
  if (!Number.isInteger(rank) || rank < 0) {
    throw new RangeError('The Jordan sizes must give an integral relative rank');
  }
  const determinant = fixedDeterminant(block);
  const constants = quadraticSigns(field.q);
  let splitRank = Math.floor(dimension / 2);
  if (input.residualDimension !== 3) {
    if (input.form !== 'split' && input.form !== 'nonsplit') {
      throw new RangeError('Choose the Witt form of the even space');
    }
    let expected = constants.minus ** splitRank;
    if (input.form === 'nonsplit') {
      expected = -expected;
      splitRank--;
    }
    if (residual === 6 && expected !== 1) {
      throw new RangeError(
        'The quartic character requires split form at q ≡ 1 and nonsplit form at q ≡ 3 mod 4',
      );
    }
    if (determinant !== expected) {
      throw new RangeError('The primitive determinants disagree with the given Witt form');
    }
  }

  let remaining = enumerationBudget(input.maximumTerms ?? 100_000, 'maximumTerms');
  function count(): void {
    if (--remaining < 0) {
      throw new RangeError('Local Spin flags exceed maximumTerms');
    }
  }
  let evaluate: LocalTwist;
  let order = 2;
  let primitive: Sign = 1;
  if (input.residualDimension === 4) {
    const reference = checkedSign(input.referenceSign, 'Length-three reference sign');
    evaluate = lineTwist(block.partition, block.signs, rank, constants.minus, reference, count);
  } else {
    if (input.residualDimension === 6) {
      order = 4;
      primitive = input.primitive;
    }
    evaluate = twoChainFunction(constants, block, input, rank, count);
  }
  const untwisted = evaluate([Array<number>(rank).fill(1), []]);

  function twist(cycles: Bipartition, transportPower: number = 0): SpinGreenValue {
    if (size(cycles[0]) + size(cycles[1]) !== rank) {
      throw new RangeError('The signed cycle sizes must sum to the relative rank');
    }
    if (!Number.isSafeInteger(transportPower) || transportPower < 0 || transportPower >= order) {
      throw new RangeError('Choose the canonical transported cocycle power');
    }
    const source = CyclotomicNumber.rootOfUnity(order, primitive * transportPower);
    return markedSpinGreen(splitRank, rank, residual, cycles, evaluate(cycles), source);
  }

  return Object.freeze({
    fieldSize: field.q,
    dimension,
    relativeRank: rank,
    residualDimension: residual,
    untwisted,
    twist,
  });
}

/**
 * Normalize one nonidentity (a,w) term of Theorem 17.4. Use the ambient
 * twist with u₀ equal to the pinned regular point u_* for the denominator.
 * Supply the pinned Gauss product, dual rank sign and, for mixed classes, all
 * distinct point contributions. The two outputs precede the component average.
 * @throws RangeError for an invalid rank sign or zero Gauss product.
 * @example
 * const regular = spinLocalGreen(9, {
 *   residualDimension: 3, partition: [3], signs: [1], spinor: 1, complete: () => 1,
 * }).twist([[], []]);
 * const term = spinGreenTerm(regular, {
 *   gaussProduct: new CyclotomicHalfPolynomial([1], 0.5), centralizerRankSign: -1,
 * });
 * term.regular.toCanonical(1); // [[1, ["1"]]]
 */
export function spinGreenTerm(ambient: SpinGreenValue, input: SpinGreenTermInput): SpinGreenTerm {
  const dual = checkedSign(input.centralizerRankSign, 'Connected dual rank sign');
  const gauss = Polynomial.of(input.gaussProduct);
  if (gauss.isZero) {
    throw new RangeError('The pinned Gauss product must be nonzero');
  }
  let localSum = ambient.value;
  if (input.points !== undefined) {
    localSum = zero;
    for (const point of input.points) {
      let contribution = one.scale(point.theta).scale(point.transport);
      for (const factor of point.factors) {
        contribution = contribution.mul(factor);
      }
      localSum = localSum.add(contribution);
    }
  }

  const sign = ambient.groupRankSign;
  const normalized = localSum.mul(gauss).scale(ambient.regularValue.conjugate().mul(sign));
  return Object.freeze({
    localSum,
    normalized,
    semisimple: normalized.scale(sign * dual),
    regular: normalized.scale(sign * ambient.centreRankSign),
  });
}
