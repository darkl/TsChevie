import { projectiveTorusChart } from './ProjectiveTorusLattice.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  integerInverse,
  multiply,
} from '../../../../algebra/Matrix.js';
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
  ProjectiveSymplecticJordanExpression,
  ProjectiveSymplecticFormulaParameter,
} from '../../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { SpecializedProjectiveExpression } from '../../catalogs/projective/ProjectiveExpressions.js';
import {
  projectiveSymplecticMixedInfo,
  projectiveSymplecticMixedSpectrum,
  validateProjectiveSymplecticMixedLift,
} from '../../catalogs/projective/ProjectiveSymplecticMixedSpectrum.js';
import { semisimpleSymplecticCycleData } from '../symplectic/SymplecticSemisimpleCycles.js';
import { selfDualNormalizer } from '../symplectic/SymplecticSelfDualBlocks.js';
import type { SignedCycleContext } from './SignedCycleData.js';
import { regularSymplecticCycleData } from '../symplectic/SymplecticRegularCycles.js';
import {
  elementPower,
  elementProduct,
  elementRecord,
  immutableElement,
} from '../SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../SymbolicElements.js';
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

/** Combine actual point collisions; equal theta values alone never merge distinct points. */
function combineSpecializedPoints(
  terms: readonly DeligneLusztigExpressionTerm[],
  spectrum: Pick<ReturnType<typeof projectiveSymplecticSpectrum>, 'q' | 'values'>,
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

/** The covering solver owns Green factors; this adapter adds projective class validation. */
function prepareClass(
  coset: RootDatumCoset,
  context: SignedCycleContext,
  supplied: ProjectiveSymplecticFormulaParameter,
  maximumTerms: number,
) {
  if ('lift' in supplied) {
    const classInfo = projectiveSymplecticMixedInfo(coset, supplied);
    const lifted = semisimpleSymplecticCycleData(context, supplied.lift, maximumTerms);
    validateProjectiveSymplecticMixedLift(classInfo, lifted.parameter);
    const multiplier = lifted.parameter.multiplier;
    if (multiplier === undefined) {
      throw new Error('A GSp lift must retain its multiplier');
    }
    const parameter = Object.freeze({
      ...supplied,
      profile: classInfo.profile,
      lift: lifted.parameter,
    });
    return {
      parameter,
      classInfo,
      lifted,
      multiplier,
      conditions: Object.freeze([
        ...projectiveSymplecticConditions({
          characteristic: supplied.characteristic,
          cycles: [],
          multiplier,
        }),
        ...lifted.conditions,
      ]),
      normalize: selfDualNormalizer(parameter.lift.selfDualBlocks ?? [], multiplier),
      spectrum(options: DeligneLusztigExpressionSpecialization) {
        return projectiveSymplecticMixedSpectrum(parameter, classInfo, lifted, options);
      },
    };
  }
  const candidateCycles = supplied.cycles;
  if (
    'selfDualBlocks' in supplied ||
    'unipotent' in supplied ||
    'unipotentClass' in supplied ||
    !Array.isArray(candidateCycles) ||
    candidateCycles.some((cycle) => 'multiplicity' in cycle || 'unipotentPartition' in cycle)
  ) {
    throw new RangeError(
      'Projective symplectic regular marks require primitive multiplicity-one cycles',
    );
  }
  const catalog = new ProjectiveSymplecticClassCatalog(coset, {
    characteristic: supplied.characteristic,
  });
  const classInfo = catalog.classInfo({
    primary: supplied.cycles.map((cycle) => ({ degree: cycle.length, sign: cycle.sign })),
    multiplierSquareClass: supplied.multiplierSquareClass,
    scalarOrder: supplied.scalarOrder,
  });
  const multiplier = immutableElement(supplied.multiplier);
  const lifted = regularSymplecticCycleData(
    context,
    {
      kind: 'symplectic',
      stratum: 'regular-cycles',
      cycles: supplied.cycles,
      multiplier,
    },
    maximumTerms,
  );
  const cycles = Object.freeze(
    supplied.cycles.map((cycle) =>
      Object.freeze({ ...cycle, element: immutableElement(cycle.element) }),
    ),
  );
  const parameter = Object.freeze({ ...supplied, multiplier, cycles });
  return {
    parameter,
    classInfo,
    lifted,
    multiplier,
    conditions: projectiveSymplecticConditions(parameter),
    normalize(value: SymbolicElement): SymbolicElement {
      return value;
    },
    spectrum(options: DeligneLusztigExpressionSpecialization) {
      const result = projectiveSymplecticSpectrum(parameter, options);
      return {
        ...result,
        rationalKey: projectiveRationalKey(result.phases, result.q, undefined, 1, [
          { phase: result.multiplier, weight: 2 },
        ]),
      };
    },
  };
}

/**
 * Match one regular or mixed GSp lift, expand its cycle chart to natural
 * eigenvalue weights, and project to the actual adjoint X basis. All covering
 * characters have scalar weight zero. Add each Green contribution at its
 * projected point exactly once, retaining the full rational Jordan decoration.
 */
export function projectiveSymplecticExpressionData(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  supplied: ProjectiveSymplecticFormulaParameter,
  maximumTerms: number,
): ConstrainedExpressionData<ProjectiveSymplecticFormulaParameter> &
  Omit<ProjectiveSymplecticExpression | ProjectiveSymplecticJordanExpression, 'specialize'> {
  const frame = projectiveSymplecticFrame(input);
  const rank = frame.group.semisimpleRank;
  const cover = rootdatum('csp', 2 * rank);
  const coverFrame = signedCycleFrame(cover, undefined, 'C');
  const coverWord = word.map((root) => {
    const position = frame.rootOrder.indexOf(root);
    if (position < 0) {
      throw new RangeError('A torus word uses the original simple-root indices');
    }
    return coverFrame.rootOrder[position];
  });
  const prepared = prepareClass(
    frame.coset,
    {
      group: cover,
      frame: coverFrame,
      torus: subspets(cover, [], coverWord),
    },
    supplied,
    maximumTerms,
  );
  const { multiplier, lifted, classInfo, parameter } = prepared;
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
  const target = torusSignedCycles(action, rank, true);
  const terms = projectedExpressionTerms(
    lifted.terms.map((term) => {
      const natural = Array<SymbolicElement>(rank + 1);
      natural[rank] = multiplier;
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
        point: symbolicMatrixImage(frame.coveringWeights, natural).map(prepared.normalize),
        coefficient: term.coefficient,
      };
    }),
  );

  const chart = projectiveTorusChart(torus, lifted.elements, target);
  const one = symbolicConstant(1).expression;

  return Object.freeze({
    group: frame.group,
    coset: frame.coset,
    torus,
    weightFrame: freezeMatrix(identity(rank)),
    coordinateWeights: freezeMatrix(identity(rank)),
    coveringWeights: frame.coveringWeights,
    coordinates: chart.coordinates,
    torusConditions: chart.torusConditions,
    parameter,
    elements: lifted.elements,
    conditions: prepared.conditions,
    determinant: one,
    terms,
    classInfo,
    scalarCondition: Object.freeze({
      kind: 'rational-scalar-order' as const,
      order: classInfo.profile.scalarOrder,
    }),
    classExists: classInfo.classExists,
    specialize(options: DeligneLusztigExpressionSpecialization): SpecializedProjectiveExpression {
      if (!classInfo.classExists(options.fieldSize)) {
        throw new RangeError('The requested projective symplectic family is absent at this field');
      }
      const spectrum = prepared.spectrum(options);
      const result = specializeExpressionTerms(
        spectrum.q,
        spectrum.values,
        one,
        rank,
        combineSpecializedPoints(terms, spectrum),
        options.character,
      );
      return Object.freeze({
        ...result,
        rationalKey: spectrum.rationalKey,
      });
    },
  });
}
