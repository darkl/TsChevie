import { signedPermutationWord } from '../../../classical/characters/SignedWords.js';
import { evenSignedImageWord } from '../../../type-d/EvenSignedWords.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { OrthogonalCharacterCore } from './OrthogonalCharacterTypes.js';
import type { OrthogonalCharacterDomain } from './OrthogonalCharacterDomain.js';

/**
 * One rational torus of the embedded dual type-A Levi in the original SO frame.
 * The input cycles are ordered by factor and then by their relative partition.
 */
export function orthogonalCharacterWord(
  domain: OrthogonalCharacterDomain,
  cycles: readonly EvenTorusCycle[],
  orientation: 'even' | 'odd',
): readonly number[] {
  const image: number[] = [];
  for (const { length, sign } of cycles) {
    const first = image.length;
    for (let i = 0; i < length; i++) {
      let next = sign * (first + 1);
      if (i + 1 < length) {
        next = first + i + 2;
      }
      image.push(next);
    }
  }
  if (image.length !== domain.rank) {
    throw new Error('Character torus did not fill the vector rank');
  }
  if (!domain.even) {
    return signedPermutationWord(image, domain.frame.rootOrder);
  }
  if (orientation === 'odd') {
    for (const [i, value] of image.entries()) {
      image[i] = value * (1 - 2 * Number(i === 0)) * (1 - 2 * Number(Math.abs(value) === 1));
    }
  }
  // wF is the signed action above. Remove the nonsplit outer sign from its output.
  if (domain.nonsplit) {
    for (const [i, value] of image.entries()) {
      if (Math.abs(value) === 1) {
        image[i] = -value;
      }
    }
  }
  if (domain.rank === 1) {
    return Object.freeze([]);
  }
  return Object.freeze(evenSignedImageWord(image).map((i) => domain.frame.rootOrder[i]));
}

/** The sign epsilon_G epsilon_L for the actual rational Levi, including the nonsplit D rank. */
export function orthogonalInductionSign(
  domain: OrthogonalCharacterDomain,
  factors: readonly { readonly sign: 1 | -1; readonly partition: readonly number[] }[],
  core?: OrthogonalCharacterCore,
  negative?: OrthogonalCharacterCore,
): 1 | -1 {
  const coreRank =
    (core?.rank ?? 0) +
    (negative?.rank ?? 0) -
    Number((core?.form === 'nonsplit') !== (negative?.form === 'nonsplit'));
  const leviRank =
    coreRank +
    factors.reduce((sum, f) => {
      const m = f.partition.reduce((a, b) => a + b, 0);
      let r = m;
      if (f.sign === -1) {
        r = Math.floor(m / 2);
      }
      return sum + r;
    }, 0);
  if ((domain.rank - Number(domain.nonsplit) - leviRank) % 2 === 0) {
    return 1;
  }
  return -1;
}
