import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import type { UnipotentClasses } from '../../../green/UnipotentClasses.js';
import type { DeligneLusztigUnipotentClass } from '../../DeligneLusztigMixedTypes.js';
import { symbolicConstant, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import { immutableElement } from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../symbolic/SymbolicElementTypes.js';
import { ownedTrialityTorus, trialityDomainInput, trialityWeightValue } from './TrialityInput.js';
import {
  trialityCentralizerClasses,
  type TrialityCentralizerIsogeny,
} from './classes/TrialityCentralizerIsogeny.js';

export { certifyRationalComponents } from './TrialityInput.js';

/** Supplied semisimple root stratum and one native rational unipotent mark; q remains formal. */
export interface TrialityJordanClassParameter {
  readonly torus: RootDatumSubcoset;
  /** One multiplicative coordinate per original integral X basis vector. */
  readonly coordinates: readonly SymbolicElement[];
  /** Ambient root indices generating the complete vanishing-root subsystem. */
  readonly centralizerRoots: readonly number[];
  /** 0 selects odd characteristic; a prime selects that characteristic exactly. */
  readonly characteristic: number;
  /** Exact rational unipotent label, using the certified Green comparison when its frame differs. */
  readonly label: string;
}

/** Native triality labels select odd characteristic by 0 or a single prime by its value. */
export function trialityCharacteristicCondition(characteristic: number): SymbolicClassCondition {
  if (characteristic === 0) {
    return Object.freeze({ kind: 'characteristic-not', prime: 2 });
  }
  return Object.freeze({ kind: 'characteristic-is', prime: characteristic });
}

/** Conditions in the original X frame, with qF-fixity before the positive-root tests.
 * A regular point has no vanishing roots and does not select a characteristic branch. */
export function trialityJordanConditions(
  input: RootDatumCoset,
  torus: RootDatumSubcoset,
  point: readonly SymbolicElement[],
  rootInclusion: readonly number[],
  characteristic?: number,
): readonly SymbolicClassCondition[] {
  const one = symbolicConstant(1).expression;
  const conditions: SymbolicClassCondition[] = [];
  if (characteristic !== undefined) {
    conditions.push(trialityCharacteristicCondition(characteristic));
  }
  for (const [i, row] of torus.F.entries()) {
    conditions.push({
      kind: 'equal',
      left: symbolicFrobenius(trialityWeightValue(row, point)).expression,
      right: point[i].expression,
    });
  }
  for (const [i, root] of input.W.roots.slice(0, input.W.N).entries()) {
    let kind: 'equal' | 'not-equal' = 'not-equal';
    if (rootInclusion.includes(i)) {
      kind = 'equal';
    }
    conditions.push({ kind, left: trialityWeightValue(root, point).expression, right: one });
  }
  return Object.freeze(conditions.map((c) => Object.freeze(c)));
}

/**
 * A q-symbolic rational Jordan class in triality, retaining its original lattice and Frobenius.
 * Nonempty proper type-A centralizers use their native connected-center provider or
 * the certified cyclic A1^3 central-isogeny comparison, with explicit rational labels.
 * Root equalities, complementary root inequalities and rationality remain separate conditions.
 */
export class TrialityJordanClass {
  readonly kind = 'jordan' as const;
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly coordinates: readonly SymbolicElement[];
  /** Embedded connected centralizer; inputF retains the class torus action before normalization. */
  readonly centralizer: RootDatumSubcoset;
  /** Ordinary class/Green record; greenTransport identifies its comparison frame when needed. */
  readonly unipotentClasses: UnipotentClasses;
  /** Certified comparison for ordinary Green values; centralizer itself retains the original frame. */
  readonly greenTransport?: TrialityCentralizerIsogeny;
  /** Native rational mark and the geometric/component indices in unipotentClasses. */
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  readonly characteristic: number;
  /** Availability of the supplied class, independent of every character and torus intersection. */
  readonly conditions: readonly SymbolicClassCondition[];

  /**
   * Construct a marked supplied class without choosing a field size or evaluating its character.
   * @throws RangeError for a different owner, an unstable/incompatible subsystem, unsupported
   * component data, a non-type-A centralizer, or an unknown native unipotent label.
   */
  constructor(input: RootDatumCoset, parameter: TrialityJordanClassParameter) {
    trialityDomainInput(input);
    ownedTrialityTorus(input, parameter.torus);
    if (parameter.coordinates.length !== input.W.rank) {
      throw new RangeError('A Jordan point needs every original X coordinate');
    }
    const C = subspets(input, parameter.centralizerRoots, parameter.torus.twistWord);
    if (
      C.W.semisimpleRank === 0 ||
      C.W.semisimpleRank === input.W.semisimpleRank ||
      C.W.components.some((c) => c.type !== 'A')
    ) {
      throw new RangeError('This Jordan bridge requires a proper nonempty type-A centralizer');
    }
    const comparison = trialityCentralizerClasses(input, C, parameter.characteristic);
    const uc = comparison.classes;
    const matches = uc.rationalClassNames.flatMap((label, index) =>
      label === parameter.label ? [index] : [],
    );
    if (matches.length !== 1) {
      throw new RangeError('Select one exact native rational unipotent label');
    }
    const index = matches[0];
    const [geometricIndex, componentIndex] = uc.rationalClasses[index];
    const point = Object.freeze(parameter.coordinates.map(immutableElement));
    const conditions = trialityJordanConditions(
      input,
      parameter.torus,
      point,
      C.rootInclusion,
      parameter.characteristic,
    );
    this.coset = input;
    this.torus = parameter.torus;
    this.coordinates = point;
    this.centralizer = C;
    this.unipotentClasses = uc;
    if (comparison.transport !== undefined) {
      this.greenTransport = comparison.transport;
    }
    this.unipotentClass = Object.freeze({ label: parameter.label, geometricIndex, componentIndex });
    this.characteristic = parameter.characteristic;
    this.conditions = conditions;
    Object.freeze(this);
  }
}

/** Construct a marked rational triality Jordan class with symbolic availability conditions.
 * @throws RangeError outside the certified connected-center or cyclic A1^3 comparison domain. */
export function trialityJordanClass(
  input: RootDatumCoset,
  parameter: TrialityJordanClassParameter,
): TrialityJordanClass {
  return new TrialityJordanClass(input, parameter);
}
