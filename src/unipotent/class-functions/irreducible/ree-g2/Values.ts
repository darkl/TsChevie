import type {
  CyclotomicHalfPolynomial as Poly,
  CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { ReeG2Frobenius } from '../../../../rootdata/ReeFrobenius.js';
import { specializeTheta } from '../../symbolic/EigenvalueSpecialization.js';
import type { ReeG2ClassFamily } from './Catalog.js';
import { contrast, green, localGreen, type Expansion, type InvolutionLabel } from './Green.js';
import { matrix, one, zero, type ReeG2Matrix, type ReeG2Torus, type Residues } from './Tori.js';

/** Phase kᵀNj / d in turns. Use [1] in place of an empty character or class tuple. */
export interface ReeG2Theta {
  readonly numerator: ReeG2Matrix;
  readonly denominator: Poly;
}

/** One exact coefficient times exp(2πi theta). */
export interface ReeG2CharacterTerm {
  readonly coefficient: Poly;
  readonly theta: ReeG2Theta;
}

/** Symbolic ordinary value on the specified regular domains and rational marks. */
export interface ReeG2CharacterExpression {
  readonly kind: 'irreducible' | 'uniform-projection';
  readonly characterDomain: ReeG2Torus | undefined;
  readonly column: ReeG2ClassFamily;
  /** An empty sum denotes zero on the same parameter domains. */
  readonly terms: readonly ReeG2CharacterTerm[];
  /** Evaluate only phases, keeping the half-power coefficients formal. */
  polynomialValue(fieldSize: number | bigint, character?: Residues, eigenvalues?: Residues): Poly;
  /** Evaluate the entire expression at a valid Ree field and canonical residue tuples. */
  specialize(
    fieldSize: number | bigint,
    character?: Residues,
    eigenvalues?: Residues,
  ): CyclotomicRadicalValue;
}

function term(coefficient: Poly, numerator: ReeG2Matrix, denominator: Poly) {
  return Object.freeze({ coefficient, theta: Object.freeze({ numerator, denominator }) });
}

function constant(row: Expansion, column: ReeG2ClassFamily, value: Poly) {
  if (value.isZero) {
    return [];
  }
  const shape = matrix(
    Array.from({ length: row.domain?.moduli.length ?? 1 }, () =>
      Array<Poly>(column.domain?.moduli.length ?? 1).fill(zero),
    ),
  );

  return [term(value, shape, one)];
}

// The rational Weyl group permutes the three nonzero order-two points
// of S, and fixes the unique involution of R. The same orbits on the
// dual side give the quadratic character values on regular classes.
function orderTwoOrbit(torus: ReeG2Torus) {
  switch (torus.name) {
    case 'R':
      return [[one]];
    case 'S':
      return [
        [one, zero],
        [zero, one],
        [one, one],
      ];
    default:
      return [];
  }
}

function involutions(torus: ReeG2Torus, coefficient: Poly, onDual: boolean) {
  return orderTwoOrbit(torus).map((v) =>
    term(coefficient, matrix(onDual ? v.map((x) => [x]) : [v]), one.scale(2)),
  );
}

function regularTerms(row: Expansion, torus: ReeG2Torus, column: ReeG2ClassFamily) {
  const part = row.summands.find((x) => x.series.torus === torus);
  if (part === undefined) {
    return [];
  }
  const coefficient = one.scale(part.factor);
  switch (row.character) {
    case 'regular':
      return torus.actions.map((A) => term(coefficient, A.numerator, torus.order));
    case 'quadratic':
      // Each character in this short orbit occurs twice.
      return involutions(torus, coefficient.scale(2), false);
    case 'trivial':
      return constant(row, column, coefficient.scale(torus.actions.length));
  }
}

function involutionValue(row: Expansion, label: InvolutionLabel) {
  let sum = zero;
  for (const { series, factor } of row.summands) {
    // The sum of any nontrivial quadratic character over the nonidentity
    // involutions is -1 on both R and S.
    let trace = -1;
    if (row.character === 'trivial') {
      trace = orderTwoOrbit(series.torus).length;
    }
    sum = sum.add(localGreen(series, label).scale(factor.mul(trace)));
  }
  return sum;
}

function valueTerms(
  row: Expansion,
  column: ReeG2ClassFamily,
  project: boolean,
): ReeG2CharacterTerm[] {
  if (column.kind === 'regular') {
    return regularTerms(row, column.domain, column);
  }
  let sum = zero;
  if (column.kind === 'unipotent') {
    for (const { series, factor } of row.summands) {
      sum = sum.add(green(series, column.label).scale(factor));
    }
  } else if (row.domain !== undefined) {
    const { series, factor } = row.summands[0];
    const coefficient = localGreen(series, column.label).scale(factor);
    return involutions(row.domain, coefficient, true);
  } else {
    sum = involutionValue(row, column.label);
  }

  if (row.pair !== undefined && !project) {
    sum = sum.add(contrast(row.pair, column.label));
  }
  return constant(row, column, sum);
}

function validate(torus: ReeG2Torus | undefined, size: number | bigint, residues: Residues) {
  if (torus !== undefined) {
    torus.orbit(size, residues);
  } else if (residues.length !== 0) {
    throw new RangeError('Fixed ²G₂ labels take no cyclic coordinates');
  }
}

/** Assemble a marked class value in the common torus coordinates, before choosing Q. */
export function expression(
  group: ReeG2Frobenius,
  row: Expansion,
  column: ReeG2ClassFamily,
  project: boolean,
): ReeG2CharacterExpression {
  const terms = Object.freeze(valueTerms(row, column, project));
  function polynomialValue(size: number | bigint, k: Residues = [], j: Residues = []): Poly {
    group.pullback(size);
    validate(row.domain, size, k);
    validate(column.domain, size, j);
    let sum = zero;
    for (const { coefficient, theta } of terms) {
      sum = sum.add(coefficient.scale(specializeTheta(theta, size, k, j)));
    }
    return sum;
  }
  let kind: ReeG2CharacterExpression['kind'] = 'irreducible';
  if (project && row.pair !== undefined) {
    kind = 'uniform-projection';
  }

  return Object.freeze({
    kind,
    characterDomain: row.domain,
    column,
    terms,
    polynomialValue,
    specialize(size: number | bigint, k?: Residues, j?: Residues): CyclotomicRadicalValue {
      return polynomialValue(size, k, j).evaluate(size);
    },
  });
}
