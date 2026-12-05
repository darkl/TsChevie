// Harish-Chandra/partition conventions follow MIT Chevie.jl Lusztig.jl, Uch.jl and weyla.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Multiplicities use the Littlewood-Richardson tableau rule independently of stored tables.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { ONE } from '../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import type { HarishChandraData } from './HarishChandraTypes.js';
import { schurProduct } from './LittlewoodRichardson.js';
import { typeAFrobeniusAction } from './TypeAFrobenius.js';
import { typeAOrderProduct } from './TypeAProducts.js';
import { typeAStandardLevi } from './TypeALevi.js';
import { typeALeviCharacterBasis, typeAPartitionCharacters } from './TypeALeviCharacters.js';

/**
 * Type-A standard Levi data in the caller's paired lattice and simple-root frame.
 * Central isogenies preserve this unipotent partition basis. The product API
 * supplies its character basis. The result retains the actual paired Levi lattice,
 * including any central quotient coupling its components.
 */
export function typeAHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  if (typeAFrobeniusAction(group, coset) !== 'split') {
    throw new RangeError('Harish-Chandra tables currently require split type-A root Frobenius');
  }

  const { levi, chain, blockSizes: sizes, blockRoots: roots } = typeAStandardLevi(group, indices);
  const basis = typeALeviCharacterBasis(sizes.map((n) => rootdatum('gl', n)));
  const leviCharacters = Object.freeze(
    basis.map((c) =>
      Object.freeze({
        ...c,
        degree: c.degree.toRationalPolynomial(),
        fakeDegree: c.fakeDegree.toRationalPolynomial(),
      }),
    ),
  );
  const groupCharacters = typeAPartitionCharacters(coset ?? group);
  const scalar = Object.freeze(
    leviCharacters.map((c) => {
      const factors = c.parameter.factors.map((p) => {
        if (p.kind !== 'partition') {
          throw new Error('Split type-A Levi factors must have partition parameters');
        }

        return p.parts;
      });
      const product = schurProduct(factors);
      return Object.freeze(
        groupCharacters.map((target) => product.get(target.parameter.parts.join(',')) ?? 0n),
      );
    }),
  );

  const denominator = sizes.reduce((p, n) => p.mul(typeAOrderProduct(n)), ONE);
  const parabolicIndex = typeAOrderProduct(group.semisimpleRank + 1).divExact(denominator);
  const inducedDegrees = Object.freeze(
    leviCharacters.map((c) =>
      CyclotomicHalfPolynomial.of(c.degree).mul(parabolicIndex).toRationalPolynomial(),
    ),
  );

  let data: HarishChandraData = {
    group,
    levi,
    leviSimpleRoots: indices,
    chain,
    blockSizes: sizes,
    blockRoots: roots,
    leviCharacters,
    groupCharacters,
    scalar,
    parabolicIndex,
    inducedDegrees,
  };

  if (coset !== undefined) {
    data = { ...data, coset, leviCoset: new RootDatumCoset(levi, coset.F) };
  }

  return Object.freeze(data);
}
