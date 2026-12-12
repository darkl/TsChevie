import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { fractions, inverse, multiply, rationalMultiply } from '../../../../algebra/Matrix.js';
import { subspets } from '../../../../rootdata/RootDatumSubcoset.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { ss } from '../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { reducedWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import { eigenvaluePhase } from '../../symbolic/EigenvalueSpecialization.js';
import { nonSelfDualCycleConditions } from '../../symbolic/signed-cycles/SignedCycleData.js';
import { projectiveRationalKey, scalarStabilizer } from './ScalarStabilizer.js';
import type {
  ProjectiveSymplecticClassInfo,
  ProjectiveSymplecticFrame,
  ProjectiveSymplecticRepresentative,
  ProjectiveSymplecticSpecialization,
} from './ProjectiveSymplecticTypes.js';

/**
 * The marked half-spectrum is x,x^q,... in each block. Frobenius rotates a
 * positive block and returns through mu/x in a negative one. On 2*lambda_i-mu
 * this is an ordinary signed permutation. Convert its exact root permutation
 * to a word by Coxeter descent, preserving the actual ambient root indices.
 */
function frobeniusWord(
  frame: ProjectiveSymplecticFrame,
  info: ProjectiveSymplecticClassInfo,
): readonly number[] {
  const n = frame.group.rank;
  const image = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let offset = 0;
  for (const block of info.profile.primary) {
    for (let j = 0; j < block.degree; j++) {
      let sign = 1;
      if (j + 1 === block.degree) {
        sign = block.sign;
      }
      image[offset + j][offset + ((j + 1) % block.degree)] = sign;
    }
    offset += block.degree;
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
  const parameter = info.lift.parameter;
  const mu = parameter.multiplier;
  if (mu === undefined) {
    throw new Error('A GSp lift retains its multiplier');
  }
  const cycles = parameter.cycles;
  const { q, values } = validatedEigenvalues(
    [mu, ...cycles.map((c) => c.element)],
    nonSelfDualCycleConditions(cycles, mu),
    options,
  );
  const multiplier = eigenvaluePhase(mu.expression, q, values);
  if (q % 2n !== 0n) {
    const square = moduloOne(multiplier.mul((q - 1n) / 2n)).equals(0);
    if (square !== (info.profile.multiplierSquareClass === 'square')) {
      throw new RangeError('The marked multiplier has a different square class');
    }
  }
  const half = cycles.flatMap((cycle) => {
    const phase = eigenvaluePhase(cycle.element.expression, q, values);
    return Array.from({ length: cycle.length }, (_, j) => moduloOne(phase.mul(q ** BigInt(j))));
  });
  const phases = [...half, ...half.map((phase) => moduloOne(multiplier.sub(phase)))];
  const stabilizer = scalarStabilizer(
    phases,
    q,
    phases.map(() => '1'),
    1,
    [2],
  );
  if (stabilizer.rationalOrder !== info.profile.scalarOrder) {
    throw new RangeError('The marked lift has a different simultaneous scalar stabilizer');
  }
  const cover = [...half, multiplier];
  const element = ss(
    frame.group,
    frame.coveringWeights.map((row) =>
      row.reduce((sum, value, j) => sum.add(cover[j].mul(value)), new Rational(0)),
    ),
  );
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
    word ??= frobeniusWord(frame, info);
    return projectiveSymplecticRepresentative(frame, coset, info, word, options);
  };
}
