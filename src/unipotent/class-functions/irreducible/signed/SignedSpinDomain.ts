import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { DecoratedTraceOrbit } from '../../catalogs/TraceOrbits.js';
import type { EvenOrthogonalLabel } from '../../symbolic/ConstrainedExpressionTypes.js';
import { orthogonalOrientations } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { orthogonalWittSign } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { chainCounts } from './OrdinaryFlags.js';
import type {
  Sign,
  SignedSpinClass,
  SignedSpinFixed,
  SignedSpinFree,
  SignedSpinPrimary,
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

/** Check the symbolic field branch before computing its quadratic signs. */
export function checkedResidue(residue: number): bigint {
  if (![1, 3, 5, 7].includes(residue)) {
    throw new RangeError('Use an odd residue modulo 8');
  }
  return BigInt(residue);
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

/** Quadratic character of −1 on a return of order q^d−s.
 * Negating the start multiplies its quadratic mark by this sign. */
export function negationCharacter(
  { degree, sign }: Pick<DecoratedTraceOrbit, 'degree' | 'sign'>,
  minus: Sign,
): Sign {
  return (sign * minus ** degree) as Sign;
}

/** Witt form of an orthogonal space from its determinant. Odd dimension
 * has no Witt choice in the connected orthogonal order and class formulas. */
export function primitiveForm(
  dimension: number,
  determinant: number,
  minus: Sign,
): 'split' | 'nonsplit' | undefined {
  if (dimension % 2 !== 0) {
    return undefined;
  }
  if (determinant === minus ** (dimension / 2)) {
    return 'split';
  }
  return 'nonsplit';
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

/** Value of the quadratic character on the cyclic linear or unitary
 * return, evaluated at a marked logarithm in turns. */
export function primaryQuadratic(
  { degree, sign }: DecoratedTraceOrbit,
  phase: Rational,
  q: bigint,
): Sign {
  const power = phase.mul(q ** BigInt(degree) - BigInt(sign)).toBigInt();
  if (power % 2n !== 0n) {
    return -1;
  }
  return 1;
}

interface ProjectionFrame {
  readonly minus: Sign;
  readonly dimension: number | undefined;
  /** Omit the prescribed sign when determining the Witt form of the projection. */
  readonly determinant: Sign | undefined;
  readonly spinor: Sign;
}

/** Normalize Cayley signs, orthogonal orientation and spinor norm in
 * primary order. A free mark is either supplied on a symbolic orbit or
 * read off from the eigenvalue on its rational return torus. */
export function markedProjection<F extends DecoratedTraceOrbit>(
  input: readonly (SignedSpinFixed | F)[],
  mark: SignedSpinClass['orientation'],
  frame: ProjectionFrame,
  resolve: (
    block: F,
    index: number,
    partition: readonly number[],
  ) => { readonly block: F; readonly quadratic: Sign },
) {
  const fixed = new Map<Sign, SignedSpinFixed>();
  const free: F[] = [];
  const blocks: (SignedSpinFixed | F)[] = [];
  let dimension = 0,
    determinant = 1,
    spinor = 1,
    freeRank = 0;
  for (const [index, b] of input.entries()) {
    const { partition, size } = spinPartition(b.partition);
    if ('eigenvalue' in b) {
      if (fixed.has(b.eigenvalue)) {
        throw new RangeError('Combine all chains at the same fixed eigenvalue');
      }
      const det = fixedDeterminant(b);
      const block = Object.freeze({
        eigenvalue: b.eigenvalue,
        partition,
        signs: Object.freeze([...b.signs]),
      });
      fixed.set(b.eigenvalue, block);
      blocks.push(block);
      determinant *= det;
      dimension += size;
      if (b.eigenvalue === -1) {
        if (size % 2 !== 0) {
          throw new RangeError('The vector projection must have determinant one');
        }
        spinor *= det;
      }
      continue;
    }
    checkedSign(b.sign, 'Return sign');
    if (!Number.isSafeInteger(b.degree) || b.degree < 1) {
      throw new RangeError('A free primary needs a positive trace degree');
    }
    const { block, quadratic } = resolve(b, index, partition);
    free.push(block);
    blocks.push(block);
    freeRank += block.degree * size;
    spinor *= checkedSign(quadratic, 'Quadratic character of the primary') ** size;
  }
  if (spinor !== frame.spinor) {
    if (frame.spinor === -1) {
      throw new RangeError('A nonsquare Clifford norm requires a nonsquare vector spinor norm');
    }
    throw new RangeError('The vector class must belong to the spinor kernel');
  }

  dimension += 2 * freeRank;
  determinant *= orthogonalWittSign(free) * frame.minus ** freeRank;
  if (frame.dimension !== undefined && frame.dimension !== dimension) {
    throw new RangeError('The class must have the specified dimension');
  }
  if (dimension % 2 === 0 && frame.determinant !== undefined && determinant !== frame.determinant) {
    throw new RangeError('The primary forms disagree with the required even Witt form');
  }
  const orientation = signedOrientation(blocks, mark);
  return {
    dimension,
    determinant,
    orientation,
    primary: Object.freeze(blocks),
    fixed,
    free: Object.freeze(free),
  };
}

function freeOrbits(
  q: bigint,
  block: SignedSpinFree,
  index: number,
  seen: Set<string>,
): SignedOrbit[] {
  const { degree, sign } = block;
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
  const signs = quadraticSigns(q);
  const seen = new Set<string>();
  const byPrimary: SignedOrbit[][] = [];
  const { dimension, primary, orientation } = markedProjection(
    input,
    mark,
    {
      ...signs,
      dimension: expectedDimension,
      determinant: expectedDeterminant,
      spinor: expectedSpinor,
    },
    (b, index, partition) => {
      const orbits = freeOrbits(q, b, index, seen);
      byPrimary[index] = orbits;
      const phase = orbits[0].phase;
      const block = Object.freeze({ degree: b.degree, sign: b.sign, phase, partition });
      return { block, quadratic: primaryQuadratic(b, phase, q) };
    },
  );
  const orbits = primary.flatMap((block, index) => {
    if ('eigenvalue' in block) {
      const phase = new Rational(1 - block.eigenvalue, 4);
      return [{ primary: index, degree: 1, phase, inverse: false }];
    }
    return byPrimary[index];
  });
  return { dimension, orbits, primary, orientation, ...signs };
}
