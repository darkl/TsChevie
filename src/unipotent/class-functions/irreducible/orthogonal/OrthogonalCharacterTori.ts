import {
  torusSignedCycles,
  type TorusSignedCycle,
} from '../../symbolic/signed-cycles/SignedCycleMatching.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { UnipotentCharacterProvider } from '../../../UnipotentCharacterTypes.js';
import {
  evenSignedParameters,
  type EvenSignedParameter,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../../../classical/characters/SignedCharacters.js';
import { evenSignedCharacterValue } from '../../../type-d/EvenSignedCharacters.js';
import { twistedDCharacterParameters } from '../../../type-d/TwistedDCharacters.js';
import { signedPermutationWord } from '../../../classical/characters/SignedWords.js';
import { evenSignedImageWord } from '../../../type-d/EvenSignedWords.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type {
  OrthogonalCharacterCore,
  OrthogonalCharacterFactor,
} from './OrthogonalCharacterTypes.js';
import type { OrthogonalCharacterDomain } from './OrthogonalCharacterDomain.js';

/** A unitary relative cycle traverses the reciprocal half on alternate turns.
 * Each such turn exchanges d pairs in the original vector frame. */
export function reverseUnitaryFrame(
  factors: readonly Pick<OrthogonalCharacterFactor, 'degree' | 'sign'>[],
  cycles: readonly EvenTorusCycle[],
): boolean {
  let odd = false;
  for (const cycle of cycles) {
    const factor = factors[cycle.factor];
    if (
      factor?.sign === -1 &&
      factor.degree % 2 === 1 &&
      Math.floor(cycle.relativeLength / 2) % 2 === 1
    ) {
      odd = !odd;
    }
  }
  return odd;
}

/** A reversed core frame toggles the chosen SO embedding exactly once. */
export function orthogonalTorusOrientation(
  orientation: 'even' | 'odd' = 'even',
  reversed: boolean = false,
): 'even' | 'odd' {
  if (!reversed) {
    return orientation;
  }
  if (orientation === 'odd') {
    return 'even';
  }
  return 'odd';
}

/**
 * One rational torus of the embedded dual type-A Levi in the original SO frame.
 * The input cycles are ordered by factor and then by their relative partition.
 */
function characterImage(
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
  if (domain.even && orientation === 'odd') {
    for (const [i, value] of image.entries()) {
      image[i] = value * (1 - 2 * Number(i === 0)) * (1 - 2 * Number(Math.abs(value) === 1));
    }
  }
  return image;
}

/** The total signed Frobenius cycles of the marked torus, including its SO orientation. */
export function orthogonalCharacterCycles(
  domain: OrthogonalCharacterDomain,
  cycles: readonly EvenTorusCycle[],
  orientation: 'even' | 'odd',
): readonly TorusSignedCycle[] {
  const image = characterImage(domain, cycles, orientation);
  const action = image.map((target) =>
    Array.from({ length: domain.rank }, (_, j) =>
      Math.abs(target) === j + 1 ? Math.sign(target) : 0,
    ),
  );
  return torusSignedCycles(action, domain.rank, false);
}

/** Construct the same signed action as an ambient simple-reflection word. */
export function orthogonalCharacterWord(
  domain: OrthogonalCharacterDomain,
  cycles: readonly EvenTorusCycle[],
  orientation: 'even' | 'odd',
): readonly number[] {
  return orthogonalImageWord(
    domain,
    domain.frame.rootOrder,
    characterImage(domain, cycles, orientation),
  );
}

/** Remove the graph action from an embedded signed torus before descent to a Weyl word. */
export function orthogonalImageWord(
  domain: Pick<OrthogonalCharacterDomain, 'rank' | 'form' | 'even'>,
  rootOrder: readonly number[],
  action: readonly number[],
): readonly number[] {
  if (!domain.even) {
    return signedPermutationWord(action, rootOrder);
  }
  const image = [...action];
  // wF is the signed action above. Remove the nonsplit outer sign from its output.
  if (domain.form === 'nonsplit') {
    for (const [i, value] of image.entries()) {
      if (Math.abs(value) === 1) {
        image[i] = -value;
      }
    }
  }
  if (domain.rank === 1) {
    return Object.freeze([]);
  }
  return Object.freeze(evenSignedImageWord(image).map((i) => rootOrder[i]));
}

/** The sign epsilon_G epsilon_L for the actual rational Levi, including the nonsplit D rank. */
export function orthogonalInductionSign(
  domain: Pick<OrthogonalCharacterDomain, 'rank' | 'form'>,
  factors: readonly {
    readonly sign: 1 | -1;
    readonly partition: readonly number[];
  }[],
  core?: Pick<OrthogonalCharacterCore, 'rank' | 'form'>,
  negative?: Pick<OrthogonalCharacterCore, 'rank' | 'form'>,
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
  if ((domain.rank - Number(domain.form === 'nonsplit') - leviRank) % 2 === 0) {
    return 1;
  }
  return -1;
}

/**
 * Read the torus multiplicity of one actual D row from its sparse Fourier
 * family and the principal Weyl characters. This is the same decomposition
 * as torus Lusztig induction, without constructing its complete character table.
 * The preferred nonsplit extensions and both split D class indices are retained.
 */
export function orthogonalCoreTorusCoefficient(
  catalog: UnipotentCharacterProvider,
  rank: number,
  twisted: boolean,
  characterIndex: number,
): (cycle: EvenSignedParameter) => bigint {
  const family = catalog.families.find((f) => f.characterIndices.includes(characterIndex));
  if (!family) {
    throw new Error('Missing orthogonal Fourier family');
  }
  const j = family.characterIndices.indexOf(characterIndex);
  const principal = new Map(
    catalog.almostHarishChandraSeries[0].characterIndices.map((i, k) => [i, k]),
  );
  let parameters: readonly EvenSignedParameter[];
  if (twisted) {
    parameters = twistedDCharacterParameters(rank).map((partitions) => ({ partitions }));
  } else {
    parameters = evenSignedParameters(rank).characters;
  }
  const weights = family.characterIndices.flatMap((i, k) => {
    const position = principal.get(i);
    if (position === undefined) {
      return [];
    } else {
      return [{ parameter: parameters[position], weight: family.fourier[k][j] }];
    }
  });
  return (cycle) =>
    weights
      .reduce((sum, { parameter, weight }) => {
        let value;
        if (twisted) {
          value = signedCharacter(parameter.partitions, cycle.partitions);
        } else {
          value = evenSignedCharacterValue(parameter, cycle);
        }
        return sum.add(weight.mul(value));
      }, new Rational(0))
      .toBigInt();
}
