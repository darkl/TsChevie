import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { unipotentClasses } from '../../../../green/ValueTables.js';
import { immutableElement } from '../../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant, symbolicFrobenius } from '../../../symbolic/SymbolicElements.js';
import type {
  SymbolicClassCondition,
  SymbolicElement,
} from '../../../symbolic/SymbolicElementTypes.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import { TrialityJordanClass } from '../TrialityJordanClass.js';
import {
  certifyRationalComponents,
  ownedTrialityTorus,
  trialityDomainInput,
  trialityWeightValue,
} from '../TrialityInput.js';
import type { TrialityClassData, TrialityOrdinaryClass } from './TrialityClassTypes.js';

/** Copy plain native class parameters while retaining their precise caller-visible subtype. */
function immutableParameter<Parameter extends TrialityOrdinaryClass>(
  parameter: Parameter,
  coordinates?: readonly SymbolicElement[],
): Parameter {
  const copy = { ...parameter };
  if (parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) {
    return parameter;
  }
  if (copy.kind === 'regular-semisimple' && coordinates !== undefined) {
    Object.assign(copy, { coordinates });
  }
  return Object.freeze(copy);
}

/** Native regular-class conditions without a series-specific restriction on characteristic. */
function regularConditions(
  input: RootDatumCoset,
  F: readonly (readonly number[])[],
  point: readonly SymbolicElement[],
): readonly SymbolicClassCondition[] {
  const conditions: SymbolicClassCondition[] = [];
  for (const [i, row] of F.entries()) {
    conditions.push(
      Object.freeze({
        kind: 'equal',
        left: symbolicFrobenius(trialityWeightValue(row, point)).expression,
        right: point[i].expression,
      }),
    );
  }
  for (const root of input.W.roots.slice(0, input.W.N)) {
    conditions.push(
      Object.freeze({
        kind: 'not-equal',
        left: trialityWeightValue(root, point).expression,
        right: symbolicConstant(1).expression,
      }),
    );
  }
  return Object.freeze(conditions);
}

/** Normalize the native class input once, retaining rational labels and exact X/F data.
 * Availability belongs to the class; a row's characteristic or character restrictions are separate.
 * @throws RangeError for an incompatible owner, missing native label or unsupported stratum. */
export function trialityClassInput<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  parameter: Parameter,
): TrialityClassData<Parameter> {
  trialityDomainInput(input);
  if (parameter instanceof TrialityJordanClass || parameter instanceof TrialityInvolutionClass) {
    if (parameter.coset !== input) {
      throw new RangeError('Select a Jordan class of this exact triality owner');
    }
    if (parameter instanceof TrialityJordanClass) {
      const data: TrialityClassData<Parameter> = {
        parameter,
        coset: input,
        centralizer: parameter.centralizer,
        coordinates: parameter.coordinates,
        conditions: parameter.conditions,
        characteristic: parameter.characteristic,
        unipotentClasses: parameter.unipotentClasses,
        unipotentClass: parameter.unipotentClass,
      };
      if (parameter.greenTransport === undefined) {
        return Object.freeze(data);
      }
      return Object.freeze({ ...data, greenTransport: parameter.greenTransport });
    }
    return Object.freeze({
      parameter,
      coset: input,
      centralizer: parameter.centralizer,
      coordinates: parameter.coordinates,
      conditions: parameter.conditions,
      characteristic: 0,
      unipotentClass: parameter.unipotentClass,
    });
  }
  if (parameter.kind === 'unipotent') {
    const uc = unipotentClasses(input, parameter.characteristic);
    const index = uc.rationalClassNames.indexOf(parameter.label);
    if (index < 0) {
      throw new RangeError('Select one exact native rational triality unipotent label');
    }
    const [geometricIndex, componentIndex] = uc.rationalClasses[index];
    let condition: SymbolicClassCondition;
    if (parameter.characteristic === 0) {
      condition = Object.freeze({ kind: 'characteristic-not', prime: 2 });
    } else {
      condition = Object.freeze({ kind: 'characteristic-is', prime: parameter.characteristic });
    }
    return Object.freeze({
      parameter: immutableParameter<Parameter>(parameter),
      coset: input,
      centralizer: input,
      coordinates: Object.freeze(Array.from({ length: input.W.rank }, () => symbolicConstant(1))),
      conditions: Object.freeze([condition]),
      characteristic: parameter.characteristic,
      unipotentClasses: uc,
      unipotentClass: Object.freeze({ label: parameter.label, geometricIndex, componentIndex }),
    });
  }
  if (parameter.kind !== 'regular-semisimple') {
    throw new RangeError(
      'Select a native unipotent or regular semisimple class stratum, or an owned Jordan class',
    );
  }
  ownedTrialityTorus(input, parameter.torus);
  // Geometric regular centralizers may have cover-center components. Triality has
  // no fixed components or H1, so they add neither rational labels nor transport multiplicities.
  certifyRationalComponents(input);
  if (parameter.coordinates.length !== input.W.rank) {
    throw new RangeError('A triality torus point needs every original X coordinate');
  }
  const coordinates = Object.freeze(parameter.coordinates.map(immutableElement));
  return Object.freeze({
    parameter: immutableParameter<Parameter>(parameter, coordinates),
    coset: input,
    centralizer: parameter.torus,
    coordinates,
    conditions: regularConditions(input, parameter.torus.F, coordinates),
    unipotentClass: Object.freeze({ label: '1', geometricIndex: 0, componentIndex: 0 }),
  });
}
