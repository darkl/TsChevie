import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
} from '../../../../algebra/Matrix.js';
import { lcm, safeNumber } from '../../../../algebra/Rational.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ProjectiveSymplecticClassCatalog } from '../../catalogs/projective/ProjectiveSymplecticCatalog.js';
import { projectiveSymplecticFrame } from '../../catalogs/projective/ProjectiveSymplecticFrame.js';
import {
  projectiveSymplecticSpectrum,
  projectiveSymplecticConditions,
} from '../../catalogs/projective/ProjectiveSymplecticSpectrum.js';
import { projectiveRationalKey } from '../../catalogs/projective/ScalarStabilizer.js';
import type {
  ProjectiveSymplecticExpression,
  ProjectiveSymplecticParameter,
} from '../../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { SpecializedProjectiveExpression } from '../../catalogs/projective/ProjectiveExpressions.js';
import { regularSymplecticCycleData } from '../symplectic/SymplecticRegularCycles.js';
import {
  elementPower,
  elementProduct,
  elementRecord,
  immutableElement,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicElement, symbolicFrobenius } from '../SymbolicElements.js';
import { eigenvaluePhase, specializeExpressionTerms } from '../EigenvalueSpecialization.js';
import { symbolicMatrixImage } from '../WeylExpressionOrbit.js';
import type { ConstrainedExpressionData } from '../ConstrainedExpressionTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
} from '../ExpressionTypes.js';
import type { SymbolicElement } from '../SymbolicElementTypes.js';
import { signedCycleFrame } from './SignedCycleFrame.js';
import { torusSignedCycles } from './SignedCycleMatching.js';
import { projectedExpressionTerms } from './ProjectiveExpressionTerms.js';

function specializedTerms(
  terms: readonly DeligneLusztigExpressionTerm[],
  spectrum: ReturnType<typeof projectiveSymplecticSpectrum>,
): readonly DeligneLusztigExpressionTerm[] {
  const points = new Map<string, DeligneLusztigExpressionTerm>();
  for (const term of terms) {
    // Key points before applying theta: distinct points can have the same value.
    const key = term.theta.argument
      .map((argument) => eigenvaluePhase(argument, spectrum.q, spectrum.values).toString())
      .join(',');
    const old = points.get(key);
    let coefficient = term.coefficient;
    if (old !== undefined) {
      coefficient = old.coefficient.add(coefficient);
    }
    points.set(key, Object.freeze({ ...term, coefficient }));
  }
  return Object.freeze([...points.values()]);
}

/**
 * Match one regular GSp lift using the existing signed-cycle provider, expand
 * its cycle chart to natural eigenvalue weights, and project to the actual
 * adjoint X basis. All covering characters have scalar weight zero. Keep one
 * contribution per projected point and add the component weights there once.
 */
export function projectiveSymplecticExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  supplied: ProjectiveSymplecticParameter,
  maximumTerms: number,
): ConstrainedExpressionData<ProjectiveSymplecticParameter> &
  Omit<ProjectiveSymplecticExpression, 'specialize'> {
  const frame = projectiveSymplecticFrame(input);
  const candidateCycles = supplied.cycles;
  if (
    'selfDualBlocks' in supplied ||
    'unipotent' in supplied ||
    'unipotentClass' in supplied ||
    !Array.isArray(candidateCycles) ||
    supplied.cycles.some((cycle) => 'multiplicity' in cycle || 'unipotentPartition' in cycle)
  ) {
    throw new RangeError(
      'Projective symplectic formulas currently require regular semisimple cycles',
    );
  }
  const catalog = new ProjectiveSymplecticClassCatalog(frame.coset, {
    characteristic: supplied.characteristic,
  });
  const classInfo = catalog.classInfo({
    primary: supplied.cycles.map((cycle) => ({ degree: cycle.length, sign: cycle.sign })),
    multiplierSquareClass: supplied.multiplierSquareClass,
    scalarOrder: supplied.scalarOrder,
  });
  const cover = rootdatum('csp', 2 * catalog.rank);
  const coverFrame = signedCycleFrame(cover, undefined, 'C');
  const coverWord = word.map((root) => {
    const position = frame.rootOrder.indexOf(root);
    if (position < 0) {
      throw new RangeError('A torus word uses the original simple-root indices');
    }
    return coverFrame.rootOrder[position];
  });
  const multiplier = immutableElement(supplied.multiplier);
  const lifted = regularSymplecticCycleData(
    { group: cover, frame: coverFrame, torus: subspets(cover, [], coverWord) },
    { kind: 'symplectic', stratum: 'regular-cycles', cycles: supplied.cycles, multiplier },
    maximumTerms,
  );
  const cycles = supplied.cycles.map((cycle) =>
    Object.freeze({ ...cycle, element: immutableElement(cycle.element) }),
  );
  const parameter = Object.freeze({ ...supplied, multiplier, cycles: Object.freeze(cycles) });
  const torus = subspets(frame.coset, [], word);
  const action = multiply(
    multiply(coverFrame.weights, lifted.torus.F),
    integerInverse(coverFrame.weights),
  );
  if (
    !equalMatrices(
      multiply(frame.coveringWeights, action),
      multiply(torus.F, frame.coveringWeights),
    )
  ) {
    throw new Error('The covering torus action must commute with the original adjoint pullback');
  }
  const target = torusSignedCycles(action, catalog.rank, true);
  const terms = projectedExpressionTerms(
    lifted.terms.map((term) => {
      const natural = Array<SymbolicElement>(catalog.rank + 1);
      natural[catalog.rank] = multiplier;
      for (const [i, cycle] of target.entries()) {
        let value = elementRecord(
          term.theta.argument[i],
          lifted.coordinates[i].field.degree,
          lifted.elements,
        );
        natural[cycle.indices[0]] = value;
        for (let j = 0; j + 1 < cycle.length; j++) {
          const current = cycle.indices[j],
            next = cycle.indices[j + 1];
          if (action[current][next] === -1) {
            value = elementProduct([multiplier, elementPower(value, -1)]);
          }
          value = symbolicFrobenius(value, -1);
          natural[next] = value;
        }
      }
      return {
        point: symbolicMatrixImage(frame.coveringWeights, natural),
        coefficient: term.coefficient,
      };
    }),
  );
  let degree = 1n;
  for (const cycle of target) {
    degree = lcm(degree, BigInt(cycle.length * (1 + Number(cycle.sign === -1))));
  }
  const names = new Set(
    lifted.elements.flatMap((element) => element.variables.map((variable) => variable.name)),
  );
  const coordinates = Object.freeze(
    Array.from({ length: catalog.rank }, (_, i) => {
      let name = 'z' + (i + 1);
      while (names.has(name)) {
        name = '_' + name;
      }
      return symbolicElement(name, { fieldDegree: safeNumber(degree) });
    }),
  );
  const image = symbolicMatrixImage(
    torus.F,
    coordinates.map((value) => symbolicFrobenius(value)),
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
  const one = symbolicConstant(1).expression;
  return Object.freeze({
    group: frame.group,
    coset: frame.coset,
    torus,
    weightFrame: freezeMatrix(identity(catalog.rank)),
    coordinateWeights: freezeMatrix(identity(catalog.rank)),
    coveringWeights: frame.coveringWeights,
    coordinates,
    torusConditions,
    parameter,
    elements: lifted.elements,
    conditions: projectiveSymplecticConditions(parameter),
    determinant: one,
    terms,
    classInfo,
    scalarCondition: Object.freeze({
      kind: 'rational-scalar-order' as const,
      order: parameter.scalarOrder,
    }),
    classExists: classInfo.classExists,
    specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression {
      if (!classInfo.classExists(options.fieldSize)) {
        throw new RangeError('The requested projective symplectic family is absent at this field');
      }
      const spectrum = projectiveSymplecticSpectrum(parameter, options);
      const result = specializeExpressionTerms(
        spectrum.q,
        spectrum.values,
        one,
        catalog.rank,
        specializedTerms(terms, spectrum),
        options.character,
      );
      return Object.freeze({
        ...result,
        rationalKey: projectiveRationalKey(spectrum.phases, spectrum.q, undefined, 1, [
          { phase: spectrum.multiplier, weight: 2 },
        ]),
      });
    },
  });
}
