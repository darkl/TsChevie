import type { Rational } from '../../../algebra/Rational.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { projectiveSymplecticFrame } from '../catalogs/projective/ProjectiveSymplecticFrame.js';
import { ProjectiveSymplecticClassCatalog } from '../catalogs/projective/ProjectiveSymplecticCatalog.js';
import {
  projectiveSymplecticMixedInfo,
  projectiveSymplecticMixedSpectrum,
  validateProjectiveSymplecticMixedLift,
} from '../catalogs/projective/ProjectiveSymplecticMixedSpectrum.js';
import { projectiveSymplecticSpectrum } from '../catalogs/projective/ProjectiveSymplecticSpectrum.js';
import type {
  ProjectiveSymplecticJordanParameter,
  ProjectiveSymplecticParameter,
} from '../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { ProjectiveSymplecticClassInfo } from '../catalogs/projective/ProjectiveSymplecticTypes.js';
import type { ProjectiveSymplecticJordanInfo } from '../catalogs/projective/ProjectiveSymplecticJordanTypes.js';
import { signedCycleFrame } from '../symbolic/signed-cycles/SignedCycleFrame.js';
import {
  symplecticSemisimpleClassData,
  type SymplecticSemisimpleClassData,
} from '../symbolic/symplectic/SymplecticSemisimpleCycles.js';
import { validatedEigenvalues } from '../symbolic/ConstrainedSpecialization.js';
import { immutableElement } from '../symbolic/SymbolicElementArithmetic.js';
import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import type {
  SymplecticJordanValueParameter,
  SymplecticUnipotentValueSpecialization,
} from './odd-symplectic/OddTypes.js';
import type { UnipotentCharacterValueOptions } from './UnipotentCharacterValueTypes.js';

/** A paired-lattice certificate; the caller's datum and full Frobenius are retained. */
export interface SymplecticValueForm {
  readonly group: RootDatum;
  readonly coset: RootDatumCoset | undefined;
  readonly kind: 'sp' | 'gsp' | 'pgsp';
  readonly similitude: boolean;
  readonly projectiveCoset?: RootDatumCoset;
}

/** Resolve the existing natural-weight or adjoint-C certificate, without changing the input lattice. */
export function symplecticValueForm(input: RootDatum | RootDatumCoset): SymplecticValueForm {
  let group: RootDatum;
  let coset: RootDatumCoset | undefined;
  if (input instanceof RootDatumCoset) {
    group = input.W;
    coset = input;
  } else {
    group = input;
  }
  try {
    const frame = signedCycleFrame(group, coset, 'C');
    let kind: 'sp' | 'gsp' = 'sp';
    if (frame.similitude) {
      kind = 'gsp';
    }
    return Object.freeze({
      group,
      coset,
      kind,
      similitude: frame.similitude,
    });
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }
  }
  const frame = projectiveSymplecticFrame(input);
  return Object.freeze({
    group,
    coset,
    kind: 'pgsp',
    similitude: true,
    projectiveCoset: frame.coset,
  });
}

type ProjectiveValueSource =
  | {
      readonly kind: 'regular';
      readonly parameter: ProjectiveSymplecticParameter;
      readonly classInfo: ProjectiveSymplecticClassInfo;
    }
  | {
      readonly kind: 'mixed';
      readonly parameter: ProjectiveSymplecticJordanParameter;
      readonly classInfo: ProjectiveSymplecticJordanInfo;
    };

/** Normalized class marks and independently validated projective family metadata. */
export interface PreparedSymplecticValueClass {
  readonly form: SymplecticValueForm;
  readonly characteristic: 0 | 2;
  readonly data: SymplecticSemisimpleClassData;
  readonly projective: ProjectiveValueSource | undefined;
}

export type SymplecticMultiplierBranch = 'square' | 'nonsquare' | 'either';

/** Determine the odd-field multiplier coset forced by the supplied rational class marks. */
export function multiplierBranch({
  data,
  projective,
}: PreparedSymplecticValueClass): SymplecticMultiplierBranch {
  const blocks = data.parameter.selfDualBlocks ?? [];
  let multiplierSquareClass: SymplecticMultiplierBranch = 'either';
  if (projective?.kind === 'mixed') {
    multiplierSquareClass = projective.parameter.profile.multiplierSquareClass;
  } else if (projective?.kind === 'regular') {
    multiplierSquareClass = projective.parameter.multiplierSquareClass;
  } else if (blocks[0]?.element.field.degree === 2) {
    multiplierSquareClass = 'nonsquare';
  } else if (
    blocks.length > 0 ||
    (data.multiplier.expression.kind === 'constant' && data.multiplier.expression.value === 1)
  ) {
    multiplierSquareClass = 'square';
  }
  return multiplierSquareClass;
}

/** Infer a branch from explicit rational labels, checking every independent selection. */
function classCharacteristic(
  supplied: SymplecticJordanValueParameter,
  lift: SymplecticSemisimpleCycleParameter,
  options: UnipotentCharacterValueOptions,
): 0 | 2 {
  const choices = (lift.selfDualBlocks ?? []).flatMap((block) => {
    if (block.unipotentClass === undefined) {
      return [];
    }
    return [block.unipotentClass.characteristic];
  });
  if (supplied.kind === 'projective-symplectic') {
    choices.push(supplied.characteristic);
  }
  if (options.characteristic !== undefined) {
    choices.push(options.characteristic);
  }
  const characteristic = choices[0] ?? 0;
  if (
    (characteristic !== 0 && characteristic !== 2) ||
    choices.some((choice) => choice !== characteristic)
  ) {
    throw new RangeError('Choose one consistent odd or characteristic-two rational-label branch');
  }
  return characteristic;
}

/** Check a regular projective envelope before converting its multiplicity-one lift. */
function regularProjectiveLift(
  coset: RootDatumCoset,
  supplied: ProjectiveSymplecticParameter,
): { readonly lift: SymplecticSemisimpleCycleParameter; readonly source: ProjectiveValueSource } {
  const candidateCycles = supplied.cycles;
  if (
    'selfDualBlocks' in supplied ||
    'unipotent' in supplied ||
    'unipotentClass' in supplied ||
    !Array.isArray(candidateCycles) ||
    candidateCycles.some((cycle) => 'multiplicity' in cycle || 'unipotentPartition' in cycle)
  ) {
    throw new RangeError('Projective regular marks require primitive multiplicity-one cycles');
  }
  const catalog = new ProjectiveSymplecticClassCatalog(coset, {
    characteristic: supplied.characteristic,
  });
  const classInfo = catalog.classInfo({
    primary: supplied.cycles.map((cycle) => ({ degree: cycle.length, sign: cycle.sign })),
    multiplierSquareClass: supplied.multiplierSquareClass,
    scalarOrder: supplied.scalarOrder,
  });
  const parameter = Object.freeze({
    ...supplied,
    multiplier: immutableElement(supplied.multiplier),
    cycles: Object.freeze(
      supplied.cycles.map((cycle) =>
        Object.freeze({ ...cycle, element: immutableElement(cycle.element) }),
      ),
    ),
  });
  return {
    lift: {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      multiplier: parameter.multiplier,
      cycles: parameter.cycles.map((cycle) => ({ ...cycle, multiplicity: 1 })),
    },
    source: { kind: 'regular', parameter, classInfo },
  };
}

/**
 * Transport canonical unipotent rows through Sp -> GSp -> PGSp, keeping a
 * single common similitude orbit on rational labels. A square multiplier is
 * removed by a central scalar; its two odd-q square roots differ by central
 * -I. In characteristic two the square root is unique. Without self-dual
 * roots the same spectral Levi restriction works on either multiplier coset.
 */
export function prepareSymplecticValueClass(
  input: RootDatum | RootDatumCoset,
  supplied: SymplecticJordanValueParameter,
  options: UnipotentCharacterValueOptions,
): PreparedSymplecticValueClass {
  const form = symplecticValueForm(input);
  let lift: SymplecticSemisimpleCycleParameter;
  let projective: ProjectiveValueSource | undefined;
  if (supplied.kind === 'projective-symplectic') {
    const coset = form.projectiveCoset;
    if (coset === undefined) {
      throw new RangeError('A projective parameter requires the adjoint symplectic lattice');
    }
    if ('lift' in supplied) {
      const classInfo = projectiveSymplecticMixedInfo(coset, supplied);
      lift = supplied.lift;
      projective = { kind: 'mixed', parameter: supplied, classInfo };
    } else {
      const prepared = regularProjectiveLift(coset, supplied);
      lift = prepared.lift;
      projective = prepared.source;
    }
  } else {
    lift = supplied;
  }
  if (lift.kind !== 'symplectic' || lift.stratum !== 'semisimple-cycles') {
    throw new RangeError('Select a supplied symplectic Jordan class');
  }
  if (options.scope !== undefined && options.scope !== 'all' && options.scope !== 'four-symbols') {
    throw new RangeError('Select all or four-symbols unipotent rows');
  }
  const characteristic = classCharacteristic(supplied, lift, options);
  const selfDualBlocks = (lift.selfDualBlocks ?? []).map((block) => ({
    ...block,
    unipotentClass: block.unipotentClass ?? {
      characteristic,
      label: '1'.repeat(2 * block.rank),
    },
  }));
  const data = symplecticSemisimpleClassData(form, form.group.semisimpleRank, {
    ...lift,
    selfDualBlocks,
  });
  if (projective?.kind === 'mixed') {
    validateProjectiveSymplecticMixedLift(projective.classInfo, data.parameter);
    projective = Object.freeze({
      ...projective,
      parameter: Object.freeze({
        ...projective.parameter,
        profile: projective.classInfo.profile,
        lift: data.parameter,
      }),
    });
  } else if (projective?.kind === 'regular') {
    if (data.parameter.cycles.length !== projective.parameter.cycles.length) {
      throw new RangeError('Regular projective marks must retain distinct primary cycles');
    }
    projective = Object.freeze(projective);
  }
  return Object.freeze({ form, characteristic, data, projective });
}

/** Validate the original marks and rational branch; a scalar stabilizer never multiplies a value. */
export function specializeSymplecticValueClass(
  prepared: PreparedSymplecticValueClass,
  options: SymplecticUnipotentValueSpecialization,
): { readonly q: bigint; readonly values: ReadonlyMap<string, Rational> } {
  const { projective } = prepared;
  if (projective !== undefined) {
    if (!projective.classInfo.classExists(options.fieldSize)) {
      throw new RangeError('The selected projective symplectic family is absent at this field');
    }
    if (projective.kind === 'mixed') {
      return projectiveSymplecticMixedSpectrum(
        projective.parameter,
        projective.classInfo,
        prepared.data,
        options,
      );
    }
    return projectiveSymplecticSpectrum(projective.parameter, options);
  }
  let kind: 'characteristic-is' | 'characteristic-not' = 'characteristic-not';
  if (prepared.characteristic === 2) {
    kind = 'characteristic-is';
  }
  return validatedEigenvalues(
    prepared.data.elements,
    [{ kind, prime: 2 }, ...prepared.data.conditions],
    options,
  );
}
