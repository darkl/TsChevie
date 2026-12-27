import type { LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { integralLeviPolynomialPower } from '../../../../levi/shared/LeviCharacters.js';
import { evenSignedImageClass } from '../../../../type-d/EvenSignedWords.js';
import {
  signedCycles,
  type SignedMatchingBlock,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { DecoratedTraceOrbit } from '../../../catalogs/TraceOrbits.js';
import { returnBlock } from '../../ordinary-return/ReturnPoint.js';
import { quadraticSigns, spinPartitionSize } from '../../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFree } from '../../signed/SignedSpinTypes.js';
import type { SpinFieldResidue } from '../../spin-packets/PacketShape.js';
import type { SpinDualCoordinate } from '../DualOrbits.js';
import type { OrbitTuple } from '../OrbitStarts.js';
import {
  classData,
  type HalfSpinNonliftingClass,
  type HalfSpinNonliftingFamily,
} from './ClassTypes.js';

const half = new Rational(1, 2);
const quarter = new Rational(1, 4);

type Spectrum = Pick<HalfSpinNonliftingFamily, 'coordinates' | 'orderFourPartition' | 'residue'>;

export interface Return extends DecoratedTraceOrbit {
  readonly index: number | null;
  readonly negative: boolean;
}

/** Translate the negative Frobenius return to the ordinary cyclic start convention.
 * The four-set and its least representative are unchanged. */
export function cyclicStarts(
  family: Pick<
    HalfSpinNonliftingFamily,
    'dimension' | 'form' | 'residue' | 'multiplicity' | 'coordinates'
  >,
) {
  const { dimension, form, residue, multiplicity } = family;
  const coordinates = family.coordinates.map((c) => ({
    ...c,
    exchanged: c.exchanged !== (c.degree % 2 !== 0),
  }));
  return { dimension, form, residue, multiplicity, coordinates };
}

function imaginarySign(residue: SpinFieldResidue): Sign {
  return -quadraticSigns(BigInt(residue)).minus as Sign;
}

/** Expand both decorated sides once, retaining a single linear return for a joined pair. */
export function negativeReturns({
  coordinates,
  orderFourPartition,
  residue,
}: Spectrum): readonly Return[] {
  const blocks: Return[] = [];
  if (orderFourPartition.length > 0) {
    blocks.push({
      degree: 1,
      sign: imaginarySign(residue),
      partition: orderFourPartition,
      index: null,
      negative: false,
    });
  }
  for (const [index, { degree, sign, exchanged, first, second }] of coordinates.entries()) {
    if (exchanged) {
      blocks.push({ degree: 2 * degree, sign: 1, partition: first, index, negative: false });
      continue;
    }
    if (first.length > 0) {
      blocks.push({ degree, sign, partition: first, index, negative: false });
    }
    if (second.length > 0) {
      blocks.push({ degree, sign, partition: second, index, negative: true });
    }
  }
  return blocks;
}

// S_d = 1+q+...+q^(d−1) modulo four. Only its half modulo two is needed.
function geometricSum(d: number, q: number): number {
  return (d + (q - 1) * Math.floor(d / 2)) % 4;
}

function parity(value: number): number {
  return Math.abs(value % 2);
}

// Sum qPy−y−h on the coordinates of one four-set. For separate sides
// the negative start adds (s q^d−1)/2. On a joined primary the coefficient
// of k is q^d+s and hence even.
function contribution(c: SpinDualCoordinate, q: number) {
  const { degree: d, sign: s } = c;
  const t = spinPartitionSize(c.first);
  const odd = d % 2;
  const Q = 1 + (q - 1) * odd;
  if (c.exchanged) {
    const offset = ((Q + s) * (1 - odd) - geometricSum(2 * d, q)) / 2;
    return { offset: t * offset, weight: 0 };
  }
  const u = spinPartitionSize(c.second);
  const offset = (s * odd - s * (geometricSum(d, q) - 1) - 1) / 2;
  return { offset: (t + u) * offset + (u * (s * Q - 1)) / 2, weight: parity(t + u) };
}

/** Affine parity of the volume in the ordered frame, before selecting the quotient. */
export function frobeniusVolume(
  { coordinates, residue: q, orderFourPartition }: Spectrum,
  fixedDimension: number,
  determinant: Sign,
): HalfSpinNonliftingFamily['orientation'] {
  let sum = (fixedDimension / 2) * ((q - 3) / 2) + Number(determinant === -1);
  sum += spinPartitionSize(orderFourPartition) * ((imaginarySign(q) * q - 3) / 4);
  const weights = coordinates.map((c) => {
    const { offset, weight } = contribution(c, q);
    sum += offset;
    return weight;
  });
  return { offset: parity(sum), weights };
}

type Orientation = HalfSpinNonliftingClass['orientation'];
type VolumeRule = HalfSpinNonliftingFamily['orientation'];

function orientationName(value: number): Orientation {
  if (value % 2 === 0) {
    return 'even';
  }
  return 'odd';
}

/** Frames allowed by the affine volume rule before imposing the orbit conditions. */
export function possibleOrientations({ offset, weights }: VolumeRule): readonly Orientation[] {
  if (weights.some((w) => w % 2 !== 0)) {
    return ['even', 'odd'];
  }
  return [orientationName(offset)];
}

/** Proper class frame selected by the cyclic starts, independently of the covering lift. */
export function orientationAt(
  { offset, weights }: VolumeRule,
  starts: readonly bigint[],
): Orientation {
  return orientationName(weights.reduce((sum, w, i) => sum + w * Number(starts[i] % 2n), offset));
}

export function resolvedFree(family: Spectrum, phases: readonly Rational[]): SignedSpinFree[] {
  return negativeReturns(family).map(({ degree, sign, partition, index, negative }) => {
    let phase = quarter;
    if (index !== null) {
      phase = phases[index];
    }
    if (negative) {
      phase = moduloOne(phase.add(half));
    }
    return { degree, sign, partition, phase };
  });
}

/** The q² Green column on the transferred space in Cayley coordinates. */
export function transferBlock(
  fixed: NonNullable<HalfSpinNonliftingFamily['fixed']>,
): ReturnType<typeof returnBlock> {
  return returnBlock({ eigenvalue: 1, ...fixed }, { minus: 1, two: 1 });
}

/** Evaluate the marked D fork after two Frobenius arrows. For a single torus
 * position take its proper end. When summing over both covering positions,
 * weight the opposite end by the central character. */
export function transferGreen<Phase>(
  block: SignedMatchingBlock<Phase>,
  image: readonly number[],
  coveringSign?: Sign,
): LaurentPolynomial {
  const { partitions, degeneracy } = evenSignedImageClass(image);
  const values = block.greenValue(signedCycles(partitions));
  if (!('direct' in values)) {
    throw new Error('The transferred space has even dimension');
  }
  let { direct, reversed } = values;
  if (degeneracy === 0) {
    [direct, reversed] = [reversed, direct];
  }
  if (coveringSign !== undefined) {
    direct = direct.add(reversed.mul(coveringSign));
  }
  return integralLeviPolynomialPower(direct, 2);
}

/** A normalized nonsquare spectrum and a nonlifting class both have
 * the return y ↦ qy+1/2 on reciprocal pairs. Keep the ordered sides. */
export function negativeLogarithm(
  fieldSize: bigint,
  planes: number,
  free: readonly SignedSpinFree[],
): Rational[] {
  const logarithm = [
    ...Array<Rational>(planes).fill(new Rational(0)),
    ...Array<Rational>(planes).fill(half),
  ];
  for (const block of free) {
    const size = spinPartitionSize(block.partition);
    let y = moduloOne(block.phase);
    for (let j = 0; j < block.degree; j++) {
      logarithm.push(...Array<Rational>(size).fill(y));
      y = moduloOne(y.mul(fieldSize).add(half));
    }
  }
  return logarithm;
}

/** Mark the unique proper end for the specified volume, then apply the covering translate. */
export function nonliftingClass(
  family: HalfSpinNonliftingFamily,
  { fieldSize, residues, phases }: OrbitTuple,
): HalfSpinNonliftingClass {
  const { fixed, marks } = family;
  const free = resolvedFree(family, phases);
  const planes = spinPartitionSize(fixed?.partition ?? []) / 2;
  const logarithm = negativeLogarithm(fieldSize, planes, free);
  const orientation = orientationAt(family.orientation, residues);
  if (orientation === 'odd') {
    logarithm[0] = logarithm[0].neg();
  }
  if (marks.lift === -1) {
    logarithm[0] = logarithm[0].add(1);
  }

  let point: HalfSpinNonliftingClass['point'] = { free, ...marks };
  if (fixed) {
    point = { ...point, fixed };
  }
  return {
    ...classData(family, fieldSize, residues),
    family,
    volume: 1,
    orientation,
    logarithm,
    point,
  };
}
