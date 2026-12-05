// Rational-Levi conventions follow MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Signed coefficients use the symmetric-function Frobenius characteristic formula.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { identity, multiply } from '../algebra/Matrix.js';
import { LaurentPolynomial, ONE } from '../algebra/LaurentPolynomial.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import { directProduct } from '../rootdata/RootDatumProduct.js';
import type { LusztigData, RationalLeviFactor } from './LusztigTypes.js';
import { rationalLeviSchurProduct } from './SchurAdams.js';
import { typeAFrobeniusAction } from './TypeAFrobenius.js';
import { typeAStandardLevi } from './TypeALevi.js';
import { typeAOrderProduct } from './TypeAProducts.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { PartitionCharacterParameter, UnipotentCharacter } from './UnipotentCharacterTypes.js';

function substitutePower(polynomial: ValuePolynomial, degree: number): LaurentPolynomial {
  if (polynomial.isZero) {
    return new LaurentPolynomial([]);
  }

  const result = Array<bigint>((polynomial.coefficients.length - 1) * degree + 1).fill(0n);

  for (const [i, coefficient] of polynomial.coefficients.entries()) {
    result[i * degree] = Rational.of(coefficient).toBigInt();
  }

  return new LaurentPolynomial(result, degree * polynomial.valuation);
}

/**
 * Read the normalizer action as a permutation of equal-sized GL blocks. Testing
 * whole blocks includes central singleton factors invisible in the Levi root system.
 * Each orbit contributes one unipotent partition, rather than one per geometric component.
 */
function rationalFactors(
  chain: readonly number[],
  sizes: readonly number[],
  word: readonly number[],
): readonly RationalLeviFactor[] {
  let permutation = Array.from({ length: sizes.reduce((sum, n) => sum + n, 0) }, (_, i) => i);

  for (const root of word) {
    const k = chain.indexOf(root);
    permutation = permutation.map((i) => {
      if (i === k) {
        return k + 1;
      }

      if (i === k + 1) {
        return k;
      }

      return i;
    });
  }

  let offset = 0;
  const blocks = sizes.map((size) => {
    const block = Array.from({ length: size }, (_, i) => offset + i);
    offset += size;
    return block;
  });
  const keys = blocks.map((block) => block.join(','));
  const action = blocks.map((block) =>
    keys.indexOf(
      block
        .map((i) => permutation[i])
        .sort((a, b) => a - b)
        .join(','),
    ),
  );

  if (action.some((i) => i < 0)) {
    throw new RangeError('Lusztig twist word must normalize the selected Levi');
  }

  const seen = new Set<number>();
  const result: RationalLeviFactor[] = [];

  for (let first = 0; first < blocks.length; first++) {
    if (seen.has(first)) {
      continue;
    }

    const cycle: number[] = [];
    let current = first;

    do {
      seen.add(current);
      cycle.push(current);
      current = action[current];
    } while (current !== first);

    result.push(
      Object.freeze({
        blocks: Object.freeze(cycle),
        size: sizes[first],
        extensionDegree: cycle.length,
      }),
    );
  }

  return Object.freeze(result);
}

/**
 * Assemble type-A Lusztig induction from Frobenius block cycles. The characteristic
 * map sends a GL_m(q^d) partition lambda to psi_d(s_lambda); multiplying these
 * images gives the ambient signed Schur expansion. Actual paired Levi lattices
 * and the normalized full ambient Frobenius are retained separately from this basis.
 */
export function typeALusztigData(
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  if (typeAFrobeniusAction(group, coset) !== 'split') {
    throw new RangeError('Lusztig tables currently require split type-A root Frobenius');
  }

  const frame = typeAStandardLevi(group, indices);
  const factors = rationalFactors(frame.chain, frame.blockSizes, word);
  let action = identity(group.rank);

  for (const root of word) {
    action = multiply(action, group.reflectionMatrices[root]);
  }

  if (coset !== undefined) {
    action = multiply(action, coset.F);
  }

  // Ordinary paired-root, integral lattice and finite-order validation stays in force.
  const leviCoset = new RootDatumCoset(frame.levi, action);
  const factorGroups = factors.map((factor) => rootdatum('gl', factor.size));
  const catalogs = factorGroups.map((factor) => unipotentCharacters(factor).characters);
  const basis = unipotentCharacters(directProduct(...factorGroups));
  const leviCharacters = Object.freeze(
    basis.characters.map((character) => {
      let degree = ONE;
      let a = 0;
      let A = 0;

      for (const [i, parameter] of character.parameter.factors.entries()) {
        if (parameter.kind !== 'partition') {
          throw new Error('Rational type-A Levi factors must have partition parameters');
        }

        const factor = factors[i];
        const record = catalogs[i].find(
          (c) =>
            c.parameter.kind === 'partition' &&
            c.parameter.parts.join(',') === parameter.parts.join(','),
        )!;
        degree = degree.mul(substitutePower(record.degree, factor.extensionDegree));
        a += record.a * factor.extensionDegree;
        A += record.A * factor.extensionDegree;
      }

      return Object.freeze({ ...character, degree, fakeDegree: degree, a, A });
    }),
  );
  const groupCharacters = Object.freeze(
    unipotentCharacters(coset ?? group).characters.map(
      (character): UnipotentCharacter<PartitionCharacterParameter> => {
        if (character.parameter.kind !== 'partition') {
          throw new Error('Split type-A character parameters must be partitions');
        }

        return Object.freeze({ ...character, parameter: character.parameter });
      },
    ),
  );
  const scalar = Object.freeze(
    leviCharacters.map((character) => {
      const tuple = character.parameter.factors.map((parameter, i) => {
        if (parameter.kind !== 'partition') {
          throw new Error('Rational type-A Levi factors must have partition parameters');
        }

        return { parts: parameter.parts, extensionDegree: factors[i].extensionDegree };
      });
      const expansion = rationalLeviSchurProduct(tuple);
      return Object.freeze(
        groupCharacters.map((target) => expansion.get(target.parameter.parts.join(',')) ?? 0n),
      );
    }),
  );
  const size = group.semisimpleRank + 1;
  const denominator = factors.reduce(
    (polynomial, factor) =>
      polynomial.mul(substitutePower(typeAOrderProduct(factor.size), factor.extensionDegree)),
    ONE,
  );
  let degreeIndex = typeAOrderProduct(size).divExact(denominator);

  // epsilon_G epsilon_L is determined by the split-rank difference; central actions cancel.
  if ((size - factors.reduce((sum, factor) => sum + factor.size, 0)) % 2 !== 0) {
    degreeIndex = degreeIndex.neg();
  }

  const inducedDegrees = Object.freeze(
    leviCharacters.map((character) =>
      CyclotomicHalfPolynomial.of(character.degree).mul(degreeIndex).toRationalPolynomial(),
    ),
  );
  let data: LusztigData = {
    group,
    ...frame,
    leviCoset,
    leviSimpleRoots: indices,
    twistWord: word,
    factors,
    leviCharacters,
    groupCharacters,
    scalar,
    degreeIndex,
    inducedDegrees,
  };

  if (coset !== undefined) {
    data = { ...data, coset };
  }

  return Object.freeze(data);
}
