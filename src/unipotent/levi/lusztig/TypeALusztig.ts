// Rational-Levi conventions follow MIT Chevie.jl Lusztig.jl, Uch.jl and Cosets.jl.
// Frank Luebeck & Jean Michel (C) 1992--2001; Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Signed coefficients use the symmetric-function Frobenius characteristic formula.
import { ONE } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { LusztigData, RationalLeviFactor } from './LusztigTypes.js';
import { rationalLeviBlockCycles } from '../shared/RationalLeviFactors.js';
import { rationalLeviSchurProduct } from '../shared/SchurAdams.js';
import { typeADegreeBounds } from '../../type-a/TypeADegrees.js';
import { typeALeviForm, typeALeviFactorForm, type TypeALeviForm } from './TypeALeviForms.js';
import { typeAStandardLevi } from '../shared/TypeALevi.js';
import { rationalLeviCoset } from '../shared/LeviInput.js';
import { typeAPartitionCharacters } from '../shared/TypeALeviCharacters.js';
import {
  inducedCharacterDegrees,
  integralLeviPolynomialPower,
  rationalLeviCharacterBasis,
} from '../shared/LeviCharacters.js';

/**
 * Read wF as a permutation of equal-sized geometric blocks. In the unitary form,
 * natural coordinate reversal follows the Weyl word. Whole-block checks include
 * central singleton factors invisible in the Levi root system.
 * Each orbit contributes one unipotent partition, rather than one per geometric component.
 */
function typeARationalLeviFactors(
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

  return rationalLeviBlockCycles(sizes, action, (cycle) => form.orbitForm(cycle.length).unitary);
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
  const factors = typeARationalLeviFactors(frame.chain, frame.blockSizes, word, form);
  const factorForms = factors.map(typeALeviFactorForm);
  const leviCoset = rationalLeviCoset(group, frame.levi, word, coset);
  const factorModels = factors.map((factor, i) => factorForms[i].factorInput(factor.size));
  const leviCharacters = rationalLeviCharacterBasis(
    factorModels,
    factors.map((f) => f.extensionDegree),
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
        integralLeviPolynomialPower(
          factorForms[i].orderProduct(factor.size),
          factor.extensionDegree,
        ),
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

  const inducedDegrees = inducedCharacterDegrees(leviCharacters, degreeIndex);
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
