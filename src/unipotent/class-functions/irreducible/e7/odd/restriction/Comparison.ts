import { CyclotomicHalfPolynomial as Value } from '../../../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber as Cyc } from '../../../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../../../algebra/Rational.js';
import type { OddE7Field } from '../Green.js';

/** E₆ labels with nonzero projection and a residual correction. */
export const slots = [3, 6, 17, 18, 19, 28, 29, 30] as const;
/** Type 6, in the common one-based E₆ order of Theorem 9.1. */
export interface OddE7ComparisonLabel extends OddE7Field {
  readonly slot: (typeof slots)[number];
  /** Return on the connected E₆ centralizer, positive for split. */
  readonly delta: 1 | -1;
  /** Choose one Gauss root throughout. Positive means √q or i√q. */
  readonly gaussSign?: 1 | -1;
}
/** First lift relative to the positive 3A₁ seed, or its diagonal conjugate.
 * Central translation acts independently of the lift bit. */
export type OddE7ComparisonMark = {
  readonly lift: 0 | 1;
  readonly central?: boolean;
} & (
  | {
      readonly fibre: 'E7(a5)';
      readonly order: 1 | 2 | 3;
    }
  | {
      /** Regular A₅A₂ for p > 3 and regular unipotent for p = 3. */
      readonly fibre: 'regular-six';
      /** Lang power of the order-three part from the inverse-stable origin. */
      readonly cubic: 0 | 1 | 2;
    }
);
/** Ordered constituents and their two separate contributions to the difference. */
export interface OddE7Pair {
  readonly parent: Value;
  readonly projection: Value;
  readonly correction: Value;
  readonly difference: Value;
  readonly plus: Value;
  readonly minus: Value;
}
/** The fixed additive-character cube on the first or the diagonally translated lift. */
export function gaussCube(field: OddE7Field, sign: 1 | -1, lift: 0 | 1): Value {
  const phase = Cyc.rootOfUnity(4, 3 * Number(field.qMod12 % 4 === 3)).mul(sign * (-1) ** lift);
  return new Value([phase], 1.5);
}
const sixth = new Rational(1, 6);
const half = new Rational(1, 2);

function first(i: number, order: number, delta: number) {
  const m = [2, 0, -1][order - 1];
  const value = [
    [0, 1, 0, 1, 2, 0, 0, 0],
    [0, 0, 1, 0, 0, 1, 0, 0],
    [1, 0, 0, 0, 0, 0, 1, 1],
  ][order - 1][i];
  const projection = [2, -1, 3, -1, -2, 3, 2, 2][i] - 2 * m * [1, 1, 0, 1, 2, 0, 1, 1][i];
  const x = [2, -1, -3, -1, -2, -3, 2, 2][i];
  return {
    parent: new Value([delta * value], 7),
    projection: new Value([projection], 7).scale(sixth),
    correction: new Value([x * [1, -1, 1][order - 1]], 9).scale(sixth),
  };
}

function second(i: number, j: number, delta: number, q: number) {
  const rho = 1 - 2 * Number(q % 3 === 2);
  const r0 = rho * Number(q % 3 !== 0);
  const z = Cyc.rootOfUnity(3, j);
  const U = [2, 1, 0, 1, -1, 0, -1, -1][i],
    V = [2, -1, 0, -1, 1, 0, -1, -1][i];
  const c = z
    .mul([-1, 1, 0, 1, -1, 0, 2, -1][i])
    .add(z.conjugate().mul([-1, 1, 0, 1, -1, 0, -1, 2][i]));
  const b = rho * [-2, -2, 0, -2, 2, 0, 1, 1][i];
  const t = 3 * rho * (Number(i === 6) - Number(i === 7));
  const y = z.mul(b + t).add(z.conjugate().mul(b - t));
  return {
    parent: new Value([r0 * U]).add(new Value([c], 3)).scale(new Rational(delta, 3)),
    projection: new Value([new Rational(r0 * V, 3)]),
    correction: new Value([y], 2).scale(sixth),
  };
}

/**
 * The two exceptional fibres of the split E₆-label restrictions, including q = 3.
 * Equations (27) and (28) give the projection and parent. Add the three
 * residual lines once, before dividing into the two irreducible values.
 * @example const pair = oddE7Comparison(
 *   { qMod12: 5, delta: 1, slot: 3 },
 *   { fibre: 'regular-six', cubic: 0, lift: 0 },
 * );
 * pair.plus.evaluate(5).toString(); // '(-42) + (40)*sqrt(5)'
 */
export function oddE7Comparison(label: OddE7ComparisonLabel, mark: OddE7ComparisonMark): OddE7Pair {
  const { delta, qMod12: q, slot, gaussSign = 1 } = label;
  const i = slots.indexOf(slot);
  if (
    i < 0 ||
    Math.abs(delta) !== 1 ||
    Math.abs(gaussSign) !== 1 ||
    ![1, 3, 5, 7, 9, 11].includes(q) ||
    ![0, 1].includes(mark.lift)
  ) {
    throw new RangeError('Expected a signed E₆ comparison label, an odd residue and a lift bit');
  }
  let data: ReturnType<typeof first>;
  if (mark.fibre === 'E7(a5)' && [1, 2, 3].includes(mark.order)) {
    data = first(i, mark.order, delta);
  } else if (mark.fibre === 'regular-six' && [0, 1, 2].includes(mark.cubic)) {
    data = second(i, mark.cubic, delta, q);
  } else {
    throw new RangeError('Choose an S₃ order or an order-three exponent on its own fibre');
  }
  let central = 1;
  if (mark.central === true) {
    central = (-1) ** ((delta * q - 1) / 2);
  }
  const cube = gaussCube(label, gaussSign, mark.lift).scale(central);
  const parent = data.parent.scale(central);
  const projection = cube.mul(data.projection),
    correction = cube.mul(data.correction);
  const difference = projection.add(correction);
  return Object.freeze({
    parent,
    projection,
    correction,
    difference,
    plus: parent.add(difference).scale(half),
    minus: parent.add(difference.scale(-1)).scale(half),
  });
}
