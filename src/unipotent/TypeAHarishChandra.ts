// Harish-Chandra/partition conventions follow MIT Chevie.jl Lusztig.jl, Uch.jl and weyla.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
// Multiplicities use the Littlewood-Richardson tableau rule independently of stored tables.
import { CyclotomicHalfPolynomial } from '../algebra/CyclotomicHalfPolynomial.js';
import { ONE } from '../algebra/LaurentPolynomial.js';
import { freezeMatrix } from '../algebra/Matrix.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { directProduct } from '../rootdata/RootDatumProduct.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import type { HarishChandraData } from './HarishChandraTypes.js';
import { schurProduct } from './LittlewoodRichardson.js';
import { typeAFrobeniusAction } from './TypeAFrobenius.js';
import { typeAOrderProduct } from './TypeAProducts.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { PartitionCharacterParameter, UnipotentCharacter } from './UnipotentCharacterTypes.js';

function chainOrder(group: RootDatum): readonly number[] {
  const n = group.semisimpleRank;

  if (n <= 1) {
    return Object.freeze(Array.from({ length: n }, (_, i) => i));
  }

  const neighbors = (i: number): readonly number[] =>
    group.cartan[i].flatMap((v, j) => {
      if (i !== j && v !== 0) {
        return [j];
      }

      return [];
    });
  const endpoints = group.cartan.flatMap((_, i) => (neighbors(i).length === 1 ? [i] : []));
  const result = [Math.min(...endpoints)];

  while (result.length < n) {
    result.push(neighbors(result[result.length - 1]).find((i) => !result.includes(i))!);
  }

  return Object.freeze(result);
}

/**
 * Type-A standard Levi data in the caller's paired lattice and simple-root frame.
 * Central isogenies preserve this unipotent partition basis. The product API
 * supplies its character records; it does not identify a coupled Levi lattice
 * with a direct product of root data. Actual Levi roots/coroots stay on the result.
 */
export function typeAHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  if (typeAFrobeniusAction(group, coset) !== 'split') {
    throw new RangeError('Harish-Chandra tables currently require split type-A root Frobenius');
  }

  const chain = chainOrder(group);
  const selected = new Set(indices);
  const sizes: number[] = [];
  const roots: number[][] = [];
  let size = 1;
  let block: number[] = [];

  for (const root of chain) {
    if (selected.has(root)) {
      size++;
      block.push(root);
    } else {
      sizes.push(size);
      roots.push(block);
      size = 1;
      block = [];
    }
  }

  sizes.push(size);
  roots.push(block);

  const levi = new RootDatum(
    indices.map((i) => group.simpleroots[i]),
    indices.map((i) => group.simplecoroots[i]),
    { rank: group.rank },
  );
  const basis = unipotentCharacters(directProduct(...sizes.map((n) => rootdatum('gl', n))));
  const leviCharacters = Object.freeze(
    basis.characters.map((c) =>
      Object.freeze({
        ...c,
        degree: c.degree.toRationalPolynomial(),
        fakeDegree: c.fakeDegree.toRationalPolynomial(),
      }),
    ),
  );
  const ambient = unipotentCharacters(coset ?? group);
  const groupCharacters = Object.freeze(
    ambient.characters.map((c): UnipotentCharacter<PartitionCharacterParameter> => {
      if (c.parameter.kind !== 'partition') {
        throw new Error('Split type-A character parameters must be partitions');
      }

      return Object.freeze({ ...c, parameter: c.parameter });
    }),
  );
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
    blockSizes: Object.freeze(sizes),
    blockRoots: freezeMatrix(roots),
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
