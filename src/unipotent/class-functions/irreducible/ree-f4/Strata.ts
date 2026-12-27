import { determinantOneMinusVariable as determinant } from '../../../../algebra/CharacteristicPolynomial.js';
import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { LaurentPolynomial as P, ONE } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  identity,
  integerInverse,
  multiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { reeF4CharacterData } from '../../../exceptional/ReeF4Characters.js';
import { freezePolynomialMatrix } from '../../symbolic/TorusPhase.js';
import {
  cyclicLifts,
  embed,
  group,
  inField,
  minus,
  plus,
  reeGeometry,
  split,
  unitary,
  type ReeF4Chart,
} from './Tori.js';

/** Semisimple types of Himstedt–Huang, Appendix B, Tables B.7 and B.10. */
export type ReeF4Type =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18;

/** Connected finite centralizer, suppressing central cyclic factors. */
export type ReeF4Factor = 'ambient' | 'Suzuki' | 'SL2' | 'SU3' | 'torus';

export interface Stratum {
  readonly type: ReeF4Type;
  readonly factor: ReeF4Factor;
  readonly multiplicity: Value;
  readonly classes: readonly ReeF4Chart[];
  readonly characters: readonly ReeF4Chart[];
}

const regular: readonly ReeF4Type[] = [4, 11, 7, 18, 17, 9, 12, 16, 15, 14, 13];
const cyclicCentres = [
  { type: 2, factor: 'Suzuki', order: split, tori: [0, 5, 1] },
  { type: 8, factor: 'Suzuki', order: minus, tori: [5, 10, 6] },
  { type: 10, factor: 'Suzuki', order: plus, tori: [1, 6, 9] },
  { type: 3, factor: 'SL2', order: split, tori: [0, 2] },
  { type: 6, factor: 'SL2', order: unitary, tori: [2, 8] },
] as const;

function fixedChart(
  index: number,
  localOrder: number,
  vector: readonly number[],
  d: number,
): ReeF4Chart {
  return Object.freeze({
    torus: reeGeometry().tori[index],
    localOrder,
    numerator: freezePolynomialMatrix(vector.map((x) => [P.of(x)])),
    denominator: P.of(d),
  });
}

function ambient(): Stratum {
  const charts = reeGeometry().tori.map((torus) =>
    fixedChart(torus.index, torus.actions.length, [0, 0, 0, 0], 1),
  );
  return {
    type: 1,
    factor: 'ambient',
    multiplicity: Value.of(ONE),
    classes: charts,
    characters: charts,
  };
}

// Locate the unique order-three orbit in each incident torus independently.
// Its two choices are conjugate. The dual test is on coroots, with M transposed.
function cubic(mParity: 0 | 1): Stratum {
  const fixed = (dual: boolean) =>
    [2, 8, 7].map((index, i) => {
      let M = reeGeometry().tori[index].returnMatrix;
      let roots = group.W.roots;
      if (dual) {
        M = transpose(M);
        roots = group.W.coroots;
      }
      const sign = 1 - 2 * mParity;
      for (let code = 1; code < 81; code++) {
        const v = Array.from({ length: 4 }, (_, j) => Math.floor(code / 3 ** j) % 3);
        const dot = (r: readonly number[]) => r.reduce((s, x, j) => s + x * v[j], 0);
        if (
          M.every((r, j) => (sign * dot(r) - v[j]) % 3 === 0) &&
          roots.filter((r) => dot(r) % 3 === 0).length === 12
        ) {
          return fixedChart(index, [2, 6, 3][i], v, 3);
        }
      }
      throw new Error('Missing order-three Ree parameter');
    });
  return {
    type: 5,
    factor: 'SU3',
    multiplicity: Value.of(ONE),
    classes: fixed(false),
    characters: fixed(true),
  };
}

// The middle B₂ and the exchanged end nodes have centres of dimension two.
// In the first incident torus, find a conjugate of the centre whose restricted
// determinant is the required cyclic order. Carry BOTH frames by B and B⁻ᵀ.
function centre(spec: (typeof cyclicCentres)[number]): Stratum {
  const { weyl, tori } = reeGeometry();
  const { type, factor, order } = spec;
  const suzuki = factor === 'Suzuki';
  const axes = suzuki ? [0, 3] : [1, 2];
  const locals = suzuki ? [2, 4, 4] : [2, 2];
  const frame = identity(4).map((r) => axes.map((i) => r[i]));
  const dual = multiply(integerInverse(group.W.simplecoroots), frame);
  const classes: ReeF4Chart[] = [];
  const characters: ReeF4Chart[] = [];
  let A: Matrix | undefined;
  let H: Matrix | undefined;

  for (const [i, index] of spec.tori.entries()) {
    const torus = tori[index];
    const M = torus.returnMatrix;
    const localOrder = locals[i];
    for (const B of weyl) {
      const Y = multiply(B, frame);
      const MY = multiply(M, Y);
      if (A !== undefined && !equalMatrices(MY, multiply(Y, A))) {
        continue;
      }
      const inverse = integerInverse(B);
      if (A === undefined) {
        const restricted = multiply(inverse, MY).filter((_, j) => axes.includes(j));
        if (!equalMatrices(MY, multiply(Y, restricted))) {
          continue;
        }
        const d = determinant(restricted);
        if (!d.equals(order) && !d.equals(order.neg())) {
          continue;
        }
        A = restricted;
      }

      const X = multiply(transpose(inverse), dual);
      const MX = multiply(transpose(M), X);
      if (H === undefined) {
        H = multiply(group.W.simplecoroots, multiply(transpose(B), MX)).filter((_, j) =>
          axes.includes(j),
        );
      }
      if (!equalMatrices(MX, multiply(X, H))) {
        continue;
      }
      const chart = (basis: Matrix, action: Matrix) =>
        Object.freeze({
          torus,
          localOrder,
          denominator: order,
          numerator: embed(basis, cyclicLifts(action, order)),
        });
      classes.push(chart(Y, A));
      characters.push(chart(X, H));
      break;
    }
    if (classes.length !== i + 1) {
      throw new Error('No compatible Ree centre transport');
    }
  }
  const points = type === 6 ? order.sub(3) : order.sub(1);
  const orbits = type === 8 || type === 10 ? 4 : 2;
  return {
    type,
    factor,
    classes,
    characters,
    multiplicity: inField(points).scale(new Rational(1, orbits)),
  };
}

// Remove every singular orbit from T, weighted by |W(T)^F|/|W_H(T)^F|.
// Each remaining orbit is free. This computation precedes specialization.
function regularTori(singular: readonly Stratum[]): Stratum[] {
  const squares = new Map([
    [0, split],
    [8, unitary],
    [9, plus],
    [10, minus],
  ]);
  return reeGeometry().tori.map((torus, index) => {
    const det = reeF4CharacterData().torusDeterminants[index];
    const denominator = squares.get(index) ?? det.mul(det.coefficient(4) / 4n);
    const chart = (A: Matrix) =>
      Object.freeze({ torus, localOrder: 1, denominator, numerator: cyclicLifts(A, denominator) });
    let multiplicity = torus.order.scale(new Rational(1, torus.actions.length));
    for (const s of singular) {
      const c = s.classes.find((x) => x.torus === torus);
      if (c !== undefined) {
        multiplicity = multiplicity.add(s.multiplicity.scale(new Rational(-1, c.localOrder)));
      }
    }
    return {
      type: regular[index],
      factor: 'torus',
      multiplicity,
      classes: [chart(torus.returnMatrix)],
      characters: [chart(transpose(torus.returnMatrix))],
    };
  });
}

let common: readonly Stratum[] | undefined;
/** Build the two rational semisimple catalogs in the same order. Only the cubic charts depend on parity. */
export function reeStrata(mParity: 0 | 1): readonly Stratum[] {
  common ??= [ambient(), ...cyclicCentres.map(centre)];
  const singular = [...common, cubic(mParity)];
  return [...singular, ...regularTori(singular)].sort((a, b) => a.type - b.type);
}
