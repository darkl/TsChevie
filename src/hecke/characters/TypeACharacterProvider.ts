import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type { HeckeCharacterProvider, HeckePartitionParameter } from './HeckeCharacterTypes.js';
import { cachedCharacterValues } from './CharacterValueCache.js';
import { cachedSchurElements } from './SchurElementCache.js';
import { typeACharacterEvaluator } from './TypeACharacterValues.js';
import { typeASchurElement } from './TypeASchurElements.js';

/** CHEVIE's minimal representative: even, then odd zero-based offsets inside cycle blocks. */
function classWord(partition: readonly number[], frame: readonly number[]): readonly number[] {
  const result: number[] = [];
  let offset = 0;
  for (const part of partition) {
    for (let parity = 0; parity < 2; parity++) {
      for (let j = parity; j < part - 1; j += 2) {
        result.push(frame[offset + j]);
      }
    }
    offset += part;
  }
  return Object.freeze(result);
}

/** Select one irreducible type-A chain, retaining the caller's identified root frame. */
export function typeACharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (algebra.group.rank.length !== 0 && (components.length !== 1 || components[0][0] !== 'A')) {
    return undefined;
  }

  let frame: readonly number[] = [];
  if (components.length !== 0) {
    frame = components[0][1];
  }

  const partitions = integerPartitions(algebra.group.rank.length + 1);
  const parameters: readonly HeckePartitionParameter[] = Object.freeze(
    partitions.map((partition) => Object.freeze({ family: 'A' as const, partition })),
  );
  const labels = Object.freeze(partitions.map(partitionName));
  const centralizers = Object.freeze(partitions.map(partitionCentralizer));

  return Object.freeze({
    family: 'A' as const,
    ...cachedSchurElements(partitions.length, (row: number) =>
      typeASchurElement(algebra, partitions[row]),
    ),
    rowParameters: parameters,
    columnParameters: parameters,
    rowLabels: labels,
    columnLabels: labels,
    classWords: Object.freeze(partitions.map((partition) => classWord(partition, frame))),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    ...cachedCharacterValues(partitions.length, () => {
      const [a, b] = algebra.parameters[0] ?? [Polynomial.of(1), Polynomial.of(-1)];
      const entry = typeACharacterEvaluator(a, b);
      return (i, j) => entry(partitions[i], partitions[j]);
    }),
  });
}
