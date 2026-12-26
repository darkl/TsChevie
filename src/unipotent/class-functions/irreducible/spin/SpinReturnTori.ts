import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { linearGreenBlock } from '../../symbolic/signed-cycles/LinearBlocks.js';
import type {
  RelativeSignedCycle,
  SignedMatchingBlock,
} from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { OrthogonalBlockChoice } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import type { EvenCharacterExpansion } from '../even-symplectic/EvenCharacterExpansion.js';
import { reverseUnitaryFrame } from '../orthogonal/OrthogonalCharacterTori.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';
import type { PairedSpectrum } from '../paired/PairedSpectrum.js';
import type { Sign, SignedSpinFree } from '../signed/SignedSpinTypes.js';
import { spinReturnMultiplicity } from './SpinPairCentralizer.js';

const half = new Rational(1, 2);
export type Phase = (power: number) => Rational;

/** A torus word over q² with its cuspidal height and residual Witt sign in type D. */
export interface SpinReturnSource {
  readonly form?: Sign;
  readonly height: number;
  readonly cycles: Bipartition;
  readonly coefficient: Rational;
}

/** Actual ambient torus cycle and first normalized dual logarithm. */
export interface MarkedCycle extends RelativeSignedCycle {
  readonly logarithm: Rational;
  /** Odd parity of the reversals needed to straighten a unitary return. */
  readonly reversed?: boolean;
}

/** The signed return w over q² embeds with doubled lengths and the same signs. */
export function doubledCycles(source: SpinReturnSource): MarkedCycle[] {
  const cycles: MarkedCycle[] = [];
  for (const sign of [1, -1] as const) {
    for (const j of source.cycles[(1 - sign) / 2]) {
      cycles.push({ length: 2 * j, sign, logarithm: new Rational(0) });
    }
  }
  return cycles;
}

interface Monomial<T extends SpinReturnSource> {
  readonly source: T;
  readonly cycles: readonly MarkedCycle[];
  readonly coefficient: Rational;
}

function cycleSign(sign: Sign, length: number): Sign {
  if (length % 2 === 0) {
    return 1;
  }
  return sign;
}

type FreeShape = Pick<SignedSpinFree, 'degree' | 'partition' | 'sign'>;

/** Expand the linear and unitary labels before choosing any logarithms on the dual side. */
export function spinTypeATori(
  factors: readonly FreeShape[],
  maximumTerms: number,
): readonly EvenCharacterExpansion[] {
  const output: EvenCharacterExpansion[] = [];
  const cycles: EvenTorusCycle[] = [];
  function extend(index: number, coefficient: Rational): void {
    if (index === factors.length) {
      if (output.length >= maximumTerms) {
        throw new RangeError('Ordinary Spin expansion exceeds maximumTerms');
      }
      output.push({ cycles: [...cycles], coefficient });
      return;
    }
    const factor = factors[index];
    const start = cycles.length;
    for (const partition of integerPartitions(primaryBlockSize(factor))) {
      const m = spinReturnMultiplicity(factor.sign, partition, factor.partition);
      if (m === 0n) {
        continue;
      }
      for (const d of partition) {
        cycles.push({
          length: factor.degree * d,
          sign: cycleSign(factor.sign, d),
          factor: index,
          relativeLength: d,
        });
      }
      extend(index + 1, coefficient.mul(new Rational(m, partitionCentralizer(partition))));
      cycles.length = start;
    }
  }
  extend(0, new Rational(1));
  return output;
}

/** Embed w in the ambient Levi by doubling lengths, then append all type A returns. */
export function ordinaryMonomials<T extends SpinReturnSource>(
  spectrum: Pick<PairedSpectrum, 'freeFactors' | 'multiplier' | 'maximumTerms'>,
  sources: readonly T[],
): readonly Monomial<T>[] {
  if (sources.length === 0) {
    return [];
  }
  const { freeFactors, multiplier, maximumTerms } = spectrum;
  const logarithms = freeFactors.map((f) => moduloOne(f.phase.sub(multiplier.div(2))));
  const pieces = spinTypeATori(freeFactors, Math.floor(maximumTerms / sources.length)).map(
    (piece) => ({
      coefficient: piece.coefficient,
      cycles: piece.cycles.map((cycle) => {
        const { length, sign, factor } = cycle;
        const reversed = reverseUnitaryFrame(freeFactors, [cycle]);
        return { length, sign, logarithm: logarithms[factor], reversed };
      }),
    }),
  );
  return sources.flatMap((source) => {
    const fixed = doubledCycles(source);
    return pieces.map((piece) => ({
      source,
      cycles: [...fixed, ...piece.cycles],
      coefficient: source.coefficient.mul(piece.coefficient),
    }));
  });
}

/** In the faithful sector determinant reversal on the negative space changes the lift. */
export function spinFixedBlock(
  block: OrthogonalBlockChoice,
  eigenvalue: Sign,
  height: number = 0,
): SignedMatchingBlock {
  const match = traceBlock(block, eigenvalue, 2 * height);
  return {
    ...match,
    absorbsReversal: true,
    greenValue(cycles: readonly RelativeSignedCycle[]) {
      const v = match.greenValue(cycles);
      if ('direct' in v) {
        return { direct: v.direct, reversed: v.reversed.mul(eigenvalue) };
      }
      return { direct: v, reversed: v.mul(eigenvalue) };
    },
  };
}

/** Variant 2i+b starts at the i-th Frobenius conjugate, inverted when b=1.
 * Crossing a unitary return inverts each subsequent entry until the next crossing. */
export function spinFrameEntry(
  degree: number,
  sign: Sign,
  variant: number,
  step: number,
): { readonly index: number; readonly direction: number } {
  const n = step + Math.floor(variant / 2);
  const direction = (1 - 2 * (variant % 2)) * sign ** Math.floor(n / degree);
  return { index: n % degree, direction };
}

/** All rational starts of a reciprocal orbit, in the marked half-determinant frame. */
export function freePrimary(block: SignedSpinFree, q: bigint): SignedMatchingBlock<Phase> {
  const { degree, sign, partition } = block;
  const orbit: Rational[] = [];
  for (let j = 0; j < degree; j++) {
    orbit.push(moduloOne(block.phase.mul(q ** BigInt(j))));
  }
  // Fix the half determinant in the original reciprocal pairs. Transport
  // by signed permutations without reducing a negative phase modulo one.
  const phases: Phase[] = [];
  for (let variant = 0; variant < 2 * degree; variant++) {
    phases.push((j) => {
      const { index, direction } = spinFrameEntry(degree, sign, variant, j);
      return orbit[index].mul(direction);
    });
  }
  return linearGreenBlock(
    {
      length: degree,
      sign,
      multiplicity: primaryBlockSize(block),
      unipotentPartition: partition,
    },
    phases,
  );
}

/** Pair y(qF−1) before reducing the phase. For a final signed edge take the
 * last primal coordinate b and read b^q, b^(q²), ... backwards in the marked frame. */
export function theta(
  cycles: readonly MarkedCycle[],
  starts: readonly Phase[],
  q: bigint,
): CyclotomicNumber {
  let angle = new Rational(0);
  for (const [index, cycle] of cycles.entries()) {
    const { length, sign } = cycle;
    const at = starts[index];
    let y = cycle.logarithm;
    for (let j = length - 1; j >= 0; j--) {
      let next: Rational;
      if (j > 0) {
        next = at(j - 1);
      } else {
        next = at(length - 1).mul(sign);
      }
      const integer = next.mul(q).sub(at(j)).toBigInt();
      angle = angle.add(y.mul(integer));
      y = moduloOne(y.mul(q).add(half));
    }
  }
  angle = moduloOne(angle);
  return CyclotomicNumber.rootOfUnity(safeNumber(angle.denominator), safeNumber(angle.numerator));
}
