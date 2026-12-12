import {
  identity as identityMatrix,
  freezeMatrix,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { lcm, safeNumber } from '../../../../algebra/Rational.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import {
  projectiveUnitaryClassDomain,
  projectiveLinearClassDomain,
} from '../../GeneralLinearClassFrame.js';
import { linearClassEntries } from '../../GeneralLinearClasses.js';
import type { ProjectiveUnitaryParameter } from '../../catalogs/projective/ProjectiveUnitaryTypes.js';
import type { ProjectiveLinearParameter } from '../../catalogs/projective/ProjectiveLinearTypes.js';
import type {
  ProjectiveDeligneLusztigExpression,
  ProjectiveUnitaryDeligneLusztigExpression,
  ProjectiveFormula,
  ProjectiveParameter,
  SpecializedProjectiveExpression,
} from '../../catalogs/projective/ProjectiveExpressions.js';
import {
  scalarFixedProfileCounter,
  projectiveClassMultiplicity,
} from '../../catalogs/projective/ScalarOrbitCounts.js';
import {
  projectiveSpectrum,
  projectiveRationalKey,
} from '../../catalogs/projective/ScalarStabilizer.js';
import { generalLinearExpressionTerms } from '../GeneralLinearTerms.js';
import { specializeExpressionTerms } from '../EigenvalueSpecialization.js';
import { orbitConditions } from '../PrimarySpectrum.js';
import {
  elementProduct,
  elementPower,
  immutableElement,
  elementRecord,
  symbolicPointKey,
  thetaExpression,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement, symbolicFrobenius } from '../SymbolicElements.js';
import { symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../ExpressionTypes.js';
import type { SymbolicClassCondition, SymbolicElement } from '../SymbolicElementTypes.js';
import { typeATorusCycles } from './SignedCycleMatching.js';
import {
  normalizedTypeAPrimary,
  typeAMatchingBlocks,
  unitaryPhases,
} from './TypeAPrimaryMatching.js';
import { signedBlockMatches } from './SignedBlockMatching.js';
import type { SignedCycleMatch } from './SignedCycleData.js';

/**
 * Natural projective weights are lambda_i/lambda_n. Remove the prescribed
 * Frobenius sign first. The remaining action permutes the
 * lambda_i before subtracting its last image. Recover that single common
 * translation, rather than treating the ratios as a permutation frame.
 */
function liftedPermutation(weights: Matrix, action: Matrix, step: 1 | -1): Matrix {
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

interface Contribution {
  readonly point: readonly SymbolicElement[];
  readonly coefficient: LaurentPolynomial;
}

/**
 * Lift one fixed GL or U Jordan class, then project its matches to the
 * adjoint character lattice. The full-group sum already supplies the component weights:
 * merge equal projected arguments by adding coefficients, with no additional
 * scalar orbit sum, stabilizer factor, or averaging.
 */
function projectiveData<P extends ProjectiveParameter>(
  domain: ReturnType<typeof projectiveLinearClassDomain>,
  word: readonly number[],
  supplied: P,
  maximumTerms: number,
  step: 1 | -1,
  parameterOf: (
    primary: ProjectiveParameter['primary'],
    conditions: readonly SymbolicClassCondition[],
  ) => P,
): ConstrainedExpressionData<P> & Omit<ProjectiveFormula<P>, 'specialize'> {
  const { group, coset, weights } = domain;
  const dimension = weights.length;
  let family: 'GL' | 'U' = 'GL';
  if (step === -1) {
    family = 'U';
  }
  const entries = linearClassEntries(dimension, supplied.primary, family);
  if (
    !Number.isSafeInteger(supplied.scalarOrder) ||
    supplied.scalarOrder < 1 ||
    dimension % supplied.scalarOrder !== 0
  ) {
    throw new RangeError('A rational scalar stabilizer order must be a positive divisor of n');
  }
  let primary = Object.freeze(
    entries.map((entry, i) => {
      const element = immutableElement(supplied.primary[i].element);
      let fieldDegree = entry.degree;
      if (step === -1 && entry.degree % 2 !== 0) {
        fieldDegree *= 2;
      }
      if (element.field.degree !== fieldDegree) {
        throw new RangeError('Each projective primary mark requires its declared field degree');
      }
      return Object.freeze({ ...entry, element });
    }),
  );
  if (step === -1) {
    primary = normalizedTypeAPrimary(dimension, primary, 'U');
  }
  const elements = Object.freeze(primary.map((p) => p.element));
  const one = symbolicConstant(1);
  elementRecord(one.expression, 1, elements);
  const orbits = primary.map((p) => {
    if (step === -1) {
      return unitaryPhases(p.element, p.degree);
    }
    return Array.from({ length: p.degree }, (_, i) => symbolicFrobenius(p.element, i));
  });
  const conditions = orbitConditions(orbits);
  const parameter = parameterOf(primary, conditions);
  const scalarCondition = Object.freeze({
    kind: 'rational-scalar-order' as const,
    order: parameter.scalarOrder,
  });
  const torus = subspets(coset, [], word);
  const cycles = typeATorusCycles(
    identityMatrix(dimension),
    liftedPermutation(weights, torus.F, step),
    step,
  );
  const inverse = integerInverse(weights.slice(0, -1));
  const lift = primary.map((p, i) => ({ ...p, eigenvalue: 'primary' + i }));
  const marks = new Map(lift.map((p) => [p.eigenvalue, p.element]));
  const mark = (argument: EigenvalueExpression): SymbolicElement => {
    let atom = argument;
    let power = 0;
    if (argument.kind === 'frobenius') {
      atom = argument.value;
      power = argument.power;
    }
    if (atom.kind !== 'eigenvalue') {
      throw new Error('A linear torus match must retain a primary eigenvalue');
    }
    const element = marks.get(atom.name);
    if (element === undefined) {
      throw new Error('A linear torus match must retain its primary label');
    }
    return symbolicFrobenius(element, power);
  };
  let matches: readonly SignedCycleMatch[];
  if (step === 1) {
    matches = generalLinearExpressionTerms(
      cycles.map((c) => c.length),
      lift,
      maximumTerms,
    ).map((term) => ({ point: term.theta.argument.map(mark), coefficient: term.coefficient }));
  } else {
    matches = signedBlockMatches(typeAMatchingBlocks(primary, step, orbits), cycles, maximumTerms);
  }
  const contributions = new Map<string, Contribution>();
  for (const term of matches) {
    const natural = Array<SymbolicElement>(dimension);
    for (const [i, cycle] of cycles.entries()) {
      const seed = term.point[i];
      for (const [j, position] of cycle.indices.entries()) {
        // qF_T(t)=t: forward edges read the inverse primary step,
        // q-power Frobenius in GL and x -> x^(-q) in U.
        const power = (cycle.length - j) % cycle.length;
        let phase = symbolicFrobenius(seed, power);
        if (step === -1 && power % 2 !== 0) {
          phase = elementPower(phase, -1);
        }
        natural[position] = phase;
      }
    }
    const last = elementPower(natural[dimension - 1], -1);
    const ratios = natural.slice(0, -1).map((value) => elementProduct([value, last]));
    const point = symbolicMatrixImage(inverse, ratios);
    const key = symbolicPointKey(point);
    const previous = contributions.get(key);
    let coefficient = term.coefficient;
    if (previous !== undefined) {
      coefficient = previous.coefficient.add(coefficient);
    }
    contributions.set(key, { point, coefficient });
  }
  const terms = Object.freeze(
    [...contributions.values()].map(({ point, coefficient }) =>
      Object.freeze({ coefficient, theta: thetaExpression(point.map((p) => p.expression)) }),
    ),
  );
  let degree = 1n;
  for (const cycle of cycles) {
    let period = cycle.length;
    if (cycle.sign === -1) {
      period *= 2;
    }
    degree = lcm(degree, BigInt(period));
  }
  const names = new Set(elements.flatMap((element) => element.variables.map((v) => v.name)));
  const coordinates = Object.freeze(
    Array.from({ length: group.rank }, (_, i) => {
      let name = 'z' + (i + 1);
      while (names.has(name)) {
        name = '_' + name;
      }
      return symbolicElement(name, { fieldDegree: safeNumber(degree) });
    }),
  );
  const image = symbolicMatrixImage(
    torus.F,
    coordinates.map((c) => symbolicFrobenius(c)),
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
  let count: ReturnType<typeof projectiveClassMultiplicity> | undefined;
  return Object.freeze({
    group,
    coset,
    torus,
    weightFrame: weights,
    coordinateWeights: freezeMatrix(identityMatrix(group.rank)),
    coordinates,
    torusConditions,
    parameter,
    elements,
    conditions,
    scalarCondition,
    determinant: one.expression,
    terms,
    classExists(fieldSize: number | bigint): boolean {
      count ??= projectiveClassMultiplicity(
        entries,
        parameter.scalarOrder,
        scalarFixedProfileCounter(step),
        step,
      );
      return count.evaluate(fieldSize).toBigInt() > 0n;
    },
    specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression {
      const spectrum = projectiveSpectrum(parameter, options, step);
      const result = specializeExpressionTerms(
        spectrum.fieldSize,
        spectrum.values,
        one.expression,
        group.rank,
        terms,
        options.character,
      );
      return Object.freeze({
        ...result,
        rationalKey: projectiveRationalKey(
          spectrum.eigenvaluePhases,
          spectrum.fieldSize,
          spectrum.partitions,
          step,
        ),
      });
    },
  });
}

/** Project GL lift matches into the caller's split adjoint lattice. */
export function projectiveExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveLinearParameter,
  maximumTerms: number,
): ConstrainedExpressionData<ProjectiveLinearParameter> &
  Omit<ProjectiveDeligneLusztigExpression, 'specialize'> {
  return projectiveData(
    projectiveLinearClassDomain(input),
    word,
    parameter,
    maximumTerms,
    1,
    (primary, conditions) => Object.freeze({ ...parameter, primary, conditions }),
  );
}

/** Project U lift matches using inverse Frobenius and one common norm-one scalar quotient. */
export function projectiveUnitaryExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveUnitaryParameter,
  maximumTerms: number,
): ConstrainedExpressionData<ProjectiveUnitaryParameter> &
  Omit<ProjectiveUnitaryDeligneLusztigExpression, 'specialize'> {
  return projectiveData(
    projectiveUnitaryClassDomain(input),
    word,
    parameter,
    maximumTerms,
    -1,
    (primary, conditions) => Object.freeze({ ...parameter, primary, conditions }),
  );
}
