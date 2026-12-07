// Type-D restriction and split traces follow MIT Chevie.jl src/tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  bipartitions,
  evenSignedParameters,
} from '../../unipotent/classical/characters/ClassicalSymbols.js';
import type { EvenSignedParameter } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { evenSignedClassWord } from '../../unipotent/type-d/EvenSignedWords.js';
import type {
  HeckeCharacterProvider,
  HeckeCharacterValues,
  HeckeEvenSignedParameter,
} from './HeckeCharacterTypes.js';
import { typeACharacterValues } from './TypeACharacterValues.js';
import { typeBCharacterValues } from './TypeBCharacterValues.js';
import { typeDSchurElement } from './TypeDSchurElements.js';
import { cachedSchurElements } from './SchurElementCache.js';

function parameter(p: EvenSignedParameter): HeckeEvenSignedParameter {
  if (p.degeneracy === undefined) {
    return Object.freeze({ family: 'D', bipartition: p.partitions });
  }

  return Object.freeze({ family: 'D', bipartition: p.partitions, degeneracy: p.degeneracy });
}

function label(p: EvenSignedParameter): string {
  if (p.degeneracy !== undefined) {
    let suffix = '+';
    if (p.degeneracy === 1) {
      suffix = '-';
    }

    return partitionName(p.partitions[0]) + suffix;
  }

  return p.partitions.map(partitionName).join('.');
}

function position(indices: ReadonlyMap<string, number>, key: string): number {
  const index = indices.get(key);
  if (index === undefined) {
    throw new Error('A type-D parameter is missing from its restriction table');
  }

  return index;
}

/**
 * Restrict H(B_n) at special roots (1,-1). On all-even positive classes the
 * split-row difference is (a-b)^k times an A_(n/2-1) trace at (a^2,-b^2).
 * This homogenizes (q+1)^k chi_A(q^2), q=-a/b, without parameter division.
 * Matching constituent/class indices choose the positive difference.
 */
function characterValues(
  rank: number,
  characters: readonly EvenSignedParameter[],
  classes: readonly EvenSignedParameter[],
  a: Polynomial,
  b: Polynomial,
): HeckeCharacterValues {
  const pairs = bipartitions(rank);
  const indices = new Map(pairs.map((pair, i) => [JSON.stringify(pair), i]));
  const restricted = typeBCharacterValues(pairs, [Polynomial.of(1), Polynomial.of(-1)], [a, b]);
  let split: HeckeCharacterValues | undefined;
  const splitIndices = new Map<string, number>();

  if (rank % 2 === 0) {
    const partitions = integerPartitions(rank / 2);
    for (const [i, partition] of partitions.entries()) {
      splitIndices.set(partition.join(','), i);
    }

    split = typeACharacterValues(partitions, a.pow(2), b.pow(2).neg());
  }

  const half = new Rational(1, 2);
  return Object.freeze(
    characters.map((character) => {
      const row = position(indices, JSON.stringify(character.partitions));
      return Object.freeze(
        classes.map((cycle) => {
          const column = position(indices, JSON.stringify(cycle.partitions));
          let value = restricted[row][column];
          if (character.degeneracy !== undefined) {
            if (cycle.degeneracy !== undefined) {
              if (split === undefined) {
                throw new Error('Split type-D parameters require even rank');
              }

              const i = position(splitIndices, character.partitions[0].join(','));
              const j = position(
                splitIndices,
                cycle.partitions[0].map((part) => part / 2).join(','),
              );
              let difference = a.sub(b).pow(cycle.partitions[0].length).mul(split[i][j]);
              if (character.degeneracy !== cycle.degeneracy) {
                difference = difference.neg();
              }

              value = value.add(difference);
            }

            value = value.mul(half);
          }

          return value;
        }),
      );
    }),
  );
}

/** Select one irreducible D component, with native split labels in the caller's frame. */
export function typeDCharacterProvider(algebra: HeckeAlgebra): HeckeCharacterProvider | undefined {
  const components = algebra.group.cartantype;
  if (components.length !== 1 || components[0][0] !== 'D') {
    return undefined;
  }

  const frame = components[0][1];
  const data = evenSignedParameters(frame.length);
  const centralizers = Object.freeze(
    data.classes.map((p) => {
      let power = p.partitions[0].length + p.partitions[1].length;
      if (p.degeneracy === undefined) {
        power--;
      }

      return (
        2n ** BigInt(power) *
        partitionCentralizer(p.partitions[0]) *
        partitionCentralizer(p.partitions[1])
      );
    }),
  );
  let values: HeckeCharacterValues | undefined;

  return Object.freeze({
    family: 'D' as const,
    rowParameters: Object.freeze(data.characters.map(parameter)),
    columnParameters: Object.freeze(data.classes.map(parameter)),
    rowLabels: Object.freeze(data.characters.map(label)),
    columnLabels: Object.freeze(data.classes.map(label)),
    classWords: Object.freeze(
      data.classes.map((p) => Object.freeze(evenSignedClassWord(p).map((s) => frame[s]))),
    ),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    ...cachedSchurElements(data.characters.length, (row: number) =>
      typeDSchurElement(data.characters[row], algebra.parameters[frame[0]]),
    ),
    values(): HeckeCharacterValues {
      if (values === undefined) {
        const [a, b] = algebra.parameters[frame[0]];
        values = characterValues(frame.length, data.characters, data.classes, a, b);
      }

      return values;
    },
  });
}
