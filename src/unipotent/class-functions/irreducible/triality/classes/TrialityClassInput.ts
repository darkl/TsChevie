import type { RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { unipotentClasses } from '../../../../green/ValueTables.js';
import { immutableElement } from '../../../symbolic/SymbolicElementArithmetic.js';
import { symbolicConstant } from '../../../symbolic/SymbolicElements.js';
import type { SymbolicElement } from '../../../symbolic/SymbolicElementTypes.js';
import { TrialityInvolutionClass } from '../involution/TrialityInvolutionClass.js';
import {
  TrialityJordanClass,
  trialityCharacteristicCondition,
  trialityJordanConditions,
} from '../TrialityJordanClass.js';
import {
  certifyRationalComponents,
  ownedTrialityTorus,
  trialityDomainInput,
} from '../TrialityInput.js';
import type { TrialityClassData, TrialityOrdinaryClass } from './TrialityClassTypes.js';

/** Snapshot a plain input record while preserving the caller's concrete parameter type.
 * The two marked class constructors already supply immutable instances. */
function immutableParameter<Parameter extends TrialityOrdinaryClass>(
  parameter: Parameter,
  coordinates?: readonly SymbolicElement[],
): Parameter {
  const copy = { ...parameter };
  if (coordinates !== undefined) {
    Object.assign(copy, { coordinates });
  }
  return Object.freeze(copy);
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
    return Object.freeze({
      parameter: immutableParameter<Parameter>(parameter),
      coset: input,
      centralizer: input,
      coordinates: Object.freeze(Array.from({ length: input.W.rank }, () => symbolicConstant(1))),
      conditions: Object.freeze([trialityCharacteristicCondition(parameter.characteristic)]),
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
    conditions: trialityJordanConditions(input, parameter.torus, coordinates, []),
    unipotentClass: Object.freeze({ label: '1', geometricIndex: 0, componentIndex: 0 }),
  });
}
