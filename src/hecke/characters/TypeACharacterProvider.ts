import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterValues,
  HeckePartitionParameter,
  HeckeSchurElements,
} from './HeckeCharacterTypes.js';
import { brokenStrips } from './TypeABrokenStrips.js';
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

/** Homogeneous q-Murnaghan--Nakayama recursion in the actual ordered roots (a,b). */
function characterValues(
  partitions: readonly (readonly number[])[],
  a: Polynomial,
  b: Polynomial,
): HeckeCharacterValues {
  const cache = new Map<string, Polynomial>();
  const factors = new Map<string, Polynomial>();
  const sum = a.add(b);

  const entry = (outer: readonly number[], cycles: readonly number[]): Polynomial => {
    if (cycles.length === 0) {
      if (outer.length === 0) {
        return Polynomial.of(1);
      }
      return Polynomial.of(0);
    }

    const key = `${outer.join(',')}|${cycles.join(',')}`;
    const previous = cache.get(key);
    if (previous !== undefined) {
      return previous;
    }

    let result = Polynomial.of(0);
    for (const strip of brokenStrips(outer, cycles[0])) {
      const factorKey = `${strip.horizontal},${strip.vertical},${strip.components}`;
      let factor = factors.get(factorKey);
      if (factor === undefined) {
        // After rescaling the usual (q,-1) rule, all denominators cancel.
        // This polynomial therefore also specializes at zero and repeated roots.
        factor = a
          .pow(strip.horizontal)
          .mul(b.pow(strip.vertical))
          .mul(sum.pow(strip.components - 1));
        factors.set(factorKey, factor);
      }
      if (!factor.isZero) {
        result = result.add(factor.mul(entry(strip.inner, cycles.slice(1))));
      }
    }
    cache.set(key, result);
    return result;
  };

  return Object.freeze(
    partitions.map((row) => Object.freeze(partitions.map((column) => entry(row, column)))),
  );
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
  let values: HeckeCharacterValues | undefined;
  let schurVector: HeckeSchurElements | undefined;
  const schurs = new Map<number, Polynomial>();
  const schurElement = (row: number): Polynomial => {
    const previous = schurs.get(row);
    if (previous !== undefined) {
      return previous;
    }

    const result = typeASchurElement(algebra, partitions[row]);
    schurs.set(row, result);
    return result;
  };

  return Object.freeze({
    family: 'A' as const,
    schurElement,
    schurElements(): HeckeSchurElements {
      if (schurVector === undefined) {
        schurVector = Object.freeze(partitions.map((_, i) => schurElement(i)));
      }
      return schurVector;
    },
    rowParameters: parameters,
    columnParameters: parameters,
    rowLabels: labels,
    columnLabels: labels,
    classWords: Object.freeze(partitions.map((partition) => classWord(partition, frame))),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    values(): HeckeCharacterValues {
      if (values === undefined) {
        const [a, b] = algebra.parameters[0] ?? [Polynomial.of(1), Polynomial.of(-1)];
        values = characterValues(partitions, a, b);
      }
      return values;
    },
  });
}
