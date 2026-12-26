import { Rational } from '../../../../algebra/Rational.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../../classical/characters/SymmetricCharacters.js';
import { signedCharacter } from '../../../classical/characters/SignedCharacters.js';
import { littlewoodRichardson } from '../../../levi/shared/LittlewoodRichardson.js';
import { regularComparison } from '../elliptic/SpinCycleExpansion.js';
import { graphTransform } from '../graph/GraphSpinWeights.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

type Partition = readonly number[];
type Matrix = readonly (readonly bigint[])[];

/** Signed Littlewood–Richardson factor of (31.2) and its integral inverse. */
export interface HalfSpinBranching {
  /** Partitions of l in decreasing lexicographic order, refining dominance. */
  readonly labels: readonly Partition[];
  /** L with spin-side diagonal (31.3), including the odd cycles in that test. */
  readonly matrix: Matrix;
  /** Rows give the first differences in terms of the Z columns. */
  readonly inverse: Matrix;
}

/** A surviving positive refinement of Section 31 after triangular inversion. */
export interface HalfSpinForkWeight {
  /** Permutation type π of 2l. Only even parts survive off the image. */
  readonly cycles: Partition;
  /** Regular linear comparison e_π, included in the refined value. */
  readonly comparison: Sign;
  /** Coefficient of F_π in the first difference. */
  readonly coefficient: Rational;
}

function double(parts: Partition): number[] {
  return parts.map((n) => 2 * n);
}

// The c-axis starts at d=0 and has only positive cycles here.
// The same regular tensor comparison occurs in the SL refinement.
// Use the matrix element before signed Weyl centralizer division.
function diagonal(mu: Partition, minus: Sign, limit: number, omega: Sign): bigint {
  const symbol = ClassicalSymbol.fromBipartition([mu, mu], 0);
  const transform = graphTransform(symbol, 1, minus, limit);
  const doubled = double(mu);
  let sum = new Rational(0);
  for (const pi of integerPartitions(symbol.rank)) {
    const chi = symmetricCharacter(doubled, pi);
    if (chi === 0n) {
      continue;
    }
    if (omega === -1) {
      // In Corollary 32.4 the two regular comparisons e_π and
      // b_c(π⁺) agree. The remaining character is the single
      // ordered bipartition restricted to the positive permutations.
      const entry = signedCharacter([mu, mu], [pi, []]);
      sum = sum.add(new Rational(entry * chi, partitionCentralizer(pi)));
      continue;
    }
    const word = transform.weight([pi, []]);
    if (word !== undefined) {
      const entry = word.transition.toBigInt() * BigInt(word.regularSign);
      sum = sum.add(new Rational(entry * chi, partitionCentralizer(pi)));
    }
  }
  const sign = sum.toBigInt();
  if (sign !== 1n && sign !== -1n) {
    throw new Error('The spin comparison must give a signed unit on each diagonal');
  }
  return sign;
}

// All rows of a fixed level, field sign and return use the same frozen inverse.
const branchingByLevel = new Map<string, HalfSpinBranching>();

/** Construct L and solve in dominance order using integral row operations. */
export function forkBranching(
  level: number,
  minus: Sign,
  limit: number,
  omega: Sign,
): HalfSpinBranching {
  const partitions = integerPartitions(level);
  if (partitions.length ** 2 > limit) {
    throw new RangeError('Half-spin branching matrix exceeds maximumTerms');
  }
  const key = `${level}:${minus}:${omega}`;
  const cached = branchingByLevel.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const labels = Object.freeze([...partitions].reverse());
  const signs = labels.map((mu) => diagonal(mu, minus, limit, omega));
  const matrix: (readonly bigint[])[] = [],
    inverse: (readonly bigint[])[] = [];
  for (const [i, mu] of labels.entries()) {
    const first = mu.filter((_, j) => j % 2 === 0);
    const second = mu.filter((_, j) => j % 2 !== 0);
    const row = labels.map((nu, j) => signs[j] * littlewoodRichardson(nu, first, second));
    if (row[i] !== signs[i] || row.slice(i + 1).some((v) => v !== 0n)) {
      throw new Error('Incompatible dominance order on the two-runner branching factors');
    }
    const result = Array<bigint>(labels.length).fill(0n);
    result[i] = signs[i];
    for (let j = 0; j < i; j++) {
      if (row[j] === 0n) {
        continue;
      }
      const weight = signs[i] * row[j];
      for (let k = 0; k <= j; k++) {
        result[k] -= weight * inverse[j][k];
      }
    }
    matrix.push(Object.freeze(row));
    inverse.push(Object.freeze(result));
  }
  const data = Object.freeze({
    labels,
    matrix: Object.freeze(matrix),
    inverse: Object.freeze(inverse),
  });
  branchingByLevel.set(key, data);
  return data;
}

/** Apply the selected row of L⁻¹ to the symmetric characters on doubled cycle types. */
export function forkWeights(
  partition: Partition,
  data: HalfSpinBranching,
  minus: Sign,
): readonly HalfSpinForkWeight[] {
  const { labels, inverse } = data;
  const i = labels.findIndex((p) => p.join(',') === partition.join(','));
  const doubled = labels.map(double);
  const result: HalfSpinForkWeight[] = [];
  for (const pi of doubled) {
    let multiplicity = 0n;
    for (const [j, c] of inverse[i].entries()) {
      if (c !== 0n) {
        multiplicity += c * symmetricCharacter(doubled[j], pi);
      }
    }
    if (multiplicity !== 0n) {
      const cycles = Object.freeze(pi);
      const comparison = regularComparison(
        minus,
        [cycles, []],
        cycles.reduce((s, n) => s + n, 0),
      );
      const coefficient = new Rational(multiplicity, partitionCentralizer(cycles));
      result.push(Object.freeze({ cycles, comparison, coefficient }));
    }
  }
  return Object.freeze(result);
}
