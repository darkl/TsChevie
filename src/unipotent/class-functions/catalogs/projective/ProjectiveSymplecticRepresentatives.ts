import { projectiveSymplecticSpectrum } from './ProjectiveSymplecticSpectrum.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { fractions, inverse, multiply, rationalMultiply } from '../../../../algebra/Matrix.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import {
  ss,
  type SemisimpleElement,
} from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { reducedWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { projectiveRationalKey } from './ScalarStabilizer.js';
import type {
  ProjectiveSymplecticClassInfo,
  ProjectiveSymplecticFrame,
  ProjectiveSymplecticRepresentative,
  ProjectiveSymplecticSpecialization,
} from './ProjectiveSymplecticTypes.js';

/** One signed Frobenius orbit of equal-multiplicity eigenspaces in natural half-spectrum order. */
export interface ProjectiveSymplecticReturnBlock {
  readonly degree: number;
  readonly multiplicity: number;
  readonly sign: 1 | -1;
}

/**
 * Frobenius cycles eigenvalue blocks while keeping each vector position inside
 * its multiplicity block. Negative returns replace lambda by mu/lambda. On
 * 2*lambda-mu this is a signed permutation; Coxeter descent converts its full
 * root action to an ambient word in the caller's actual simple-root indices.
 */
export function projectiveSymplecticFrobeniusWord(
  frame: ProjectiveSymplecticFrame,
  blocks: readonly ProjectiveSymplecticReturnBlock[],
): readonly number[] {
  const n = frame.group.rank;
  const image = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let offset = 0;
  for (const block of blocks) {
    for (let j = 0; j < block.degree; j++) {
      let sign = 1;
      if (j + 1 === block.degree) {
        sign = block.sign;
      }
      for (let k = 0; k < block.multiplicity; k++) {
        image[offset + j * block.multiplicity + k][
          offset + ((j + 1) % block.degree) * block.multiplicity + k
        ] = sign;
      }
    }
    offset += block.degree * block.multiplicity;
  }
  if (offset !== n) {
    throw new Error('The signed return blocks must fill the natural half-spectrum');
  }
  const action = rationalMultiply(
    rationalMultiply(inverse(fractions(frame.doubledWeights)), fractions(image)),
    fractions(frame.doubledWeights),
  ).map((row) => row.map((value) => safeNumber(value.toBigInt())));
  const positions = new Map(frame.group.roots.map((root, i) => [root.join(','), i]));
  const permutation = multiply(frame.group.roots, action).map((row) => {
    const target = positions.get(row.join(','));
    if (target === undefined) {
      throw new Error('The signed return must preserve every paired root');
    }
    return target;
  });
  return Object.freeze([...reducedWord(frame.group, permutation)].reverse());
}

/** Evaluate the original adjoint X basis on a full natural half-spectrum and its common multiplier. */
export function projectiveSymplecticPoint(
  frame: ProjectiveSymplecticFrame,
  half: readonly Rational[],
  multiplier: Rational,
): SemisimpleElement {
  if (half.length !== frame.group.rank) {
    throw new Error('A projective point needs one natural half-eigenvalue per rank');
  }
  const cover = [...half, multiplier];
  return ss(
    frame.group,
    frame.coveringWeights.map((row) =>
      row.reduce((sum, value, j) => sum.add(cover[j].mul(value)), new Rational(0)),
    ),
  );
}

/** Resolve the marked GSp lift, preserving multiplier covariance and the rational projective label. */
export function projectiveSymplecticRepresentative(
  frame: ProjectiveSymplecticFrame,
  coset: RootDatumCoset,
  info: ProjectiveSymplecticClassInfo,
  word: readonly number[],
  options: ProjectiveSymplecticSpecialization,
): ProjectiveSymplecticRepresentative {
  if (!info.classExists(options.fieldSize)) {
    throw new RangeError('The requested projective symplectic family is absent at this field');
  }
  const { q, half, phases, multiplier, stabilizer } = projectiveSymplecticSpectrum(
    info.parameter,
    options,
  );
  const element = projectiveSymplecticPoint(frame, half, multiplier);
  if (!element.pow(q).act(word).equals(element)) {
    throw new Error('The signed return must transport the Frobenius image to its marked point');
  }
  const centralizerOrder = info.centralizerOrder.evaluate(q).toBigInt();
  const classSize = info.classSize.evaluate(q).toBigInt();
  return Object.freeze({
    group: frame.group,
    fieldSize: q,
    element,
    frobeniusWord: word,
    connectedCentralizer: subspets(coset, [], word),
    scalarStabilizer: stabilizer,
    rationalKey: projectiveRationalKey(phases, q, undefined, 1, [{ phase: multiplier, weight: 2 }]),
    centralizerOrder,
    classSize,
  });
}

/** Cache the profile return word independently of the selected eigenvalues and field. */
export function projectiveSymplecticRepresentativeFactory(
  frame: ProjectiveSymplecticFrame,
  coset: RootDatumCoset,
  info: ProjectiveSymplecticClassInfo,
): (options: ProjectiveSymplecticSpecialization) => ProjectiveSymplecticRepresentative {
  let word: readonly number[] | undefined;
  return (options: ProjectiveSymplecticSpecialization): ProjectiveSymplecticRepresentative => {
    word ??= projectiveSymplecticFrobeniusWord(
      frame,
      info.profile.primary.map((block) => ({
        degree: block.degree,
        sign: block.sign,
        multiplicity: 1,
      })),
    );
    return projectiveSymplecticRepresentative(frame, coset, info, word, options);
  };
}
