import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeCharacterProvider, HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import {
  f4CharacterParameters,
  f4CharacterLabels,
  f4ClassParameters,
  f4ClassLabels,
  f4ClassWords,
  f4ClassSizes,
} from './F4CharacterData.js';
import { f4CharacterValues } from './F4CharacterValues.js';

function unsupportedSchur(): never {
  throw new RangeError('F4 Schur elements are not yet available');
}

/**
 * Select one F4 paired Cartan component and retain its long/short parameter classes.
 * Native class words are transported to the caller's simple-root indices.
 * Metadata construction evaluates no traces; the exact polynomial matrix is cached
 * on first access. Schur operations report their separate unsupported capability.
 */
export function f4CharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'F') {
    return undefined;
  }

  const frame = components[0][1];
  const parameters = [algebra.parameters[frame[0]], algebra.parameters[frame[2]]] as const;
  let values: HeckeCharacterValues | undefined;

  return Object.freeze({
    family: 'F4',
    rowParameters: f4CharacterParameters,
    columnParameters: f4ClassParameters,
    rowLabels: f4CharacterLabels,
    columnLabels: f4ClassLabels,
    classWords: Object.freeze(f4ClassWords.map((word) => Object.freeze(word.map((s) => frame[s])))),
    centralizers: Object.freeze(f4ClassSizes.map((size) => algebra.group.orderBigInt / size)),
    classSizes: f4ClassSizes,
    schurElement: unsupportedSchur,
    schurElements: unsupportedSchur,
    values(): HeckeCharacterValues {
      if (values === undefined) {
        values = f4CharacterValues(parameters);
      }

      return values;
    },
  });
}
