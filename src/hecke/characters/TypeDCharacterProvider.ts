// Type-D restriction and split traces follow MIT Chevie.jl src/tbl/weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994--2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as Polynomial } from '../../algebra/MultivariateLaurentPolynomial.js';
import { Rational } from '../../algebra/Rational.js';
import type { HeckeAlgebra } from '../HeckeAlgebra.js';
import { evenSignedParameters } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import type { EvenSignedParameter } from '../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../unipotent/classical/characters/PartitionNames.js';
import { partitionCentralizer } from '../../unipotent/classical/characters/SymmetricCharacters.js';
import { evenSignedClassWord } from '../../unipotent/type-d/EvenSignedWords.js';
import type { HeckeCharacterProvider, HeckeEvenSignedParameter } from './HeckeCharacterTypes.js';
import { typeACharacterEvaluator } from './TypeACharacterValues.js';
import { typeBCharacterEvaluator } from './TypeBCharacterValues.js';
import { typeDSchurElement } from './TypeDSchurElements.js';
import { cachedCharacterValues } from './CharacterValueCache.js';
import { cachedSchurElements } from './SchurElementCache.js';

/** Native D metadata for a row or column in the identified fork order. */
export function evenSignedParameter(p: EvenSignedParameter): HeckeEvenSignedParameter {
  if (p.degeneracy === undefined) {
    return Object.freeze({ family: 'D', bipartition: p.partitions });
  }

  return Object.freeze({ family: 'D', bipartition: p.partitions, degeneracy: p.degeneracy });
}

/** Native D name for the shared character and representation axis. */
export function evenSignedLabel(p: EvenSignedParameter): string {
  if (p.degeneracy !== undefined) {
    let suffix = '+';
    if (p.degeneracy === 1) {
      suffix = '-';
    }

    return partitionName(p.partitions[0]) + suffix;
  }

  return p.partitions.map(partitionName).join('.');
}

/**
 * Restrict H(B_n) at special roots (1,-1). On all-even positive classes the
 * split-row difference is (a-b)^k times an A_(n/2-1) trace at (a^2,-b^2).
 * This homogenizes (q+1)^k chi_A(q^2), q=-a/b, without parameter division.
 * Matching constituent/class indices choose the positive difference.
 */
function characterEvaluator(
  a: Polynomial,
  b: Polynomial,
): (character: EvenSignedParameter, cycle: EvenSignedParameter) => Polynomial {
  const restricted = typeBCharacterEvaluator([Polynomial.of(1), Polynomial.of(-1)], [a, b]);
  let split: ReturnType<typeof typeACharacterEvaluator> | undefined;
  const half = new Rational(1, 2);

  return (character, cycle) => {
    let value = restricted(character.partitions, cycle.partitions);
    if (character.degeneracy === undefined) {
      return value;
    }
    if (cycle.degeneracy !== undefined) {
      split ??= typeACharacterEvaluator(a.pow(2), b.pow(2).neg());
      const parts = cycle.partitions[0];
      const trace = split(
        character.partitions[0],
        parts.map((part) => part / 2),
      );
      let difference = a.sub(b).pow(parts.length).mul(trace);
      if (character.degeneracy !== cycle.degeneracy) {
        difference = difference.neg();
      }
      value = value.add(difference);
    }
    return value.mul(half);
  };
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

  return Object.freeze({
    family: 'D' as const,
    rowParameters: Object.freeze(data.characters.map(evenSignedParameter)),
    columnParameters: Object.freeze(data.classes.map(evenSignedParameter)),
    rowLabels: Object.freeze(data.characters.map(evenSignedLabel)),
    columnLabels: Object.freeze(data.classes.map(evenSignedLabel)),
    classWords: Object.freeze(
      data.classes.map((p) => Object.freeze(evenSignedClassWord(p).map((s) => frame[s]))),
    ),
    centralizers,
    classSizes: Object.freeze(centralizers.map((n) => algebra.group.orderBigInt / n)),
    ...cachedSchurElements(data.characters.length, (row: number) =>
      typeDSchurElement(data.characters[row], algebra.parameters[frame[0]]),
    ),
    ...cachedCharacterValues(data.characters.length, () => {
      const entry = characterEvaluator(...algebra.parameters[frame[0]]);
      return (i, j) => entry(data.characters[i], data.classes[j]);
    }),
  });
}
