import type {
  CyclotomicHalfPolynomial as Poly,
  CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { specializeTheta } from '../../symbolic/EigenvalueSpecialization.js';
import type { ReeG2ClassFamily } from './Catalog.js';
import {
  green,
  localGreen,
  type Expansion,
  type InvolutionLabel,
  type Series,
  type TorusExpansion,
} from './Green.js';
import { fourierColumn, type FourierColumn } from './Fourier.js';
import { reeField } from './Marks.js';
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

function regularTerms(row: TorusExpansion, torus: ReeG2Torus) {
  const part = row.summands.find((x) => x.series.torus === torus);
  if (part === undefined) {
    return [];
  }
  const coefficient = one.scale(part.factor);
  if (row.character === 'regular') {
    return torus.actions.map((A) => term(coefficient, A.numerator, torus.order));
  }
  // Each quadratic character in this short orbit occurs twice.
  return involutions(torus, coefficient.scale(2), false);
}

// Trivial torus parameters have constant phase, also on regular families.
function trivialValue(series: Series, column: ReeG2ClassFamily) {
  switch (column.kind) {
    case 'unipotent':
      return green(series, column.label);
    case 'involution':
      return localGreen(series, column.label).scale(orderTwoOrbit(series.torus).length);
    case 'regular':
      if (column.domain !== series.torus) {
        return zero;
      }
      return one.scale(series.torus.actions.length);
  }
}

/** Combine the V, S and W returns once per column for the six-row family. */
export function familyValues(
  sources: Readonly<Record<ReeG2Torus['name'], Series>>,
  column: ReeG2ClassFamily,
  gauss: Poly,
): FourierColumn {
  return fourierColumn(
    column.label,
    gauss,
    trivialValue(sources.V, column),
    trivialValue(sources.S, column),
    trivialValue(sources.W, column),
  );
}

function quadraticValue(row: TorusExpansion, label: InvolutionLabel) {
  // A nontrivial quadratic character sums to −1 over the nonidentity
  // involutions of either R or S.
  return row.summands.reduce(
    (sum, { series, factor }) => sum.add(localGreen(series, label).scale(factor.neg())),
    zero,
  );
}

function valueTerms(
  row: Expansion,
  column: ReeG2ClassFamily,
  project: boolean,
  family: FourierColumn,
): ReeG2CharacterTerm[] {
  if (row.character === 'family') {
    if (project) {
      return constant(row, column, family.projection[row.index]);
    }
    return constant(row, column, family.ordinary[row.index]);
  }
  // On a unipotent class every torus character gives the same Green value.
  if (row.character === 'trivial' || column.kind === 'unipotent') {
    const value = row.summands.reduce(
      (sum, { series, factor }) => sum.add(trivialValue(series, column).scale(factor)),
      zero,
    );
    return constant(row, column, value);
  }
  if (column.kind === 'regular') {
    return regularTerms(row, column.domain);
  }
  if (row.domain !== undefined) {
    const { series, factor } = row.summands[0];
    return involutions(row.domain, localGreen(series, column.label).scale(factor), true);
  }
  return constant(row, column, quadraticValue(row, column.label));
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
  mParity: 0 | 1 | undefined,
  family: FourierColumn,
  row: Expansion,
  column: ReeG2ClassFamily,
  project: boolean,
): ReeG2CharacterExpression {
  const terms = Object.freeze(valueTerms(row, column, project, family));
  function polynomialValue(size: number | bigint, k: Residues = [], j: Residues = []): Poly {
    reeField(size, mParity);
    validate(row.domain, size, k);
    validate(column.domain, size, j);
    let sum = zero;
    for (const { coefficient, theta } of terms) {
      sum = sum.add(coefficient.scale(specializeTheta(theta, size, k, j)));
    }
    return sum;
  }
  let kind: ReeG2CharacterExpression['kind'] = 'irreducible';
  if (project && row.character === 'family') {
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
