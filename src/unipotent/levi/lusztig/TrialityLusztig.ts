// Rational-Levi induction and preferred extensions follow MIT Chevie.jl
// Lusztig.jl, Uch.jl, Cosets.jl and tbl/weyl3d4.jl.
// Copyright (C) 1994-2001 The Chevie Team; Frank Luebeck and Jean Michel.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { ONE, q, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { freezeMatrix, identity, multiply } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { fourierLeviMap } from './LeviFourier.js';
import {
  inducedCharacterDegrees,
  integralLeviPolynomialPower,
  rationalLeviCharacterBasis,
} from '../shared/LeviCharacters.js';
import { rationalLeviCoset, standardLeviDatum } from '../shared/LeviInput.js';
import { productIndices } from '../../products/ProductCombinatorics.js';
import { rationalLeviBlockCycles } from '../shared/RationalLeviFactors.js';
import { symmetricLeviCosetClasses } from './SymmetricLeviClasses.js';
import { typeALeviFactorForm } from './TypeALeviForms.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import { trialityCharacterData } from '../../type-d/triality/TrialityCharacters.js';
import { trialityHarishChandraData } from '../harish-chandra/TrialityHarishChandra.js';
import { trialityCosetClass } from '../shared/TrialityLevi.js';
import { TrialityUnipotentCharacterProvider } from '../../type-d/triality/TrialityUnipotentCharacters.js';
import type { LusztigData, RationalLeviFactor } from './LusztigTypes.js';

/** Prime-to-p factor order divided by its normalized Borel-torus order, at q^d. */
function factorFlagIndex(factor: RationalLeviFactor): LaurentPolynomial {
  const form = typeALeviFactorForm(factor);
  let torusOrder = q.sub(1).pow(factor.size);

  if (form.unitary) {
    torusOrder = q
      .add(1)
      .pow(Math.ceil(factor.size / 2))
      .mul(q.sub(1).pow(Math.floor(factor.size / 2)));
  }

  const index = form.orderProduct(factor.size).divExact(torusOrder);
  return integralLeviPolynomialPower(index, factor.extensionDegree);
}

/**
 * Exact rational-Levi maps in triality D4. Proper type-A components use
 * GL/U character models at q^d from their normalized Frobenius cycles.
 * The coefficient of a preferred ambient extension is its coset
 * inner product with the source extension on W_L F. Shared Fourier assembly
 * recovers actual irreducibles, including both cuspidals on nonsplit Levis.
 * A torus has one Id character, an empty factor list and its full actual
 * rational lattice. Its Frobenius determines the exceptional torus type.
 * Full-group induction reuses the actual HC identity and all eight labels.
 * Source coset values already include the unitary Fourier sign; target
 * families are transformed once. Construction reads standalone character
 * metadata and keeps class, Green and ICC computation lazy.
 * @throws RangeError when the twist fails to normalize the selected Levi or its proper root system is unsupported.
 */
export function trialityLusztigData(
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset: RootDatumCoset,
): LusztigData {
  const chain = group.components[0].indices;

  if (indices.length === chain.length) {
    const { parabolicIndex, ...data } = trialityHarishChandraData(group, indices, coset);
    return Object.freeze({
      ...data,
      factors: Object.freeze([] as RationalLeviFactor[]),
      leviCoset: rationalLeviCoset(group, data.levi, word, coset),
      twistWord: word,
      degreeIndex: parabolicIndex,
    });
  }

  const levi = standardLeviDatum(group, indices);
  const leviCoset = rationalLeviCoset(group, levi, word, coset);

  const components = levi.components;

  if (components.some((component) => component.type !== 'A')) {
    throw new RangeError('Triality proper rational Levis require type-A components');
  }

  const blockSizes = Object.freeze(components.map((component) => component.indices.length + 1));
  const blockRoots = freezeMatrix(
    components.map((component) => component.indices.map((root) => indices[root])),
  );
  const action = components.map((component) =>
    components.findIndex((other) => other.indices.includes(leviCoset.phi[component.indices[0]])),
  );
  const factors = rationalLeviBlockCycles(blockSizes, action, (cycle) => {
    const roots = components[cycle[0]].indices;
    let current = roots[0];

    for (let step = 0; step < cycle.length; step++) {
      current = leviCoset.phi[current];
    }

    return current !== roots[0];
  });
  let models: readonly (RootDatum | RootDatumCoset)[] = [rootdatum('gl', 1)];
  let powers: readonly number[] = [1];

  if (factors.length !== 0) {
    models = factors.map((factor) => typeALeviFactorForm(factor).factorInput(factor.size));
    powers = factors.map((factor) => factor.extensionDegree);
  }

  const leviCharacters = rationalLeviCharacterBasis(models, powers);
  const catalog = new TrialityUnipotentCharacterProvider(group, chain);
  const weyl = trialityCharacterData();
  const data = factors.map((factor, i) =>
    symmetricLeviCosetClasses(
      blockRoots[factor.blocks[0]],
      unipotentCharacters(models[i]).characters,
      factor.unitary === true,
    ),
  );
  const sources = productIndices(data.map((factor) => factor.classes[0].values.length));
  const almost = leviCharacters.map(() => Array<bigint>(catalog.characters.length).fill(0n));

  // One representative block per Frobenius cycle suffices: cyclic tensor
  // traces reduce to the product around the orbit, and the omitted block
  // orders cancel between the coset class size and the subgroup order.
  for (const tuple of productIndices(data.map((factor) => factor.classes.length))) {
    const classes = tuple.map((index, i) => data[i].classes[index]);
    const word = classes.flatMap((c) => c.word);
    let action = identity(group.rank);

    for (const root of word) {
      action = multiply(action, group.reflectionMatrices[root]);
    }

    const position = trialityCosetClass(group, multiply(action, leviCoset.F));
    const size = classes.reduce((n, c) => n * c.size, 1n);

    for (const [i, source] of sources.entries()) {
      const coefficient = source.reduce(
        (n, character, factor) => n * classes[factor].values[character],
        size,
      );

      for (const [j, values] of weyl.characters.entries()) {
        almost[i][j] += coefficient * values[position];
      }
    }
  }

  const order = data.reduce((n, factor) => n * factor.order, 1n);
  const integral = almost.map((row) =>
    row.map((value) => {
      if (value % order !== 0n) {
        throw new Error('Nonintegral triality Weyl-coset inner product');
      }

      return value / order;
    }),
  );
  const scalar = fourierLeviMap(integral, [], leviCharacters.length, catalog.families);

  // The fake-degree trace is the signed DL degree of the normalized Levi
  // torus. Replacing it by the Levi divides by the product of factor flag
  // indices and preserves the split-rank sign. All common central factors
  // cancel while the datum retains the complete central Frobenius.
  const position = trialityCosetClass(group, leviCoset.F);
  const denominator = factors.reduce(
    (product, factor) => product.mul(factorFlagIndex(factor)),
    ONE,
  );
  const degreeIndex = weyl.gradedRegular[position]
    .mul(weyl.characters[1][position])
    .divExact(denominator);

  return Object.freeze({
    group,
    coset,
    levi,
    leviCoset,
    leviSimpleRoots: indices,
    twistWord: word,
    chain,
    classicalRank: 0,
    classicalRoots: Object.freeze([] as number[]),
    blockSizes,
    blockRoots,
    factors,
    leviCharacters,
    groupCharacters: catalog.characters,
    scalar,
    degreeIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, degreeIndex),
  });
}
