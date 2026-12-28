import type { HeckeAlgebra } from '../../HeckeAlgebra.js';
import type { HeckeCharacterProvider, HeckeCharacterValues } from '../HeckeCharacterTypes.js';
import { cachedSchurElements } from '../SchurElementCache.js';
import {
  e6CharacterParameters,
  e6CharacterLabels,
  e6ClassParameters,
  e6ClassLabels,
  e6ClassWords,
  e6ClassSizes,
} from './E6CharacterData.js';
import { e6CharacterValues } from './E6CharacterValues.js';
import { e6SchurElement } from './E6SchurElements.js';

/**
 * Select a single E6 component and transport its native Bourbaki class words.
 * Odd-edge compatibility already makes all six ordered root pairs equal.
 * Metadata construction needs no group enumeration or character arithmetic.
 */
export function e6CharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'E' || components[0][1].length !== 6) {
    return undefined;
  }
  const frame = components[0][1];
  const roots = algebra.parameters[frame[0]];
  const schurs = cachedSchurElements(e6CharacterParameters.length, (row) =>
    e6SchurElement(row, roots),
  );
  let values: HeckeCharacterValues | undefined;
  return Object.freeze({
    family: 'E6',
    rowParameters: e6CharacterParameters,
    columnParameters: e6ClassParameters,
    rowLabels: e6CharacterLabels,
    columnLabels: e6ClassLabels,
    classWords: Object.freeze(e6ClassWords.map((word) => Object.freeze(word.map((s) => frame[s])))),
    centralizers: Object.freeze(e6ClassSizes.map((size) => algebra.group.orderBigInt / size)),
    classSizes: e6ClassSizes,
    ...schurs,
    values(): HeckeCharacterValues {
      values ??= e6CharacterValues(roots);
      return values;
    },
  });
}
