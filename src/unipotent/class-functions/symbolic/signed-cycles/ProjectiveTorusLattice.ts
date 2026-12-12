import { lcm, safeNumber } from '../../../../algebra/Rational.js';
import type { RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { symbolicElement, symbolicFrobenius } from '../SymbolicElements.js';
import { symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import type { TorusSignedCycle } from './SignedCycleMatching.js';
import { freezeMatrix, integerInverse, multiply, type Matrix } from '../../../../algebra/Matrix.js';
import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';

/** Pullback from a projective ratio basis to the n natural GL/U weights. */
export interface ProjectiveCharacterLattice {
  readonly scalarModulus: LaurentPolynomial;
  readonly weights: Matrix;
  readonly frobenius: Matrix;
}

/**
 * Natural projective weights are lambda_i/lambda_n. Remove the prescribed
 * Frobenius sign first. The remaining action permutes the
 * lambda_i before subtracting its last image. Recover that single common
 * translation, rather than treating the ratios as a permutation frame.
 */
export function projectiveTorusAction(weights: Matrix, action: Matrix, step: 1 | -1): Matrix {
  const transformed = multiply(weights, action).map((row) => row.map((value) => step * value));
  const rows = new Map(weights.map((row, i) => [row.join(','), i]));
  for (const shift of weights) {
    const permutation = transformed.map((row) =>
      rows.get(row.map((v, i) => v + shift[i]).join(',')),
    );
    if (permutation.every((p) => p !== undefined) && new Set(permutation).size === weights.length) {
      return freezeMatrix(permutation.map((p) => weights.map((_, j) => step * Number(p === j))));
    }
  }
  throw new RangeError('The projective torus must lift to a permutation of the natural weights');
}

/**
 * Certify the primitive ratio basis and lift qF−I equivariantly to the covering torus.
 * A ratio lambda_i/lambda_n pulls back to e_i−e_n, so every resulting character
 * kills the scalar torus. Its rational points have order q−step.
 * @throws RangeError if the ratio frame is not a primitive basis ending in zero.
 */
export function projectiveCharacterLattice(
  weights: Matrix,
  action: Matrix,
  step: 1 | -1,
): ProjectiveCharacterLattice {
  if (weights.length !== action.length + 1 || weights.at(-1)?.some((value) => value !== 0)) {
    throw new RangeError('A projective chart needs n natural ratios ending in zero');
  }
  integerInverse(weights.slice(0, -1));
  const dimension = weights.length;
  const pullback = freezeMatrix(
    weights
      .slice(0, -1)
      .map((_, i) =>
        Array.from({ length: dimension }, (_, j) => Number(i === j) - Number(j === dimension - 1)),
      ),
  );
  return Object.freeze({
    scalarModulus: q.sub(step),
    weights: pullback,
    frobenius: projectiveTorusAction(weights, action, step),
  });
}

/** Original-X chart placeholders and their coupled rational-torus equations. */
export interface ProjectiveTorusChart {
  readonly coordinates: readonly SymbolicElement[];
  readonly torusConditions: readonly SymbolicClassCondition[];
}

/**
 * Give each original lattice coordinate a fresh name and a common containing
 * field. The field degree is the least common multiple of the signed return
 * periods. Reserve every class-variable name before constructing the chart,
 * then retain qF(t)=t as coupled equations rather than independent norm claims.
 * The GL/U and GSp covering matchers keep their own point constructions.
 */
export function projectiveTorusChart(
  torus: RootDatumSubcoset,
  elements: readonly SymbolicElement[],
  cycles: readonly Pick<TorusSignedCycle, 'length' | 'sign'>[],
): ProjectiveTorusChart {
  let degree = 1n;
  for (const cycle of cycles) {
    let period = cycle.length;
    if (cycle.sign === -1) {
      period *= 2;
    }
    degree = lcm(degree, BigInt(period));
  }

  const names = new Set(
    elements.flatMap((element) => element.variables.map((variable) => variable.name)),
  );
  const coordinates = Object.freeze(
    Array.from({ length: torus.W.rank }, (_, i) => {
      let name = 'z' + (i + 1);
      while (names.has(name)) {
        name = '_' + name;
      }
      return symbolicElement(name, { fieldDegree: safeNumber(degree) });
    }),
  );

  const image = symbolicMatrixImage(
    torus.F,
    coordinates.map((coordinate) => symbolicFrobenius(coordinate)),
  );
  const torusConditions = Object.freeze(
    image.map((value, i) =>
      Object.freeze({
        kind: 'equal' as const,
        left: value.expression,
        right: coordinates[i].expression,
      }),
    ),
  );

  return Object.freeze({ coordinates, torusConditions });
}
