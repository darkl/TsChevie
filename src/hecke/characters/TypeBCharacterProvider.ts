import type { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  bipartitions,
  type Bipartition,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionCentralizer } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type {
  HeckeBipartitionParameter,
  HeckeCharacterProvider,
  HeckeCharacterValues,
  HeckeSchurElements,
} from './HeckeCharacterTypes.js';
import { typeBCharacterValues } from './TypeBCharacterValues.js';
import { typeBSchurElement } from './TypeBSchurElements.js';

/** Native B lifts: negative cycles in ascending size, then positive cycles. */
function classWord(cycles: Bipartition, frame: readonly number[]): readonly number[] {
  const word: number[] = [];
  let offset = 0;

  for (const size of [...cycles[1]].reverse()) {
    for (let j = offset; j >= 1; j--) {
      word.push(frame[j]);
    }

    for (let j = 0; j < offset + size; j++) {
      word.push(frame[j]);
    }
    offset += size;
  }

  for (const size of cycles[0]) {
    for (let parity = 1; parity <= 2; parity++) {
      for (let j = offset + parity; j < offset + size; j += 2) {
        word.push(frame[j]);
      }
    }
    offset += size;
  }

  return Object.freeze(word);
}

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
  let values: HeckeCharacterValues | undefined;
  let schurVector: HeckeSchurElements | undefined;
  const schurs = new Map<number, Polynomial>();
  const schurElement = (row: number): Polynomial => {
    const previous = schurs.get(row);
    if (previous !== undefined) {
      return previous;
    }

    const result = typeBSchurElement(
      pairs[row],
      algebra.parameters[frame[0]],
      algebra.parameters[frame[1]],
    );
    schurs.set(row, result);
    return result;
  };

  return Object.freeze({
    family: 'B' as const,
    rowParameters: parameters,
    columnParameters: parameters,
    rowLabels: labels,
    columnLabels: labels,
    classWords: Object.freeze(pairs.map((pair) => classWord(pair, frame))),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    schurElement,
    schurElements(): HeckeSchurElements {
      if (schurVector === undefined) {
        schurVector = Object.freeze(pairs.map((_, i) => schurElement(i)));
      }

      return schurVector;
    },
    values(): HeckeCharacterValues {
      if (values === undefined) {
        values = typeBCharacterValues(
          pairs,
          algebra.parameters[frame[0]],
          algebra.parameters[frame[1]],
        );
      }

      return values;
    },
  });
}
