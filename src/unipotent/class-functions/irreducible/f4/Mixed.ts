import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { signedCharacterData } from '../../../classical/characters/SignedCharacters.js';
import { signedFrame } from './LocalReturns.js';
import { ambientIndex } from './Weyl.js';
import type { LocalModel } from './Factors.js';
import type { Column } from './Fourier.js';

/** Optional independent check of the 42 × 2 column against its ambient S₄ action. */
export interface F4ClassComparison {
  /** Parity of γ for the transposition support, equivalently +1 if |C_G(tu)|=8q⁸ for the commuting B₄ involution. */
  readonly transpositionSign?: 1 | -1;
}

/** Seven mixed cuspidal coordinates in AC order. The unipotent restriction comes from the native Fourier block. */
export function cuspidalValue(slot: number, column: Column, comparison: F4ClassComparison): Value {
  const { mark, transpositionSign, domain } = column.family;
  const { qMod12 } = domain.field;
  if (slot === 35 && mark?.kind === 'dihedral') {
    let value = q.pow(4);
    if (!mark.central && !mark.rotation) {
      value = value.neg();
    }
    return Value.of(value);
  }
  if ((slot === 31 || slot === 32) && mark?.kind === 'four-cycle') {
    const eta = (-1) ** ((qMod12 - 1) / 2);
    const power = (2 * slot - 63) * mark.exponent;
    return Value.of(q.pow(2).mul(eta)).scale(CyclotomicNumber.rootOfUnity(4, power));
  }
  if ((slot === 33 || slot === 34) && mark?.kind === 'cyclic' && mark.order === 3) {
    return Value.of(q.pow(2)).scale(CyclotomicNumber.rootOfUnity(3, (slot - 32) * mark.exponent));
  }
  if (slot === 30 && transpositionSign !== undefined) {
    if (
      comparison.transpositionSign !== undefined &&
      comparison.transpositionSign !== transpositionSign
    ) {
      throw new RangeError(
        'The supplied transposition parity disagrees with the marked 42 × 2 class',
      );
    }
    return Value.of(q.pow(3).mul(transpositionSign));
  }
  return new Value([]);
}

/** Odd relative coordinates vanish off the two-long-root support of §7. */
export function hasOddSupport(column: Column): boolean {
  const { domain, label, mark, semisimple } = column.family;
  if (semisimple || domain.componentOrder === 1 || domain.componentOrder === 3) {
    return false;
  }
  if (domain.type === 'B4') {
    if (mark?.kind === 'dihedral') {
      return mark.central;
    }
    return /^(522|22221|9|441)\(/.test(label);
  }
  if (domain.type === 'C3+A1' || domain.type === 'B2+A1') {
    return label.endsWith(',2');
  }
  return mark !== undefined;
}

/** Read an ambient almost value without changing the native unipotent normalization. */
export function almostValue(
  model: LocalModel,
  slot: number,
  column: Column,
  comparison: F4ClassComparison,
): Value {
  if (!Number.isInteger(slot) || slot < 0 || slot >= model.labels.length) {
    throw new RangeError('Use a zero-based F4 almost-character index in 0..36');
  }
  if (column.family.domain.type === 'F4') {
    return model.almost(slot, column.columns[0]);
  }
  if (slot < model.principal) {
    return column.principal(slot);
  }
  if (slot >= 30) {
    return cuspidalValue(slot, column, comparison);
  }
  if (column.family.domain.field.qMod12 % 2 === 0) {
    return evenRelative(slot, column);
  }
  const frame = signedFrame(column);
  if (!frame) {
    return new Value([]);
  }
  // The eight ordered frames permute the ambient relative elements
  // by conjugation. Their common factor cancels the Weyl denominator.
  let sum = new Value([]);
  for (const { ordered, value } of frame.twists) {
    const weight = middleColumn(ordered)[slot - 25];
    sum = sum.add(value.scale(weight));
  }
  return sum.scale(new Rational(1, frame.twists.length));
}

function evenRelative(slot: number, column: Column): Value {
  const { domain } = column.family;
  if (domain.type !== 'B2' && domain.type !== 'B3' && domain.type !== 'C3') {
    return new Value([]);
  }
  const i = slot - 25;
  const model = column.factors[0].model;
  const u = column.columns[0];
  if (domain.type === 'B2') {
    return model.almost(5, u).scale(middleColumn(domain.centralizer.F)[i]);
  }
  const v = relativeColumns;
  let a = v.t;
  if (domain.type === 'C3') {
    a = v.l;
  }
  let plus = v.identity[i] - a[i],
    minus = v.identity[i] + a[i];
  if (domain.torusOrder.equals(q.add(1))) {
    plus = -v.z[i] - a[i];
    minus = v.z[i] - a[i];
  }
  return model
    .almost(10, u)
    .scale(plus / 2)
    .add(model.almost(11, u).scale(minus / 2));
}

// Formula (4) is the signed rank-two table in the relative AC order.
// Read the two reflection classes by length in the ambient lattice.
const relativeColumns = (() => {
  const table = signedCharacterData(2);
  const column = (j: number) => [3, 1, 0, 4, 2].map((i) => Number(table.characters[i][j]));
  return { identity: column(0), z: column(2), l: column(1), t: column(3), quarter: column(4) };
})();

/** Induction of the last almost row of the middle Levi into slots 25..29. */
export function middleColumn(matrix: Matrix): readonly number[] {
  switch (ambientIndex(matrix)) {
    case 0:
      return relativeColumns.identity;
    case 2:
      return relativeColumns.z;
    case 11:
      return relativeColumns.l;
    case 16:
      return relativeColumns.t;
    case 22:
      return relativeColumns.quarter;
    default:
      throw new Error('The return does not fix the embedded middle pair');
  }
}
