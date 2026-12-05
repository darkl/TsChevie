// Rational-Levi conventions follow MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Signed coefficients use the symmetric-function Frobenius characteristic formula.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { identity, multiply } from '../algebra/Matrix.js';
import { LaurentPolynomial, ONE } from '../algebra/LaurentPolynomial.js';
import { Rational } from '../algebra/Rational.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { LusztigData, RationalLeviFactor } from './LusztigTypes.js';
import { rationalLeviSchurProduct } from './SchurAdams.js';
import { typeADegreeBounds } from './TypeADegrees.js';
import { typeALeviForm, typeALeviFactorForm, type TypeALeviForm } from './TypeALeviForms.js';
import { typeAStandardLevi } from './TypeALevi.js';
import { typeALeviCharacterBasis, typeAPartitionCharacters } from './TypeALeviCharacters.js';
import { unipotentCharacters } from './UnipotentCharacters.js';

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
 * Read wF as a permutation of equal-sized geometric blocks. In the unitary form,
 * natural coordinate reversal follows the Weyl word. Whole-block checks include
 * central singleton factors invisible in the Levi root system.
 * Each orbit contributes one unipotent partition, rather than one per geometric component.
 */
function rationalFactors(
  chain: readonly number[],
  sizes: readonly number[],
  word: readonly number[],
  form: TypeALeviForm,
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

  permutation = [...form.naturalPermutation(permutation)];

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
    throw new RangeError(
      'Lusztig twist word and ambient Frobenius must normalize the selected Levi',
    );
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

    let factor: RationalLeviFactor = {
      blocks: Object.freeze(cycle),
      size: sizes[first],
      extensionDegree: cycle.length,
    };

    if (form.orbitForm(cycle.length).unitary) {
      factor = { ...factor, unitary: true };
    }

    result.push(Object.freeze(factor));
  }

  return Object.freeze(result);
}

/**
 * Assemble type-A Lusztig induction from Frobenius block cycles. The characteristic
 * map sends each rational-factor partition lambda to psi_d(s_lambda). Unitary
 * source/target slots carry (-1)^A from preferred extensions and Fourier signs.
 * Multiplying the images gives the signed Schur expansion. Actual paired Levi lattices
 * and the normalized full ambient Frobenius are retained separately from this basis.
 */
export function typeALusztigData(
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  const form = typeALeviForm(group, coset);
  const frame = typeAStandardLevi(group, indices);
  const factors = rationalFactors(frame.chain, frame.blockSizes, word, form);
  const factorForms = factors.map(typeALeviFactorForm);
  let action = identity(group.rank);

  for (const root of word) {
    action = multiply(action, group.reflectionMatrices[root]);
  }

  if (coset !== undefined) {
    action = multiply(action, coset.F);
  }

  // Ordinary paired-root, integral lattice and finite-order validation stays in force.
  const leviCoset = new RootDatumCoset(frame.levi, action);
  const factorGroups = factors.map((factor, i) => factorForms[i].factorInput(factor.size));
  const catalogs = factorGroups.map((factor) => unipotentCharacters(factor).characters);
  const basis = typeALeviCharacterBasis(factorGroups);
  const leviCharacters = Object.freeze(
    basis.map((character) => {
      let degree = ONE;
      let fakeDegree = ONE;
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
        fakeDegree = fakeDegree.mul(substitutePower(record.fakeDegree, factor.extensionDegree));
        a += record.a * factor.extensionDegree;
        A += record.A * factor.extensionDegree;
      }

      return Object.freeze({ ...character, degree, fakeDegree, a, A });
    }),
  );
  const groupCharacters = typeAPartitionCharacters(coset ?? group);
  const scalar = Object.freeze(
    leviCharacters.map((character) => {
      const tuple = character.parameter.factors.map((parameter, i) => {
        if (parameter.kind !== 'partition') {
          throw new Error('Rational type-A Levi factors must have partition parameters');
        }

        return { parts: parameter.parts, extensionDegree: factors[i].extensionDegree };
      });
      const expansion = rationalLeviSchurProduct(tuple);
      const sourceSign = tuple.reduce(
        (sign, factor, i) => sign * factorForms[i].characterSign(typeADegreeBounds(factor.parts)),
        1n,
      );
      return Object.freeze(
        groupCharacters.map(
          (target) =>
            (expansion.get(target.parameter.parts.join(',')) ?? 0n) *
            sourceSign *
            form.characterSign(target),
        ),
      );
    }),
  );
  const size = group.semisimpleRank + 1;
  const denominator = factors.reduce(
    (polynomial, factor, i) =>
      polynomial.mul(
        substitutePower(factorForms[i].orderProduct(factor.size), factor.extensionDegree),
      ),
    ONE,
  );
  let degreeIndex = form.orderProduct(size).divExact(denominator);

  // epsilon_G epsilon_L is determined by the split-rank difference; central actions cancel.
  const leviSplitRank = factors.reduce(
    (sum, factor, i) => sum + factorForms[i].splitRank(factor.size),
    0,
  );

  if ((form.splitRank(size) - leviSplitRank) % 2 !== 0) {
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
