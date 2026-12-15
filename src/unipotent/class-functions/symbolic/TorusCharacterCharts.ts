import type {
  ProjectiveSymplecticParameter,
  ProjectiveSymplecticJordanParameter,
} from '../catalogs/projective/ProjectiveSymplecticExpressions.js';
import { integerInverse, type Matrix } from '../../../algebra/Matrix.js';
import { q, LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ProjectiveParameter } from '../catalogs/projective/ProjectiveExpressions.js';
import {
  projectiveCharacterLattice,
  type ProjectiveCharacterLattice,
} from './signed-cycles/ProjectiveTorusLattice.js';
import type { SpecialLinearParameter } from '../catalogs/SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from '../catalogs/SpecialUnitaryDomain.js';
import { typeATorusCycles } from './signed-cycles/SignedCycleMatching.js';
import type { UnitaryJordanParameter } from '../catalogs/UnitaryClassCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { DeligneLusztigExpression } from './GeneralLinearExpression.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
  SymplecticExpressionParameter,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
  EvenOrthogonalRegularCycleParameter,
} from './ConstrainedExpressionTypes.js';
import { evenOrthogonalFrame, signedCycleFrame } from './signed-cycles/SignedCycleFrame.js';

/** Supported formulas with a certified defining-weight chart in the original character lattice. */
export type TorusCharacterExpression =
  | DeligneLusztigExpression
  | ConstrainedDeligneLusztigExpression<
      | UnitaryJordanParameter
      | SymplecticExpressionParameter
      | OddOrthogonalRegularCycleParameter
      | OddOrthogonalJordanParameter
      | EvenOrthogonalRegularCycleParameter
      | EvenOrthogonalJordanParameter
    >;

/** Formula accepted by a full character-lattice presentation, including determinant kernels and projective scalar quotients. */
export type TorusCharacterPresentationInput =
  | TorusCharacterExpression
  | ConstrainedDeligneLusztigExpression<
      | SpecialLinearParameter
      | SpecialUnitaryParameter
      | ProjectiveParameter
      | ProjectiveSymplecticParameter
      | ProjectiveSymplecticJordanParameter
    >;

/** Original integral basis and the formula's possibly shorter torus-coordinate chart. */
export interface TorusCharacterChart {
  readonly frame: Matrix;
  readonly coordinates: Matrix;
  /** Index of the common multiplier weight in frame, when present. */
  readonly similitudeCoordinate?: number;
  /** Polynomial theta-coordinate exponents of an extending GL/U determinant character. */
  readonly determinantRelation?: readonly LaurentPolynomial[];
  /** Covering natural weights and scalar modulus for the adjoint type-A quotient. */
  readonly scalarPullback?: ProjectiveCharacterLattice;
}

type ConstrainedChart = ConstrainedDeligneLusztigExpression<ConstrainedParameter>;
type ChartProvider = (expression: ConstrainedChart) => TorusCharacterChart;

/**
 * The n natural weights in SL/SU sum to zero; the first n−1 are a primitive basis.
 * On a length-d cycle the determinant is the product of x, x^(step*q), … .
 * Its exponent sum records the determinant twist that becomes trivial after restriction.
 */
function determinantCharacterChart(
  expression: ConstrainedChart,
  step: 1 | -1,
): TorusCharacterChart {
  const weights = expression.weightFrame;
  const rank = expression.group.rank;
  if (
    weights.length !== rank + 1 ||
    !weights[0].every((_, i) => weights.reduce((sum, row) => sum + BigInt(row[i]), 0n) === 0n)
  ) {
    throw new RangeError('A determinant-one chart needs the n natural weights with sum zero');
  }
  const frame = weights.slice(0, -1);
  integerInverse(frame);
  const cycles = typeATorusCycles(weights, expression.torus.F, step);
  if (
    cycles.length !== expression.coordinateWeights.length ||
    cycles.some((cycle, i) =>
      weights[cycle.indices[0]].some((value, j) => value !== expression.coordinateWeights[i][j]),
    )
  ) {
    throw new RangeError('Determinant character coordinates must follow the natural torus cycles');
  }
  const determinantRelation = Object.freeze(
    cycles.map((cycle) => {
      let sum = new LaurentPolynomial([0]);
      let power = new LaurentPolynomial([1]);
      for (let i = 0; i < cycle.length; i++) {
        sum = sum.add(power);
        power = power.mul(q).mul(step);
      }
      return sum;
    }),
  );
  return { frame, coordinates: expression.coordinateWeights, determinantRelation };
}

/** The first n−1 natural ratios are a primitive basis of the adjoint character lattice. */
function projectiveCharacterChart(expression: ConstrainedChart, step: 1 | -1): TorusCharacterChart {
  return {
    frame: expression.weightFrame.slice(0, -1),
    coordinates: expression.coordinateWeights,
    scalarPullback: projectiveCharacterLattice(expression.weightFrame, expression.torus.F, step),
  };
}

const chartProviders: Partial<Record<ConstrainedParameter['kind'], ChartProvider>> = {
  'projective-symplectic': (expression) => ({
    frame: expression.weightFrame,
    coordinates: expression.coordinateWeights,
  }),
  'projective-linear': (expression) => projectiveCharacterChart(expression, 1),
  'projective-unitary': (expression) => projectiveCharacterChart(expression, -1),
  'special-linear': (expression) => determinantCharacterChart(expression, 1),
  'special-unitary': (expression) => determinantCharacterChart(expression, -1),
  unitary: (expression) => ({
    frame: expression.weightFrame,
    coordinates: expression.coordinateWeights,
  }),
  'odd-orthogonal': (expression) => ({
    frame: signedCycleFrame(expression.group, expression.coset, 'B').weights,
    coordinates: expression.coordinateWeights,
  }),
  'even-orthogonal': (expression) => ({
    frame: evenOrthogonalFrame(expression.group).weights,
    coordinates: expression.coordinateWeights,
  }),
  symplectic: (expression) => {
    const frame = signedCycleFrame(expression.group, expression.coset, 'C');
    if (frame.similitude) {
      return {
        frame: frame.weights,
        coordinates: expression.coordinateWeights,
        similitudeCoordinate: frame.weights.length - 1,
      };
    }
    return { frame: frame.weights, coordinates: expression.coordinateWeights };
  },
};

/**
 * Resolve a GL/U, SL/SU, PGL/PGU, PGSp, split Sp/GSp or supported SO chart in the caller's integral lattice.
 * The paired-lattice certificates preserve the SO vector form and the coupled GSp multiplier row.
 * Even SO charts use the expression's full torus Frobenius, including a nonsplit outer sign.
 * @throws RangeError for a chart without a certified primitive lattice basis.
 */
export function torusCharacterChart(
  expression: TorusCharacterPresentationInput,
): TorusCharacterChart {
  if ('torusCycles' in expression) {
    return {
      frame: expression.naturalWeights,
      coordinates: expression.torusCycles.map((cycle) => expression.naturalWeights[cycle[0]]),
    };
  }
  const provider = chartProviders[expression.parameter.kind];
  if (provider === undefined) {
    throw new RangeError('Character parameters require a certified defining-weight torus chart');
  }
  return provider(expression);
}

/**
 * Validate one distinct ASCII identifier per ordered character generator.
 * Omitted names become k1, k2, ...; returned names are independent of the field size.
 * @throws RangeError for a wrong count, invalid identifier or repeated name.
 */
export function characterParameterNames(
  size: number,
  names?: readonly string[],
): readonly string[] {
  let labels: readonly string[];
  if (names === undefined) {
    labels = Array.from({ length: size }, (_, i) => 'k' + (i + 1));
  } else {
    labels = names;
  }
  if (labels.length !== size) {
    throw new RangeError('A torus character needs one name per generator');
  }
  const used = new Set<string>();
  for (const name of labels) {
    if (typeof name !== 'string' || !/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) {
      throw new RangeError('A character parameter name must be an identifier');
    }
    if (used.has(name)) {
      throw new RangeError('Character parameter names must be distinct');
    }
    used.add(name);
  }
  return Object.freeze([...labels]);
}
