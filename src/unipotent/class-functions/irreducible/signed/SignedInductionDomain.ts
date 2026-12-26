import { integer } from '../../../../algebra/Rational.js';
import { enumerationBudget } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { finiteField, type FiniteField } from '../../../FiniteField.js';
import {
  checkedSign,
  signedVectorClass,
  spinWeight,
  type SignedVectorClass,
} from './SignedSpinDomain.js';
import type { Sign, SignedSpinClass, SignedSpinProduct } from './SignedSpinTypes.js';
import type { SignedSpinStartingPair } from './StartingPairTypes.js';

/** Validated data common to every primary assignment on this class. */
export interface SignedDomain extends SignedVectorClass {
  readonly field: FiniteField;
  readonly halfDimension: number;
  readonly coveringSign: Sign;
  readonly scalarExponent: bigint;
  /** Joint central and spinor weight before the individual flag completions. */
  readonly inputWeight: Sign;
  readonly additiveScale: Sign;
  readonly residual: Exclude<SignedSpinProduct['residual'], SignedSpinStartingPair>;
  readonly maximumTerms: number;
}

/** Check all class, Witt and scalar data before applying a vanishing test. */
export function signedDomain(
  q: number | bigint,
  product: SignedSpinProduct,
  point: SignedSpinClass,
): SignedDomain {
  const field = finiteField(q, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Signed induction requires odd characteristic');
  }
  const vector = signedVectorClass(point.primary, field.q, point.orientation);
  const { dimension, minus } = vector;
  const w = product.residualDimension,
    halfDimension = (dimension - w) / 4;
  if (
    !Number.isSafeInteger(w) ||
    w < 0 ||
    w === 2 ||
    !Number.isSafeInteger(halfDimension) ||
    halfDimension < 1
  ) {
    throw new RangeError(
      'The dimensions must give a GL(2m) factor and a self-twisted residual space',
    );
  }
  if (w % 2 === 0) {
    if (product.form !== 'split' && product.form !== 'nonsplit') {
      throw new RangeError('Specify the ambient even Witt form');
    }
    let witt = 1;
    if (product.form === 'nonsplit') {
      witt = -1;
    }
    if (witt * minus ** (dimension / 2) !== 1) {
      throw new RangeError(
        'A self-twisted product requires square determinant of the quadratic form',
      );
    }
  } else if (product.form !== undefined) {
    throw new RangeError('Only an even-dimensional space takes a Witt form');
  }
  if (w === 0) {
    checkedSign(product.maximalFamily, 'Reference maximal family');
  } else if (product.maximalFamily !== undefined) {
    throw new RangeError('Only maximal isotropic spaces in even dimension have two families');
  }
  let residual = product.residual;
  const needsResidual = w >= 3;
  if (needsResidual !== (residual !== undefined)) {
    throw new RangeError('Supply the ordered residual trace exactly in dimension three or higher');
  }

  let scalarExponent = 0n;
  let coveringSign: Sign = 1;
  let lift: Sign = 1;
  if (product.group === 'GSpin') {
    scalarExponent = integer(product.scalarExponent);
    if (scalarExponent % 2n !== 0n) {
      coveringSign = -1;
    }
    lift = checkedSign(point.lift, 'Input spin lift');
  } else if (product.group !== 'SO' || point.lift !== undefined) {
    throw new RangeError('Use SO without a lift or standard GSpin with its actual lift');
  }

  if (residual !== undefined && typeof residual !== 'function') {
    if (
      residual === null ||
      residual.fieldSize !== field.q ||
      residual.dimension !== w ||
      residual.coveringSign !== coveringSign ||
      typeof residual.residual !== 'function'
    ) {
      throw new RangeError(
        'A starting pair must have the residual dimension, field and covering sign',
      );
    }
    residual = residual.residual;
  }
  if (typeof point.complete !== 'function') {
    throw new RangeError('Supply the geometric frame completion marks');
  }
  const inputWeight = spinWeight(point.spinor, lift, coveringSign);
  const additiveScale = checkedSign(product.additiveCharacterSquareClass ?? 1, 'Additive scale');
  const maximumTerms = enumerationBudget(product.maximumTerms ?? 100_000, 'maximumTerms');
  return {
    ...vector,
    field,
    halfDimension,
    coveringSign,
    inputWeight,
    additiveScale,
    residual,
    scalarExponent,
    maximumTerms,
  };
}
