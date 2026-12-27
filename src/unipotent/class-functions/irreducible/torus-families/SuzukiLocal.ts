import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { ONE, q as t, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { reeF4FieldPolynomial as inField } from '../../../exceptional/ReeF4Green.js';

export const field = t.pow(2).mul(2);
export const split = field.sub(1);
export const minus = field.sub(t.mul(2)).add(1);
export const plus = field.add(t.mul(2)).add(1);

/** Suzuki degrees and unipotent centralizers, optionally with a commuting central torus. */
export function suzukiLocal(d: LaurentPolynomial = ONE) {
  const odd = d.mul(split).mul(field.pow(2).add(1));
  const eta = t.mul(split);
  const regular = field.mul(2).mul(d);
  return {
    odd,
    rows: { '1': ONE, '+': eta, '-': eta, St: field.pow(2) },
    columns: {
      '1': odd.mul(field.pow(2)),
      involution: d.mul(field.pow(2)),
      '+': regular,
      '-': regular,
    },
  };
}

const one = new Value([1]);
const Q = inField(field);
const r = inField(t.mul(2));
const imaginaryT = inField(t).scale(CyclotomicNumber.rootOfUnity(4));

/** Green column in the relative ²F₄ torus order d₀,d₋,d₊. */
export function suzukiGreen(label: string): Value[] {
  if (label === '1') {
    return [
      Q.shift(1).add(one),
      inField(split.mul(plus)).scale(-1),
      inField(split.mul(minus)).scale(-1),
    ];
  }
  if (label === 'involution') {
    return [one, one.add(r), one.add(r.scale(-1))];
  }
  return [one, one, one];
}

/** Four times the coefficients of the uniform part in the same torus order. */
export function suzukiWeights(label: string): number[] {
  if (label === '+' || label === '-') {
    return [0, -1, 1];
  }
  if (label === 'St') {
    return [2, -1, -1];
  }
  return [2, 1, 1];
}

/** The conjugate cuspidal rows and inverse regular classes use the same ordering. */
export function suzukiDirection(label: string): number {
  if (label === '+') {
    return 1;
  }
  if (label === '-') {
    return -1;
  }
  return 0;
}

/** Half the signed difference on a regular Suzuki class. */
export function suzukiCorrection(direction: number): Value {
  return imaginaryT.scale(direction);
}

/** Rational normalizer action on the cyclic Suzuki factor and its dual. */
export function suzukiPowers(isSplit: boolean): Value[] {
  const powers = [one, one.scale(-1)];
  if (!isSplit) {
    powers.push(Q, Q.scale(-1));
  }
  return powers;
}
