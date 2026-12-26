import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  ClassicalSymbol,
  bipartitions,
  type Bipartition,
} from '../../../classical/characters/ClassicalSymbols.js';
import { signedCycleCentralizer } from '../../../classical/characters/SignedCharacters.js';
import {
  integerPartitions,
  partitionCentralizer,
} from '../../../classical/characters/SymmetricCharacters.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { PairedSpectrum } from '../paired/PairedSpectrum.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinReturnMultiplicity } from '../spin/SpinPairCentralizer.js';

/** One coefficient of the symplectic return in the orthogonal basis of Proposition 20.2. */
export interface QuadraticSpinSource {
  /** Source index k, with residual orthogonal dimension (2k+1)². */
  readonly height: number;
  /** Signed permutation over q², before the cycle lengths are doubled. */
  readonly cycles: Bipartition;
  /** Signed removal coefficient divided by the order of the return centralizer. */
  readonly coefficient: Rational;
}

function initial(symbol: ClassicalSymbol, height: number): bigint {
  const [top, bottom] = symbol.rows;
  const degree = 2 * height + 1;
  if (
    top.length + bottom.length !== degree ||
    new Set([...top, ...bottom]).size !== degree ||
    top.some((x) => x >= degree) ||
    bottom.some((x) => x >= degree)
  ) {
    return 0n;
  }
  // 2^k times the coefficient in N_k. The sign is independent of row exchange.
  return (-1n) ** BigInt(bottom.reduce((s, i) => s + i + height, 0));
}

function remove(
  symbol: ClassicalSymbol,
  cycle: RelativeSignedCycle,
  visit: (next: ClassicalSymbol, sign: bigint) => void,
): void {
  for (const row of [0, 1]) {
    const source = symbol.rows[row];
    let destination = row;
    if (cycle.sign < 0) {
      destination = 1 - row;
    }
    const target = symbol.rows[destination];
    for (const [position, j] of source.entries()) {
      const i = j - cycle.length;
      if (i < 0 || target.includes(i)) {
        continue;
      }
      // A hook crosses the intervening beads. For a cohook use the
      // sum of the two insertion indices (Asai's sign, Section 22.1).
      const index = target.filter((x) => x < i).length;
      const rows = symbol.rows.map((entries) => [...entries]);
      rows[row].splice(position, 1);
      rows[destination].splice(index, 0, i);
      visit(new ClassicalSymbol([rows[0], rows[1]]), (-1n) ** BigInt(position + index));
    }
  }
}

/** Adjoint hook and cohook products paired with the unit sources (22.1). */
export function quadraticSources(
  label: ClassicalSymbol,
  maximumTerms: number,
): readonly QuadraticSpinSource[] {
  const output: QuadraticSpinSource[] = [];
  const cache = new Map<string, bigint>();
  function pairing(
    symbol: ClassicalSymbol,
    cycles: readonly RelativeSignedCycle[],
    k: number,
  ): bigint {
    if (cycles.length === 0) {
      return initial(symbol, k);
    }
    const key = symbol.toString() + ':' + cycles.map((c) => c.sign * c.length).join(',');
    const prior = cache.get(key);
    if (prior !== undefined) {
      return prior;
    }
    const tail = cycles.slice(1);
    let result = 0n;
    remove(symbol, cycles[0], (next, sign) => {
      result += sign * pairing(next, tail, k);
    });
    cache.set(key, result);
    return result;
  }
  for (let height = 0; height * (height + 1) <= label.rank; height++) {
    const size = label.rank - height * (height + 1);
    for (const cycles of bipartitions(size)) {
      const product: RelativeSignedCycle[] = [];
      for (const sign of [1, -1] as const) {
        for (const length of cycles[(1 - sign) / 2]) {
          product.push({ length, sign });
        }
      }
      const m = pairing(label, product, height);
      if (m === 0n) {
        continue;
      }
      if (output.length >= maximumTerms) {
        throw new RangeError('Quadratic sources exceed maximumTerms');
      }
      const coefficient = new Rational(m, 2n ** BigInt(height) * signedCycleCentralizer(cycles));
      output.push(Object.freeze({ height, cycles, coefficient }));
    }
  }
  return Object.freeze(output);
}

/** Actual ambient torus cycle and first normalized dual logarithm. */
export interface MarkedCycle extends RelativeSignedCycle {
  readonly logarithm: Rational;
}

/** The signed return w over q² embeds with doubled lengths and the same signs. */
export function doubledCycles(source: QuadraticSpinSource): MarkedCycle[] {
  const cycles: MarkedCycle[] = [];
  for (const sign of [1, -1] as const) {
    for (const j of source.cycles[(1 - sign) / 2]) {
      cycles.push({ length: 2 * j, sign, logarithm: new Rational(0) });
    }
  }
  return cycles;
}

interface Monomial {
  readonly height: number;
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
export function ordinaryMonomials(
  spectrum: PairedSpectrum,
  sources: readonly QuadraticSpinSource[],
): readonly Monomial[] {
  const output: Monomial[] = [];
  const cycles: MarkedCycle[] = [];
  function extend(height: number, index: number, coefficient: Rational): void {
    if (index === spectrum.freeFactors.length) {
      if (output.length >= spectrum.maximumTerms) {
        throw new RangeError('Ordinary Spin expansion exceeds maximumTerms');
      }
      output.push({ height, cycles: [...cycles], coefficient });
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
        cycles.push({ length: factor.degree * d, sign: cycleSign(factor.sign, d), logarithm });
      }
      extend(height, index + 1, coefficient.mul(new Rational(m, partitionCentralizer(partition))));
      cycles.length = start;
    }
  }
  for (const source of sources) {
    cycles.push(...doubledCycles(source));
    extend(source.height, 0, source.coefficient);
    cycles.length = 0;
  }
  return output;
}
