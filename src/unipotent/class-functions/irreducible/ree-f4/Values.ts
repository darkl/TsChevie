import type { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import { identity, type Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { reeF4CharacterData } from '../../../exceptional/ReeF4Characters.js';
import { root2 } from '../../../exceptional/ReeF4Green.js';
import {
  freezePolynomialMatrix,
  torusEvaluation,
  torusPhaseNumerator,
  type TorusEvaluation,
} from '../../symbolic/TorusPhase.js';
import type { ReeF4CharacterFamily, ReeF4ClassFamily } from './Catalog.js';
import {
  suzukiSign,
  imaginary,
  one,
  reeProviders,
  suzukiIndex,
  zero,
  type ReeColumnValues,
} from './Green.js';
import type { ReeF4Domain } from './Parameters.js';
import { field, inField, type ReeF4Chart } from './Tori.js';

/** Phase kᵀNj/d in turns, in powers of √Q. Use [1] for the empty digit tuple. */
export interface ReeF4Theta {
  readonly numerator: readonly (readonly Value[])[];
  readonly denominator: Value;
}

/** One exact coefficient times exp(2πi theta). Repeated phases retain their orbit weights. */
export interface ReeF4CharacterTerm {
  readonly coefficient: Value;
  readonly theta: ReeF4Theta;
}

/** Ordinary value or its principal torus projection on a marked Jordan family. */
export interface ReeF4CharacterExpression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterDomain: ReeF4Domain;
  readonly column: ReeF4ClassFamily;
  /** Empty for zero. The same admissibility checks apply even when all coefficients vanish. */
  readonly terms: readonly ReeF4CharacterTerm[];
}

type Row = Pick<ReeF4CharacterFamily, 'domain' | 'label'>;

function phase(x: ReeF4Chart, y: ReeF4Chart, A: Matrix): ReeF4Theta {
  const matrix = torusPhaseNumerator(x.numerator, y.numerator, x.torus.returnMatrix, A);
  // xD and Dy are integral polynomial lifts on moving charts. The two
  // order-three fixed charts use the branch condition instead. Retain 9
  // in that case, since the phase depends on the finer residue of t.
  let divisor = ONE;
  if (x.denominator.degree > 0) {
    divisor = x.denominator;
  } else if (y.denominator.degree > 0) {
    divisor = y.denominator;
  }
  return Object.freeze({
    numerator: freezePolynomialMatrix(
      matrix.map((row) => row.map((p) => inField(p.divExact(divisor)))),
    ),
    denominator: inField(x.denominator.mul(y.denominator).divExact(divisor)),
  });
}

const cache = new WeakMap<ReeF4Chart, WeakMap<ReeF4Chart, readonly ReeF4Theta[]>>();
function phases(x: ReeF4Chart, y: ReeF4Chart) {
  let columns = cache.get(x);
  if (columns === undefined) {
    columns = new WeakMap();
    cache.set(x, columns);
  }
  let result = columns.get(y);
  if (result === undefined) {
    result = x.torus.actions.map((A) => phase(x, y, A));
    columns.set(y, result);
  }
  return result;
}

function constant(row: Row, column: ReeF4ClassFamily, coefficient: Value) {
  if (coefficient.isZero) {
    return [];
  }
  const numerator = freezePolynomialMatrix(
    Array.from({ length: Math.max(1, row.domain.moduli.length) }, () =>
      Array<Value>(Math.max(1, column.domain.moduli.length)).fill(zero),
    ),
  );
  const theta = Object.freeze({ numerator, denominator: one });
  return [Object.freeze({ coefficient, theta })];
}

function sign(domain: ReeF4Domain) {
  if (domain.factor === 'torus') {
    const { index } = domain.charts[0].torus;
    return Number(reeF4CharacterData().torusDeterminants[index].coefficient(4) / 4n);
  }
  if (domain.type === 2 || domain.type === 3) {
    return 1;
  }
  return -1;
}

// Invert the ordinary Green expansions of the proper dual centralizer.
// Each entry multiplies the corresponding ambient Deligne–Lusztig character.
function weights({ domain, label }: Row) {
  const epsilon = sign(domain);
  const scaled = (v: number[], d: number) => v.map((a) => new Rational(epsilon * a, d));
  switch (domain.factor) {
    case 'torus':
      return scaled([1], 1);
    case 'SL2':
      return scaled([1, label === '1' ? 1 : -1], 2);
    case 'SU3': {
      if (label === 'lambda') {
        return scaled([0, 1, -1], 3);
      }
      if (label === 'St') {
        return scaled([3, -1, -2], 6);
      }
      return scaled([3, 1, 2], 6);
    }
    case 'Suzuki': {
      if (label === '+' || label === '-') {
        return scaled([0, -1, 1], 4);
      }
      if (label === 'St') {
        return scaled([2, -1, -1], 4);
      }
      return scaled([2, 1, 1], 4);
    }
    case 'ambient':
      throw new Error('Use the ambient Fourier block');
  }
}

function pure(row: Row, column: ReeF4ClassFamily, data: ReeColumnValues, ordered: boolean) {
  const w = weights(row);
  let result = row.domain.charts.reduce(
    (s, x, i) => s.add(data.green[x.torus.index].scale(w[i])),
    zero,
  );
  const direction = suzukiSign(row);
  if (ordered && direction !== 0) {
    const { R } = reeProviders();
    const j = R.columnNames.indexOf(column.label);
    const c = imaginary.mul(root2).mul(new Rational(direction * sign(row.domain), 2));
    result = result.add(R.scalar[12 + suzukiIndex(row.domain)][j].scale(c));
  }
  return result;
}

// Only the matching Suzuki centre sees the cuspidal difference. The first
// transported charts use the same B on points and B⁻ᵀ on dual points.
// Its orbit is ±1 or ±1, ±Q. The pure-column epsilon does not occur here.
function correction(row: Row, column: ReeF4ClassFamily) {
  const sigma = suzukiSign(row) * suzukiSign(column);
  if (sigma === 0 || row.domain.type !== column.domain.type) {
    return [];
  }
  const base = phase(row.domain.charts[0], column.domain.charts[0], identity(4));
  const powers = [one, one.scale(-1)];
  if (row.domain.type !== 2) {
    const Q = inField(field);
    powers.push(Q, Q.scale(-1));
  }
  const coefficient = one.shift(0.5).scale(imaginary.mul(root2).mul(new Rational(sigma, 2)));
  return powers.map((p) => {
    const numerator = freezePolynomialMatrix([[base.numerator[0][0].mul(p)]]);
    const theta = Object.freeze({ numerator, denominator: base.denominator });
    return Object.freeze({ theta, coefficient });
  });
}

function terms(row: Row, column: ReeF4ClassFamily, data: ReeColumnValues, ordered: boolean) {
  if (row.domain.factor === 'ambient') {
    const j = reeProviders().V.rowNames.indexOf(row.label);
    const values = data.ambient();
    return constant(row, column, ordered ? values.ordinary[j] : values.uniform[j]);
  }
  if (column.domain.factor === 'ambient') {
    return constant(row, column, pure(row, column, data, ordered));
  }

  const result: ReeF4CharacterTerm[] = [];
  const w = weights(row);
  for (const [i, x] of row.domain.charts.entries()) {
    const j = column.domain.charts.findIndex((y) => x.torus === y.torus);
    if (j < 0 || w[i].numerator === 0n) {
      continue;
    }
    const y = column.domain.charts[j];
    const coefficient = data.green[j].scale(w[i].div(y.localOrder));
    for (const theta of phases(x, y)) {
      result.push(Object.freeze({ coefficient, theta }));
    }
  }
  if (ordered) {
    result.push(...correction(row, column));
  }
  return result;
}

/** Pair the two parameters in each shared torus and retain exact Green coefficients. */
export function reeExpression(
  row: Row,
  column: ReeF4ClassFamily,
  data: ReeColumnValues,
  ordered: boolean,
): ReeF4CharacterExpression {
  const summands = Object.freeze(terms(row, column, data, ordered));
  const evaluation = torusEvaluation(summands, (size, k, j) => {
    row.domain.coordinates(size, k);
    column.domain.coordinates(size, j);
  });
  const kind = ordered ? 'irreducible' : 'uniform-projection';
  return Object.freeze({
    kind,
    characterDomain: row.domain,
    column,
    terms: summands,
    ...evaluation,
  });
}
