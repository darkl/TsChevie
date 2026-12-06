// Actual Harish-Chandra series follow MIT Chevie.jl Lusztig.jl,
// Uch.jl, Symbols.jl and tbl/weyl2d.jl. (C) Frank Luebeck 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { cartanmat } from '../coxeter/CartanFamilies.js';
import { identity } from '../algebra/Matrix.js';
import { RationalLaurentPolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset, diagramMatrix } from '../rootdata/RootDatumCoset.js';
import { rootdatum } from '../rootdata/RootDatumConstructors.js';
import { classicalDGraphFrames } from './ClassicalDCharacters.js';
import { classicalDStandardLevi } from './ClassicalDLevi.js';
import { classicalDOrderProduct } from './ClassicalDProducts.js';
import { symbolBipartition } from './ClassicalLeviCharacters.js';
import {
  inducedCharacterDegrees,
  integralLeviPolynomialPower,
  rationalLeviCharacterBasis,
} from './LeviCharacters.js';
import { rationalLeviCoset } from './LeviInput.js';
import { signedLeviSchurProduct, bipartitionKey } from './SignedSchur.js';
import { TwistedDUnipotentCharacterProvider } from './TwistedDUnipotentCharacters.js';
import { typeAOrderProduct } from './TypeAProducts.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { Bipartition } from './ClassicalSymbols.js';
import type { HarishChandraData } from './HarishChandraTypes.js';
import type { UnipotentCharacterParameter } from './UnipotentCharacterTypes.js';

interface RelativeCharacter {
  readonly defect: number;
  readonly pair: Bipartition;
}

const smallParameters = new Map<number, ReadonlyMap<string, RelativeCharacter>>();

/**
 * The 2D2=A1(q^2) and 2D3=2A3 identifications use partition source labels.
 * Their distinct exact generic degrees identify the canonical defect-two
 * symbols without a fixed label-permutation table or numerical evaluation.
 */
function smallRelativeCharacters(rank: number): ReadonlyMap<string, RelativeCharacter> {
  const prior = smallParameters.get(rank);

  if (prior !== undefined) {
    return prior;
  }

  let model: RootDatum | RootDatumCoset = rootdatum('gl', 2);
  let power = 2;

  if (rank === 3) {
    model = rootdatum('u', 4);
    power = 1;
  } else if (rank !== 2) {
    throw new Error('Partition-indexed twisted D source must have rank two or three');
  }

  const group = new RootDatum(identity(rank), cartanmat('D', rank));
  const catalog = new TwistedDUnipotentCharacterProvider(
    group,
    Array.from({ length: rank }, (_, i) => i),
  );
  const result = new Map<string, RelativeCharacter>();

  for (const character of unipotentCharacters(model).characters) {
    if (character.parameter.kind !== 'partition') {
      throw new Error('A small twisted D model requires partition parameters');
    }

    const degree = integralLeviPolynomialPower(character.degree, power);
    const matches = catalog.characters.filter((c) =>
      new RationalLaurentPolynomial(degree).equals(c.degree),
    );

    if (matches.length !== 1) {
      throw new Error('Small twisted D degrees must identify one relative symbol');
    }

    const symbol = matches[0].parameter.symbol;
    result.set(character.parameter.parts.join(','), {
      defect: symbol.defect,
      pair: symbolBipartition(symbol),
    });
  }

  smallParameters.set(rank, result);
  return result;
}

function relativeCharacter(
  parameter: UnipotentCharacterParameter,
  rank: number,
): RelativeCharacter {
  if (parameter.kind === 'symbol') {
    return { defect: parameter.symbol.defect, pair: symbolBipartition(parameter.symbol) };
  }

  if (parameter.kind === 'partition') {
    const result = smallRelativeCharacters(rank).get(parameter.parts.join(','));

    if (result !== undefined) {
      return result;
    }
  }

  throw new Error('A twisted D source requires an actual symbol or its small partition model');
}

/**
 * Rank-general HC maps for an order-two D action. Actual symbols have defect
 * d=2 mod 4 and induce from cuspidal rank d^2/4. Induction preserves d and
 * applies the shared two-alphabet Schur rule to relative B bipartitions and
 * GL partitions. A source without selected fork ends starts at the anisotropic
 * rank-one torus, hence defect two and the empty relative parameter.
 * The first source factor is twisted D_b when selected, with exact A1(q^2)
 * and unitary A3 models at b=2,3. Actual paired Levi lattices and the complete
 * ambient Frobenius stay separate from these indexing models. Construction
 * reads standalone characters and keeps class, Green and ICC computations lazy.
 * @throws RangeError unless the selected caller roots are Frobenius-stable and the root action is an order-two D fork involution.
 */
export function twistedDHarishChandraData(
  group: RootDatum,
  indices: readonly number[],
  coset: RootDatumCoset,
): HarishChandraData {
  const rootOrder = classicalDGraphFrames(group).find(
    (order) =>
      coset.phi[order[0]] === order[1] &&
      coset.phi[order[1]] === order[0] &&
      order.slice(2).every((root) => coset.phi[root] === root),
  );

  if (rootOrder === undefined) {
    throw new RangeError(
      'D Harish-Chandra induction requires split, order-two or triality root Frobenius',
    );
  }

  const chain = Object.freeze([...rootOrder]);
  const selected = new Set(indices);

  if (indices.some((root) => !selected.has(coset.phi[root]))) {
    throw new RangeError('Harish-Chandra induction requires a Frobenius-stable standard Levi');
  }

  const frame = classicalDStandardLevi(group, indices, chain);
  const rank = frame.classicalRank;
  let blockSizes = frame.blockSizes;
  let blockRoots = frame.blockRoots;

  // With neither exchanged end selected, the first split-D singleton is
  // replaced by the anisotropic rank-one torus in the actual Levi.
  if (rank === 0) {
    blockSizes = Object.freeze(blockSizes.slice(1));
    blockRoots = Object.freeze(blockRoots.slice(1));
  }

  const models: (RootDatum | RootDatumCoset)[] = blockSizes.map((size) => rootdatum('gl', size));
  const powers = blockSizes.map(() => 1);
  let offset = 0;

  if (rank > 0) {
    let model: RootDatum | RootDatumCoset;
    let power = 1;

    if (rank === 2) {
      model = rootdatum('gl', 2);
      power = 2;
    } else if (rank === 3) {
      model = rootdatum('u', 4);
    } else {
      const roots = frame.classicalRoots;
      const cartan = roots.map((i) => roots.map((j) => group.cartan[i][j]));
      const datum = new RootDatum(identity(rank), cartan);
      const action = roots.map((root) => roots.indexOf(coset.phi[root]));
      model = new RootDatumCoset(datum, diagramMatrix(datum, action));
    }

    models.unshift(model);
    powers.unshift(power);
    offset = 1;
  }

  const leviCharacters = rationalLeviCharacterBasis(models, powers);
  const groupCharacters = new TwistedDUnipotentCharacterProvider(group, chain).characters;
  const targets = groupCharacters.map((target) => ({
    defect: target.parameter.symbol.defect,
    key: bipartitionKey(symbolBipartition(target.parameter.symbol)),
  }));
  const scalar = Object.freeze(
    leviCharacters.map((source) => {
      let relative: RelativeCharacter = { defect: 2, pair: [[], []] };

      if (offset > 0) {
        relative = relativeCharacter(source.parameter.factors[0], rank);
      }

      const partitions = source.parameter.factors.slice(offset).map((parameter) => {
        if (parameter.kind !== 'partition') {
          throw new Error('A GL Levi factor requires a partition parameter');
        }

        return parameter.parts;
      });
      const expansion = signedLeviSchurProduct(relative.pair, partitions);
      return Object.freeze(
        targets.map((target) => {
          if (target.defect !== relative.defect) {
            return 0n;
          }

          return expansion.get(target.key) ?? 0n;
        }),
      );
    }),
  );
  const denominator = blockSizes.reduce(
    (product, size) => product.mul(typeAOrderProduct(size)),
    classicalDOrderProduct(Math.max(1, rank), true),
  );
  const parabolicIndex = classicalDOrderProduct(chain.length, true).divExact(denominator);

  return Object.freeze({
    group,
    coset,
    levi: frame.levi,
    leviCoset: rationalLeviCoset(group, frame.levi, [], coset),
    leviSimpleRoots: indices,
    chain,
    classicalRank: rank,
    classicalRoots: frame.classicalRoots,
    blockSizes,
    blockRoots,
    leviCharacters,
    groupCharacters,
    scalar,
    parabolicIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, parabolicIndex),
  });
}
