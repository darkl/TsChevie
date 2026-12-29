import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeCharacterProvider, HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { cachedSchurElements } from '../SchurElementCache.js';
import {
  f4CharacterParameters,
  f4CharacterLabels,
  f4ClassParameters,
  f4ClassLabels,
  f4ClassWords,
  f4ClassSizes,
} from './F4CharacterData.js';
import { f4CharacterValues } from './F4CharacterValues.js';
import { f4Parameters } from './F4Parameters.js';
import { f4SchurElement } from './F4SchurElements.js';

/**
 * Select one F4 paired Cartan component and retain its long/short parameter classes.
 * Native class words are transported to the caller's simple-root indices.
 * Metadata construction evaluates no traces; the exact polynomial matrix is cached
 * on first access. Standard-trace Schur models have their own lazy row/vector cache.
 */
export function f4CharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'F') {
    return undefined;
  }

  const frame = components[0][1];
  const parameters = f4Parameters(algebra);
  const schurs = cachedSchurElements(f4CharacterParameters.length, (row) =>
    f4SchurElement(row, parameters),
  );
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
    ...schurs,
    values(): HeckeCharacterValues {
      if (values === undefined) {
        values = f4CharacterValues(parameters);
      }

      return values;
    },
  });
}
