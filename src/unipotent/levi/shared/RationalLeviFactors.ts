// Rational-Levi conventions follow MIT Chevie.jl Lusztig.jl and Cosets.jl.
// Jean Michel & Goetz Pfeiffer (C) 1994-2012.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RationalLeviFactor } from '../lusztig/LusztigTypes.js';

/**
 * Group geometric GL blocks into Frobenius cycles of equal size. Uniform
 * signed coordinate images give GL_m(q^d) or U_m(q^d); the initial classical
 * segment is kept separate. Reject actions that cut through a block.
 */
export function rationalLeviFactors(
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

  return rationalLeviBlockCycles(
    sizes,
    action,
    (cycle) => cycle.reduce((sign, block) => sign * signs[block], 1) < 0,
  );
}

/**
 * Enumerate a validated whole-block permutation in increasing first-block
 * order. Follow the forward row action, retain singleton cycles, and freeze
 * the resulting rational factors. The caller supplies its split/unitary form
 * rule, independently of how its root system represents the block action.
 */
export function rationalLeviBlockCycles(
  sizes: readonly number[],
  action: readonly number[],
  isUnitary: (cycle: readonly number[]) => boolean,
): readonly RationalLeviFactor[] {
  const seen = new Set<number>();
  const factors: RationalLeviFactor[] = [];

  for (let first = 0; first < sizes.length; first++) {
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

    if (isUnitary(factor.blocks)) {
      factor = { ...factor, unitary: true };
    }

    factors.push(Object.freeze(factor));
  }

  return Object.freeze(factors);
}
