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
import type { PairedSpectrum } from '../paired/PairedSpectrum.js';
import type { Sign, SignedSpinFree } from '../signed/SignedSpinTypes.js';
import { spinReturnMultiplicity } from './SpinPairCentralizer.js';

const half = new Rational(1, 2);
export type Phase = (power: number) => Rational;

interface Source {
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
export function doubledCycles(source: Source): MarkedCycle[] {
  const cycles: MarkedCycle[] = [];
  for (const sign of [1, -1] as const) {
    for (const j of source.cycles[(1 - sign) / 2]) {
      cycles.push({ length: 2 * j, sign, logarithm: new Rational(0) });
    }
  }
  return cycles;
}

interface Monomial<T extends Source> {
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

/** Embed w in the ambient Levi by doubling lengths, then append all type A returns. */
export function ordinaryMonomials<T extends Source>(
  spectrum: Pick<PairedSpectrum, 'freeFactors' | 'multiplier' | 'maximumTerms'>,
  sources: readonly T[],
): readonly Monomial<T>[] {
  const output: Monomial<T>[] = [];
  const cycles: MarkedCycle[] = [];
  function extend(source: T, index: number, coefficient: Rational): void {
    if (index === spectrum.freeFactors.length) {
      if (output.length >= spectrum.maximumTerms) {
        throw new RangeError('Ordinary Spin expansion exceeds maximumTerms');
      }
      output.push({ source, cycles: [...cycles], coefficient });
      return;
    }
    const factor = spectrum.freeFactors[index];
    const logarithm = moduloOne(factor.phase.sub(spectrum.multiplier.div(2)));
    const start = cycles.length;
    for (const partition of integerPartitions(primaryBlockSize(factor))) {
      const m = spinReturnMultiplicity(factor.sign, partition, factor.partition);
      if (m === 0n) {
        continue;
      }
      for (const d of partition) {
        const reversed =
          factor.sign === -1 && factor.degree % 2 !== 0 && Math.floor(d / 2) % 2 !== 0;
        cycles.push({
          length: factor.degree * d,
          sign: cycleSign(factor.sign, d),
          logarithm,
          reversed,
        });
      }
      extend(source, index + 1, coefficient.mul(new Rational(m, partitionCentralizer(partition))));
      cycles.length = start;
    }
  }
  for (const source of sources) {
    cycles.push(...doubledCycles(source));
    extend(source, 0, source.coefficient);
    cycles.length = 0;
  }
  return output;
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
  for (let start = 0; start < degree; start++) {
    for (const direction of [1, -1]) {
      phases.push((j) => {
        const n = j + start;
        const orientation = direction * sign ** Math.floor(n / degree);
        return orbit[n % degree].mul(orientation);
      });
    }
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
