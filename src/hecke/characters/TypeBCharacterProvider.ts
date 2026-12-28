import { typeBClassWord } from './NativeClassical.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  bipartitions,
  type Bipartition,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionCentralizer } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeBipartitionParameter, HeckeCharacterProvider } from './HeckeCharacterTypes.js';
import { cachedCharacterValues } from './CharacterValueCache.js';
import { cachedSchurElements } from './SchurElementCache.js';
import { typeBCharacterEvaluator } from './TypeBCharacterValues.js';
import { typeBSchurElement } from './TypeBSchurElements.js';

/** Select a single B/C Coxeter chain, with its special generator first in the identified frame. */
export function typeBCharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || (components[0][0] !== 'B' && components[0][0] !== 'C')) {
    return undefined;
  }

  const frame = components[0][1];
  const pairs = bipartitions(frame.length);
  const parameters: readonly HeckeBipartitionParameter[] = Object.freeze(
    pairs.map((bipartition) => Object.freeze({ family: 'B' as const, bipartition })),
  );
  const labels = Object.freeze(pairs.map((pair) => pair.map(partitionName).join('.')));
  const centralizers = Object.freeze(
    pairs.map(
      (pair) =>
        2n ** BigInt(pair[0].length + pair[1].length) *
        partitionCentralizer(pair[0]) *
        partitionCentralizer(pair[1]),
    ),
  );

  return Object.freeze({
    family: 'B' as const,
    rowParameters: parameters,
    columnParameters: parameters,
    rowLabels: labels,
    columnLabels: labels,
    classWords: Object.freeze(pairs.map((pair) => typeBClassWord(pair, frame))),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    ...cachedSchurElements(pairs.length, (row: number) =>
      typeBSchurElement(pairs[row], algebra.parameters[frame[0]], algebra.parameters[frame[1]]),
    ),
    ...cachedCharacterValues(pairs.length, () => {
      const entry = typeBCharacterEvaluator(
        algebra.parameters[frame[0]],
        algebra.parameters[frame[1]],
      );
      return (i, j) => entry(pairs[i], pairs[j]);
    }),
  });
}
