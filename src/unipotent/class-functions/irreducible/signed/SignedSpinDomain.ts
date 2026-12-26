import { finiteField, type FiniteField } from '../../../FiniteField.js';
import { integer, Rational } from '../../../../algebra/Rational.js';
import {
  enumerationBudget,
  moduloOne,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { primaryRank } from '../../catalogs/PrimaryProfiles.js';
import type { EvenOrthogonalLabel } from '../../symbolic/ConstrainedExpressionTypes.js';
import { orthogonalOrientations } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { orthogonalWittSign } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { SignedSpinStartingPair } from './StartingPairTypes.js';
import { chainCounts } from './OrdinaryFlags.js';
import type {
  Sign,
  SignedSpinClass,
  SignedSpinFixed,
  SignedSpinFree,
  SignedSpinPrimary,
  SignedSpinProduct,
} from './SignedSpinTypes.js';

/** A separate q-orbit for the linear factor, even on a reciprocal pair. */
export interface SignedOrbit {
  readonly primary: number;
  readonly inverse: boolean;
  readonly degree: number;
  readonly phase: Rational;
}

/** Quadratic characters of −1 and 2 over the actual finite field, including extensions. */
export interface QuadraticSigns {
  readonly minus: Sign;
  readonly two: Sign;
}

/** Sizes, signs and partitions used before selecting the free eigenvalue phases. */
export type SpinPrimaryShape = SignedSpinFixed | Omit<SignedSpinFree, 'phase'>;

/** Vector projection in the spinor kernel, with the chosen SO orbit and all linear returns. */
export interface SignedVectorClass extends QuadraticSigns {
  readonly dimension: number;
  readonly orbits: readonly SignedOrbit[];
  readonly primary: readonly SignedSpinPrimary[];
  readonly orientation: EvenOrthogonalLabel['orientation'];
}

/** Validated data common to every primary assignment on this class. */
export interface SignedDomain extends SignedVectorClass {
  readonly field: FiniteField;
  readonly halfDimension: number;
  readonly coveringSign: Sign;
  readonly scalarExponent: bigint;
  /** Joint central and spinor weight before the individual flag completions. */
  readonly inputWeight: Sign;
  readonly additiveScale: Sign;
  readonly residual: Exclude<SignedSpinProduct['residual'], SignedSpinStartingPair>;
  readonly maximumTerms: number;
}

/** Validate a geometric mark before using it in a character weight. */
export function checkedSign(value: Sign | undefined, name: string): Sign {
  if (value !== 1 && value !== -1) {
    throw new RangeError(name + ' must be +1 or -1');
  }
  return value;
}

/** Combine the spinor character with the action of a validated covering lift. */
export function spinWeight(spinor: Sign, lift: Sign, coveringSign: Sign): Sign {
  const mark = checkedSign(spinor, 'Transporter spinor sign');
  if (coveringSign === -1 && lift === -1) {
    return -mark as Sign;
  }
  return mark;
}

/** Keep both proper orbits apart whenever all centralizing isometries have determinant one. */
export function signedOrientation(
  primary: readonly SpinPrimaryShape[],
  mark: SignedSpinClass['orientation'],
): EvenOrthogonalLabel['orientation'] {
  const fixed = primary.flatMap((b) => ('eigenvalue' in b ? [b.partition] : []));
  const orientation = mark ?? 'unique';
  if (primary.length === 0) {
    if (orientation !== 'unique') {
      throw new RangeError('An empty quotient has no orientation choice');
    }
  } else if (!orthogonalOrientations(fixed).includes(orientation)) {
    throw new RangeError(
      'Choose the SO orientation even or odd precisely when neither fixed partition has an odd part',
    );
  }
  return orientation;
}

/** Square class signs for the two odd-field constants used in the column formula. */
export function quadraticSigns(q: bigint): QuadraticSigns {
  let minus: Sign = 1,
    two: Sign = 1;
  if (q % 4n === 3n) {
    minus = -1;
  }
  if (q % 8n === 3n || q % 8n === 5n) {
    two = -1;
  }
  return { minus, two };
}

/** Validate a Jordan or signed cycle partition, allowing the empty Weyl partition. */
export function spinPartitionSize(parts: readonly number[]): number {
  let total = 0;
  for (const [i, part] of parts.entries()) {
    if (!Number.isSafeInteger(part) || part < 1 || (i > 0 && parts[i - 1] < part)) {
      throw new RangeError('Use descending partitions of positive integer lengths');
    }
    total += part;
  }
  if (!Number.isSafeInteger(total)) {
    throw new RangeError('Partition size exceeds safe indexing');
  }
  return total;
}

/** Snapshot one nonempty primary or dual slot with its validated size. */
export function spinPartition(parts: readonly number[]): {
  readonly partition: readonly number[];
  readonly size: number;
} {
  if (parts.length === 0) {
    throw new RangeError('Use a nonempty partition for each primary or slot');
  }
  const partition = Object.freeze([...parts]);
  return { partition, size: spinPartitionSize(partition) };
}

/** Test the support of the joint spinor and covering character, including intermediate quotients. */
export function supported(
  primary: readonly (SpinPrimaryShape | undefined)[],
  omega: Sign,
): boolean {
  const lines = new Set<number>();
  for (const block of primary) {
    if (block === undefined) {
      continue;
    }
    if (!('eigenvalue' in block)) {
      if (block.partition.some((x) => x % 2 !== 0)) {
        return false;
      }
      continue;
    }
    const odd = block.partition.filter((x) => x % 2 !== 0);
    if (new Set(odd).size !== odd.length) {
      return false;
    }
    for (const sign of block.signs) {
      let line: number = sign;
      if (block.eigenvalue === -1) {
        line *= omega;
      }
      lines.add(line);
    }
  }
  return lines.size <= 1;
}

/** Validate orthogonal chains and return the determinant square class in Cayley coordinates. */
export function fixedDeterminant(block: SignedSpinFixed): number {
  checkedSign(block.eigenvalue, 'Fixed eigenvalue');
  let odd = 0;
  for (const [length, dimension] of chainCounts(block.partition)) {
    if (length % 2 !== 0) {
      odd++;
    } else if (dimension % 2 !== 0) {
      throw new RangeError('Even orthogonal lengths require even multiplicity');
    }
  }
  if (block.signs.length !== odd) {
    throw new RangeError('Supply one primitive determinant sign per distinct odd length');
  }
  // In the antidiagonal chain model reversal cancels the alternating signs.
  return block.signs.reduce<number>((d, x) => d * checkedSign(x, 'Primitive determinant'), 1);
}

function freeOrbits(
  q: bigint,
  block: SignedSpinFree,
  index: number,
  seen: Set<string>,
): SignedOrbit[] {
  const { degree, sign } = block;
  checkedSign(sign, 'Return sign');
  if (!Number.isSafeInteger(degree) || degree < 1) {
    throw new RangeError('A free primary needs a positive trace degree');
  }
  let phase = moduloOne(block.phase);
  const initial = phase;
  for (let j = 0; j < degree; j++) {
    const inverse = moduloOne(phase.neg());
    if (phase.equals(inverse) || seen.has(String(phase))) {
      throw new RangeError('Free primaries require disjoint full reciprocal orbits away from ±1');
    }
    seen.add(String(phase));
    seen.add(String(inverse));
    phase = moduloOne(phase.mul(q));
  }
  if (!phase.equals(moduloOne(initial.mul(sign)))) {
    throw new RangeError('Free eigenvalue has the wrong rational return sign or degree');
  }
  if (sign === -1) {
    return [{ primary: index, inverse: false, degree: 2 * degree, phase: initial }];
  }
  return [
    { primary: index, inverse: false, degree, phase: initial },
    { primary: index, inverse: true, degree, phase: moduloOne(initial.neg()) },
  ];
}

/**
 * Normalize the marked projection with the prescribed determinant in even dimension.
 * A self-twisted series has square determinant. Ordinary returns allow both signs.
 * For parabolic products the primary sizes determine the ambient dimension.
 */
export function signedVectorClass(
  input: readonly SignedSpinPrimary[],
  q: bigint,
  mark: SignedSpinClass['orientation'],
  expectedDimension?: number,
  expectedDeterminant: Sign = 1,
  expectedSpinor: Sign = 1,
): SignedVectorClass {
  const { minus, two } = quadraticSigns(q);
  const seen = new Set<string>();
  const fixed = new Set<number>();
  const free: SignedSpinFree[] = [];
  const blocks: SignedSpinPrimary[] = [];
  const orbits: SignedOrbit[] = [];
  let dimension = 0,
    determinant = 1,
    spinor = 1,
    freeRank = 0;
  for (const [primary, block] of input.entries()) {
    const { partition, size } = spinPartition(block.partition);
    if ('eigenvalue' in block) {
      if (fixed.has(block.eigenvalue)) {
        throw new RangeError('Combine all chains at the same fixed eigenvalue');
      }
      fixed.add(block.eigenvalue);
      const det = fixedDeterminant(block);
      blocks.push(
        Object.freeze({
          eigenvalue: block.eigenvalue,
          partition,
          signs: Object.freeze([...block.signs]),
        }),
      );
      determinant *= det;
      dimension += size;
      let phase = new Rational(0);
      if (block.eigenvalue === -1) {
        if (size % 2 !== 0) {
          throw new RangeError('The vector projection must have determinant one');
        }
        spinor *= det;
        phase = new Rational(1, 2);
      }
      orbits.push({ primary, degree: 1, phase, inverse: false });
      continue;
    }
    free.push(block);
    const orbit = freeOrbits(q, block, primary, seen);
    orbits.push(...orbit);
    blocks.push(
      Object.freeze({ degree: block.degree, sign: block.sign, phase: orbit[0].phase, partition }),
    );
    freeRank += primaryRank(block);
    // On the linear and norm-one tori the spinor character detects squares.
    const power = orbit[0].phase.mul(q ** BigInt(block.degree) - BigInt(block.sign)).toBigInt();
    if (size % 2 !== 0 && power % 2n !== 0n) {
      spinor *= -1;
    }
  }
  if (spinor !== expectedSpinor) {
    if (expectedSpinor === -1) {
      throw new RangeError('A nonsquare Clifford norm requires a nonsquare vector spinor norm');
    }
    throw new RangeError('The vector class must belong to the spinor kernel');
  }
  determinant *= orthogonalWittSign(free) * minus ** freeRank;
  dimension += 2 * freeRank;
  if (expectedDimension !== undefined && expectedDimension !== dimension) {
    throw new RangeError('The class must have the specified dimension');
  }
  if (dimension % 2 === 0 && determinant !== expectedDeterminant) {
    throw new RangeError('The primary forms disagree with the required even Witt form');
  }

  const orientation = signedOrientation(blocks, mark);
  return { dimension, orbits, primary: Object.freeze(blocks), orientation, minus, two };
}

/** Check all class, Witt and scalar data before applying a vanishing test. */
export function signedDomain(
  q: number | bigint,
  product: SignedSpinProduct,
  point: SignedSpinClass,
): SignedDomain {
  const field = finiteField(q, 0);
  if (field.characteristic === 2) {
    throw new RangeError('Signed induction requires odd characteristic');
  }
  const vector = signedVectorClass(point.primary, field.q, point.orientation);
  const { dimension, minus } = vector;
  const w = product.residualDimension,
    halfDimension = (dimension - w) / 4;
  if (
    !Number.isSafeInteger(w) ||
    w < 0 ||
    w === 2 ||
    !Number.isSafeInteger(halfDimension) ||
    halfDimension < 1
  ) {
    throw new RangeError(
      'The dimensions must give a GL(2m) factor and a self-twisted residual space',
    );
  }
  if (w % 2 === 0) {
    if (product.form !== 'split' && product.form !== 'nonsplit') {
      throw new RangeError('Specify the ambient even Witt form');
    }
    let witt = 1;
    if (product.form === 'nonsplit') {
      witt = -1;
    }
    if (witt * minus ** (dimension / 2) !== 1) {
      throw new RangeError(
        'A self-twisted product requires square determinant of the quadratic form',
      );
    }
  } else if (product.form !== undefined) {
    throw new RangeError('Only an even-dimensional space takes a Witt form');
  }
  if (w === 0) {
    checkedSign(product.maximalFamily, 'Reference maximal family');
  } else if (product.maximalFamily !== undefined) {
    throw new RangeError('Only maximal isotropic spaces in even dimension have two families');
  }
  let residual = product.residual;
  const needsResidual = w >= 3;
  if (needsResidual !== (residual !== undefined)) {
    throw new RangeError('Supply the ordered residual trace exactly in dimension three or higher');
  }

  let scalarExponent = 0n;
  let coveringSign: Sign = 1;
  let lift: Sign = 1;
  if (product.group === 'GSpin') {
    scalarExponent = integer(product.scalarExponent);
    if (scalarExponent % 2n !== 0n) {
      coveringSign = -1;
    }
    lift = checkedSign(point.lift, 'Input spin lift');
  } else if (product.group !== 'SO' || point.lift !== undefined) {
    throw new RangeError('Use SO without a lift or standard GSpin with its actual lift');
  }

  if (residual !== undefined && typeof residual !== 'function') {
    if (
      residual === null ||
      residual.fieldSize !== field.q ||
      residual.dimension !== w ||
      residual.coveringSign !== coveringSign ||
      typeof residual.residual !== 'function'
    ) {
      throw new RangeError(
        'A starting pair must have the residual dimension, field and covering sign',
      );
    }
    residual = residual.residual;
  }
  if (typeof point.complete !== 'function') {
    throw new RangeError('Supply the geometric frame completion marks');
  }
  const inputWeight = spinWeight(point.spinor, lift, coveringSign);
  const additiveScale = checkedSign(product.additiveCharacterSquareClass ?? 1, 'Additive scale');
  const maximumTerms = enumerationBudget(product.maximumTerms ?? 100_000, 'maximumTerms');
  return {
    ...vector,
    field,
    halfDimension,
    coveringSign,
    inputWeight,
    additiveScale,
    residual,
    scalarExponent,
    maximumTerms,
  };
}
