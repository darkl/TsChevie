// Actual triality Harish-Chandra series follow MIT Chevie.jl Lusztig.jl,
// Uch.jl and tbl/weyl3d4.jl / tbl/weylg2.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, ZERO, q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../../../algebra/Matrix.js';
import { Coxeter, allwords } from '../../../coxeter/Coxeter.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { inducedCharacterDegrees, rationalLeviCharacterBasis } from '../shared/LeviCharacters.js';
import { rationalLeviCoset, standardLeviDatum } from '../shared/LeviInput.js';
import { rationalLeviBlockCycles } from '../shared/RationalLeviFactors.js';
import { symmetricCharacter } from '../../classical/characters/SymmetricCharacters.js';
import { TrialityUnipotentCharacterProvider } from '../../type-d/triality/TrialityUnipotentCharacters.js';
import type { HarishChandraData } from './HarishChandraTypes.js';
import type { RationalLeviFactor } from '../lusztig/LusztigTypes.js';
import type { HarishChandraCharacterParameter } from '../../UnipotentCharacterTypes.js';

/**
 * Simple-reflection traces of I2(6), using its actual relative character label.
 * Two-dimensional characters have trace zero. The mixed linear pair of b=3
 * has opposite signs on the two generators; its prime index specifies the
 * negative generator in the canonical [q,q^3] order. Ambient preferred fake
 * valuations differ from this relative b and are deliberately kept separate.
 */
function reflectionTrace(
  parameter: HarishChandraCharacterParameter,
  generator: number,
  longestLength: number,
): bigint {
  const [dimension, b, prime] = parameter.relativeParameter;

  if (dimension === 2) {
    return 0n;
  }

  if (dimension === 1 && b === 0) {
    return 1n;
  }

  if (dimension === 1 && b === longestLength) {
    return -1n;
  }

  if (dimension === 1 && 2 * b === longestLength && (prime === 1 || prime === 2)) {
    if (prime === generator + 1) {
      return -1n;
    }

    return 1n;
  }

  throw new Error('Unexpected principal triality relative character');
}

/** Weighted Poincare sum of the twelve relative G2 elements, with Hecke weights 1 and 3. */
function flagPolynomial(weyl: Coxeter, weights: readonly number[]): LaurentPolynomial {
  return allwords(weyl).reduce(
    (sum, word) =>
      sum.add(q.pow(word.reduce((length, generator) => length + weights[generator], 0))),
    ZERO,
  );
}

/**
 * Triality HC maps from actual G2 principal-series metadata. A fixed node gives
 * A1(q), and the three-arm orbit gives A1(q^3). Rank-one multiplicities are
 * (dimension + sourceSign * reflectionTrace)/2; the Borel row contains relative
 * dimensions. Both actual cuspidals stay outside every proper-Levi image.
 * Full-group induction retains all eight characters. Character models index
 * these bases while the original integral Levi and complete Frobenius remain
 * on the result. No Green, ICC or unipotent class tables are constructed.
 */
export function trialityHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset: RootDatumCoset,
): HarishChandraData {
  const selected = new Set(indices);

  if (indices.some((root) => !selected.has(coset.phi[root]))) {
    throw new RangeError('Harish-Chandra induction requires a Frobenius-stable standard Levi');
  }

  const chain = group.components[0].indices;
  const full = indices.length === chain.length;
  const levi = standardLeviDatum(group, indices);
  const leviCoset = rationalLeviCoset(group, levi, [], coset);
  const catalog = new TrialityUnipotentCharacterProvider(group, chain);
  const principal = catalog.harishChandraSeries[0];
  const principalIndices = new Set(principal.characterIndices);
  const relativeWeyl = new Coxeter(principal.relativeCartan);
  let parabolicIndex = ONE;
  let blockSizes: readonly number[] = Object.freeze([] as number[]);
  let blockRoots: readonly (readonly number[])[] = freezeMatrix([]);
  let factors: readonly RationalLeviFactor[] = Object.freeze([] as RationalLeviFactor[]);
  let models: readonly (RootDatum | RootDatumCoset)[] = [coset];
  let powers: readonly number[] = [1];
  let generator = -1;

  if (!full) {
    let supports: readonly number[] = indices;

    if (indices.length === 0) {
      supports = Array.from({ length: chain.length }, (_, i) => i);
    }

    let size = 1;

    if (indices.length !== 0) {
      size = 2;
      generator = principal.parameterExponents.indexOf(indices.length);

      if (generator < 0) {
        throw new Error('Unexpected Frobenius-stable proper triality Levi');
      }
    }

    blockSizes = Object.freeze(supports.map(() => size));
    blockRoots = freezeMatrix(
      supports.map((root) => {
        if (indices.length === 0) {
          return [];
        }

        return [root];
      }),
    );
    const action = supports.map((root) => supports.indexOf(coset.phi[root]));
    factors = rationalLeviBlockCycles(blockSizes, action, () => false);
    models = factors.map((factor) => rootdatum('gl', factor.size));
    powers = factors.map((factor) => factor.extensionDegree);
    parabolicIndex = flagPolynomial(relativeWeyl, principal.parameterExponents);

    if (generator >= 0) {
      parabolicIndex = parabolicIndex.divExact(
        q.pow(principal.parameterExponents[generator]).add(1),
      );
    }
  }

  const leviCharacters = rationalLeviCharacterBasis(models, powers);
  const scalar = Object.freeze(
    leviCharacters.map((source, sourceIndex) => {
      let sourceSign = 1n;

      if (generator >= 0) {
        const parameter = source.parameter.factors[0];

        if (parameter.kind !== 'partition') {
          throw new Error('A proper triality Levi requires an A1 partition');
        }

        sourceSign = symmetricCharacter(parameter.parts, [2]);
      }

      return Object.freeze(
        catalog.characters.map((character, targetIndex) => {
          if (full) {
            return BigInt(sourceIndex === targetIndex);
          }

          if (!principalIndices.has(targetIndex)) {
            return 0n;
          }

          const dimension = BigInt(character.parameter.relativeParameter[0]);

          if (generator < 0) {
            return dimension;
          }

          const numerator =
            dimension +
            sourceSign * reflectionTrace(character.parameter, generator, relativeWeyl.N);

          if (numerator < 0n || numerator % 2n !== 0n) {
            throw new Error('Nonintegral relative rank-one multiplicity');
          }

          return numerator / 2n;
        }),
      );
    }),
  );

  let classicalRank = 0;
  let classicalRoots: readonly number[] = Object.freeze([] as number[]);

  if (full) {
    classicalRank = chain.length;
    classicalRoots = indices;
  }

  return Object.freeze({
    group,
    coset,
    levi,
    leviCoset,
    leviSimpleRoots: indices,
    chain,
    blockSizes,
    blockRoots,
    factors,
    classicalRank,
    classicalRoots,
    leviCharacters,
    groupCharacters: catalog.characters,
    scalar,
    parabolicIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, parabolicIndex),
  });
}
