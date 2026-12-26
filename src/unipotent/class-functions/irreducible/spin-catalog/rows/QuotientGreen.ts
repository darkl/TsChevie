import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import {
  fractions,
  inverse,
  rationalMultiply,
  type RationalMatrix,
  type Matrix,
} from '../../../../../algebra/Matrix.js';
import { SemisimpleElement } from '../../../../../rootdata/semisimple/geometric/SemisimpleElement.js';
import { RationalSemisimpleClasses } from '../../../../../rootdata/semisimple/rational/RationalSemisimpleClasses.js';
import { semisimpleTorusIntersection } from '../../../../../rootdata/semisimple/tori/SemisimpleTorusIntersection.js';
import type { SemisimpleTorusIntersectionOptions } from '../../../../../rootdata/semisimple/tori/TorusIntersectionTypes.js';
import { signedImageCycles } from '../../../../classical/characters/SignedWords.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { evenSignedImageClass } from '../../../../type-d/EvenSignedWords.js';
import { rootOfUnity } from '../../../symbolic/EigenvalueSpecialization.js';
import { orthogonalMatchingBlock } from '../../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { blockGreenValue } from '../../../symbolic/signed-cycles/LinearBlocks.js';
import { signedCycles } from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import { oriented } from '../../half-spin-forks/HalfSpinForkTori.js';
import { transferBlock } from '../half-spin/NegativeFrobenius.js';
import { orthogonalImageWord } from '../../orthogonal/OrthogonalCharacterTori.js';
import { spinPartitionSize } from '../../signed/SignedSpinDomain.js';
import type { FaithfulSpinCharacter } from '../../spin/FaithfulSpinCharacter.js';
import { spinFrame } from '../../spin/SpinFrame.js';
import type { HalfSpinNonliftingClass } from '../half-spin/ClassTypes.js';

// qP carries y back to y modulo the selected volume lattice. In particular
// the sign on the q² return is a Witt sign, independent of the Levi cut.
function negativeTransport(column: HalfSpinNonliftingClass): number[] {
  const { fixed, free } = column.point;
  const image: number[] = [];
  if (fixed) {
    const r = spinPartitionSize(fixed.partition) / 2;
    const sign = fixed.signs.reduce<number>((a, b) => a * b, 1);
    for (let i = 0; i < r; i++) {
      image.push(r + i + 1);
    }
    image.push(sign);
    for (let i = 1; i < r; i++) {
      image.push(i + 1);
    }
  }
  for (const { degree, partition, sign } of free) {
    const width = spinPartitionSize(partition);
    const start = image.length;
    for (let i = 0; i < (degree - 1) * width; i++) {
      image.push(start + i + width + 1);
    }
    for (let i = 0; i < width; i++) {
      image.push(sign * (start + i + 1));
    }
  }
  return oriented(image, Number(column.orientation === 'odd') as 0 | 1);
}

// Change basis only for the Weyl action. The weight and semisimple point
// must still be paired in X_η and its dual, including the central translates.
function signedAction(lattice: RationalMatrix, action: Matrix, back: RationalMatrix): number[] {
  const natural = rationalMultiply(rationalMultiply(lattice, fractions(action)), back);
  return natural.map((row) => {
    const i = row.findIndex((x) => !x.equals(0));
    if (i < 0 || (!row[i].equals(1) && !row[i].equals(-1))) {
      throw new Error('Expected a signed permutation of the vector planes');
    }
    return Number(row[i].numerator) * (i + 1);
  });
}

// Restrict the return to one geometric factor. Offsets are zero-based,
// signed images one-based. A unitary return reverses its scalar coordinates.
function restrict(image: readonly number[], start: number, size: number, degree: number): number[] {
  return Array.from({ length: size }, (_, index) => {
    let slot = start + index + 1;
    for (let i = 0; i < degree; i++) {
      slot = Math.sign(slot) * image[Math.abs(slot) - 1];
    }
    const relative = Math.abs(slot) - start;
    if (relative < 1 || relative > size) {
      throw new Error('The rational torus must preserve each returning primary');
    }
    return Math.sign(slot) * relative;
  });
}

function greenProduct(column: HalfSpinNonliftingClass) {
  const { fixed, free } = column.point;
  let fixedSize = 0;
  let fixedBlock: ReturnType<typeof orthogonalMatchingBlock> | undefined;
  if (fixed) {
    fixedSize = spinPartitionSize(fixed.partition);
    const block = transferBlock(fixed);
    fixedBlock = orthogonalMatchingBlock(block, 1);
  }
  function green(image: readonly number[]): LaurentPolynomial {
    let value = ONE;
    if (fixedBlock) {
      const returned = restrict(image, 0, fixedSize / 2, 2);
      const { partitions, degeneracy } = evenSignedImageClass(returned);
      const values = fixedBlock.greenValue(signedCycles(partitions));
      if (!('direct' in values)) {
        throw new Error('The transferred space has even dimension');
      }
      let selected = values.direct;
      if (degeneracy === 0) {
        selected = values.reversed;
      }
      value = integralLeviPolynomialPower(selected, 2);
    }
    let offset = fixedSize;
    for (const { partition, degree, sign } of free) {
      const multiplicity = spinPartitionSize(partition);
      const returned = restrict(image, offset, multiplicity, degree);
      const { partitions } = signedImageCycles(returned);
      const block = { length: degree, sign, multiplicity, unipotentPartition: partition };
      value = value.mul(blockGreenValue(block, partitions.flat()));
      offset += multiplicity * degree;
    }
    return value;
  }
  return green;
}

/** Ordinary Green functions factor through the central isogeny on the
 * connected centralizer. Keep every rational component transport on the
 * original lattice and factor only its Green contribution. */
export function quotientGreen(
  ordinary: FaithfulSpinCharacter,
  column: HalfSpinNonliftingClass,
  options?: SemisimpleTorusIntersectionOptions,
): Polynomial {
  const { fieldSize: q, logarithm } = column;
  const { group } = ordinary;
  const frame = spinFrame(group, q, logarithm);
  const back = inverse(frame.lattice);
  const physical = rationalMultiply(
    back,
    logarithm.map((x) => [x]),
  ).map(([x]) => x);
  const element = new SemisimpleElement(group, physical);
  // SemisimpleElement.act pulls back a character word, so use its inverse on Y.
  const transporter = [
    ...orthogonalImageWord(frame, frame.rootOrder, negativeTransport(column)),
  ].reverse();
  const semisimple = new RationalSemisimpleClasses(group, element, q, { transporter });
  const selected = semisimple.classes.find((c) => c.members.includes(0))!;
  const end = Number(column.orientation === 'odd') as 0 | 1;
  const green = greenProduct(column);
  let sum = new Polynomial([]);
  for (const { torus, character, coefficient } of ordinary.terms) {
    const intersection = semisimpleTorusIntersection(semisimple, torus, selected, options);
    for (const { point, transports } of intersection.points) {
      const weight = rootOfUnity(point.evaluate(character)).mul(coefficient);
      for (const { centralizerTorus } of transports) {
        const image = signedAction(frame.lattice, centralizerTorus.F, back);
        const factor = green(oriented(image, end));
        sum = sum.add(Polynomial.of(factor).scale(weight));
      }
    }
  }
  return sum;
}
