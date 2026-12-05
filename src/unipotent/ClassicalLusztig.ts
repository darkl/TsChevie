// Rational-Levi and preferred-extension conventions follow MIT Chevie.jl
// Lusztig.jl, Uch.jl, Symbols.jl and tbl/weylbc.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { identity, multiply } from '../algebra/Matrix.js';
import { ONE, q, type LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type { Bipartition } from './ClassicalSymbols.js';
import { classicalBCCharacterProvider } from './ClassicalBCCharacters.js';
import { classicalStandardLevi } from './ClassicalLevi.js';
import {
  classicalRelativeCharacter,
  type ClassicalRelativeCharacter,
} from './ClassicalLeviCharacters.js';
import { standardLeviDatum } from './LeviInput.js';
import { fourierLeviMap } from './LeviFourier.js';
import {
  inducedCharacterDegrees,
  integralLeviPolynomialPower,
  rationalLeviCharacterBasis,
} from './LeviCharacters.js';
import {
  bipartitionKey,
  exchangeB2Generators,
  rationalSignedLeviSchurProduct,
} from './SignedSchur.js';
import { typeADegreeBounds } from './TypeADegrees.js';
import { typeALeviFactorForm } from './TypeALeviForms.js';
import type { LusztigData, RationalLeviFactor } from './LusztigTypes.js';
import { unipotentCharacters } from './UnipotentCharacters.js';
import type { UnipotentCharacterFamily } from './UnipotentCharacterTypes.js';

/** Signed coordinate action of the written Weyl word, with the multiple-edge tip first. */
function signedImage(chain: readonly number[], word: readonly number[]): readonly number[] {
  let image = Array.from({ length: chain.length }, (_, i) => i + 1);

  for (const root of word) {
    const k = chain.indexOf(root);
    image = image.map((value) => {
      const index = Math.abs(value);
      const sign = Math.sign(value);

      if (k === 0 && index === 1) {
        return -value;
      }

      if (k > 0 && index === k) {
        return sign * (k + 1);
      }

      if (k > 0 && index === k + 1) {
        return sign * k;
      }

      return value;
    });
  }

  return image;
}

function rationalFactors(
  image: readonly number[],
  classicalRank: number,
  sizes: readonly number[],
): readonly RationalLeviFactor[] {
  if (image.slice(0, classicalRank).some((v) => Math.abs(v) > classicalRank)) {
    throw new RangeError('Lusztig twist must preserve the classical Levi segment');
  }

  let offset = classicalRank;
  const blocks = sizes.map((size) => {
    const block = Array.from({ length: size }, (_, i) => offset + i + 1);
    offset += size;
    return block;
  });
  const keys = blocks.map((block) => block.join(','));
  const signs = blocks.map((block) => Math.sign(image[block[0] - 1]));
  const action = blocks.map((block, i) => {
    if (block.some((j) => Math.sign(image[j - 1]) !== signs[i])) {
      throw new RangeError('Lusztig twist must map each GL block with a uniform sign');
    }

    const images = block.map((j) => Math.abs(image[j - 1])).sort((a, b) => a - b);
    return keys.indexOf(images.join(','));
  });

  if (action.some((i) => i < 0)) {
    throw new RangeError('Lusztig twist must permute whole equal-sized GL blocks');
  }

  const seen = new Set<number>();
  const factors: RationalLeviFactor[] = [];

  for (let first = 0; first < blocks.length; first++) {
    if (seen.has(first)) {
      continue;
    }

    const cycle: number[] = [];
    let current = first;
    let sign = 1;

    do {
      seen.add(current);
      cycle.push(current);
      sign *= signs[current];
      current = action[current];
    } while (current !== first);

    let factor: RationalLeviFactor = {
      blocks: Object.freeze(cycle),
      size: sizes[first],
      extensionDegree: cycle.length,
    };

    if (sign < 0) {
      factor = { ...factor, unitary: true };
    }

    factors.push(Object.freeze(factor));
  }

  return Object.freeze(factors);
}

/** The preferred signed defect is 1 modulo 4; negative defects interchange the two alphabets. */
function preferredPair(relative: ClassicalRelativeCharacter): Bipartition {
  if (relative.defect % 4 === 3) {
    return [relative.pair[1], relative.pair[0]];
  }

  return relative.pair;
}

function orderProduct(rank: number): LaurentPolynomial {
  let product = ONE;

  for (let i = 1; i <= rank; i++) {
    product = product.mul(q.pow(2 * i).sub(1));
  }

  return product;
}

/**
 * Assemble split B/C Lusztig induction through the relative signed-Weyl
 * characteristic map and source/target Fourier families. Signed block cycles
 * give GL_m(q^d) or U_m(q^d) factors. Odd-defect series retain the preferred
 * signed-defect orientation before the Fourier transform, including cuspidal
 * comparison phases. The original Levi lattice and full ambient Frobenius
 * are retained; no Green, ICC or unipotent class tables are constructed.
 */
export function classicalLusztigData(
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  if (coset !== undefined && !group.components[0].indices.every((i) => coset.phi[i] === i)) {
    throw new RangeError('B/C Lusztig induction requires the split diagram action');
  }

  const frame = classicalStandardLevi(group, indices);
  const factors = rationalFactors(
    signedImage(frame.chain, word),
    frame.classicalRank,
    frame.blockSizes,
  );
  const forms = factors.map(typeALeviFactorForm);
  let action = identity(group.rank);

  for (const root of word) {
    action = multiply(action, group.reflectionMatrices[root]);
  }

  if (coset !== undefined) {
    action = multiply(action, coset.F);
  }

  const leviCoset = new RootDatumCoset(frame.levi, action);
  const models = factors.map((f, i) => forms[i].factorInput(f.size));
  const powers = factors.map((f) => f.extensionDegree);
  let offset = 0;
  let exchangeClassicalFrame = false;

  if (frame.classicalRank > 0) {
    const model = standardLeviDatum(group, frame.classicalRoots);
    models.unshift(model);
    powers.unshift(1);
    offset = 1;
    exchangeClassicalFrame = frame.classicalRank === 2 && model.components[0].indices[0] !== 0;
  }

  const leviCharacters = rationalLeviCharacterBasis(models, powers);
  const catalog = classicalBCCharacterProvider(group, coset);
  const targets = catalog.characters.map((c) => {
    const relative = classicalRelativeCharacter(c.parameter);
    return { defect: relative.defect, key: bipartitionKey(preferredPair(relative)) };
  });
  const almost = leviCharacters.map((source) => {
    let relative: ClassicalRelativeCharacter = { defect: 1, pair: [[], []] };

    if (offset > 0) {
      relative = classicalRelativeCharacter(source.parameter.factors[0]);
    }

    if (exchangeClassicalFrame && relative.defect === 1) {
      relative = { ...relative, pair: exchangeB2Generators(relative.pair) };
    }

    let sourceSign = 1n;
    const parts = source.parameter.factors.slice(offset).map((p, i) => {
      if (p.kind !== 'partition') {
        throw new Error('A rational GL/U Levi factor requires a partition');
      }

      sourceSign *= forms[i].characterSign(typeADegreeBounds(p.parts));
      return {
        parts: p.parts,
        extensionDegree: factors[i].extensionDegree,
        negative: factors[i].unitary === true,
      };
    });
    const expansion = rationalSignedLeviSchurProduct(preferredPair(relative), parts);
    return targets.map((target) => {
      if (target.defect !== relative.defect) {
        return 0n;
      }

      return sourceSign * (expansion.get(target.key) ?? 0n);
    });
  });

  let sourceFamilies: readonly UnipotentCharacterFamily[] = [];
  let stride = leviCharacters.length;

  if (offset > 0) {
    const source = unipotentCharacters(models[0]);
    sourceFamilies = source.families;
    stride /= source.characters.length;
  }

  const scalar = fourierLeviMap(almost, sourceFamilies, stride, catalog.families);
  const denominator = factors.reduce(
    (p, factor, i) =>
      p.mul(
        integralLeviPolynomialPower(forms[i].orderProduct(factor.size), factor.extensionDegree),
      ),
    orderProduct(frame.classicalRank),
  );
  let degreeIndex = orderProduct(frame.chain.length).divExact(denominator);
  const splitRank =
    frame.classicalRank + factors.reduce((sum, f, i) => sum + forms[i].splitRank(f.size), 0);

  if ((frame.chain.length - splitRank) % 2 !== 0) {
    degreeIndex = degreeIndex.neg();
  }

  let data: LusztigData = {
    group,
    ...frame,
    leviCoset,
    leviSimpleRoots: indices,
    twistWord: word,
    factors,
    leviCharacters,
    groupCharacters: catalog.characters,
    scalar,
    degreeIndex,
    inducedDegrees: inducedCharacterDegrees(leviCharacters, degreeIndex),
  };

  if (coset !== undefined) {
    data = { ...data, coset };
  }

  return Object.freeze(data);
}
