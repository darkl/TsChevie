import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinLift, SpinLiftShape } from '../spin/SpinEvaluation.js';
import type { PairedSourceDomain } from './PairedDomain.js';
import {
  type SpinAssignment,
  scalarRatio,
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from './PairedIntersection.js';
import { pairedSources } from './PairedSpinCharacter.js';
import type { PairedSpinCut, PairedSpinPrimary } from './PairedSpinTypes.js';

const singleton = Object.freeze([1]);

/** All sources in one separating Levi, in the same frame as the target primaries. */
export interface PairedWord<Primary = PairedSpinPrimary> {
  readonly primaries: readonly Primary[];
  readonly sourceCycles: readonly (readonly number[])[];
  readonly returns: readonly Bipartition[];
  readonly coefficient: Polynomial;
  /** Separate symbolic determinant monomials through the common Green calculation. */
  readonly phaseIndex?: number;
}

/** Interleave determinant cycles with the singleton scalars in primary-first
 * order, then transport the assembled word to each target centralizer. */
export function wordCycles(
  domain: SpinAssignment,
  vector: SpinLiftShape,
  primaries: readonly Pick<PairedSpinPrimary, 'degree' | 'primary' | 'block'>[],
  freeCount: number,
  cycles: readonly (readonly number[])[],
): Pick<PairedWord, 'sourceCycles' | 'returns'> {
  let next = 0;
  const sourceCycles = Object.freeze(
    primaries.map(({ block }) => {
      if (block < freeCount) {
        return cycles[next++];
      }
      return singleton;
    }),
  );
  const returns = transportedCycles(domain, vector.primary, primaries, sourceCycles);
  return { sourceCycles, returns };
}

/** Enumerate the combined intersection of exchanged returns and one or two signed words. */
export function* pairedWords(
  domain: PairedSourceDomain,
  vector: SpinLift,
  positive: number,
  negative: number,
  x: Bipartition,
  count: () => void,
  cut: ((tuple: PairedSpinCut) => Sign) | undefined,
  c: Bipartition = [[], []],
): Generator<PairedWord, void, undefined> {
  const { field, dimension, blocks } = domain;
  const quadratic = orbits(c);
  const scalar = twoBlockAssignment(
    field,
    dimension,
    [...quadratic, ...orbits(x)],
    positive,
    negative,
  );
  const assignment = { ...scalar, blocks: [...blocks, ...scalar.blocks] };
  const end = blocks.length + quadratic.length;
  const orders = assignment.blocks.map((b) => b.field.q - BigInt(b.sign));
  function determinant(tuple: PairedSpinCut): Sign {
    if (cut === undefined) {
      throw new RangeError('Supply the determinant cut for each additional exchanged return');
    }
    return cut(tuple);
  }
  for (const primaries of semisimpleAssignments(assignment, vector.primary, count)) {
    const exchanged = primaries.filter((f) => f.block < blocks.length);
    const fixed = primaries.filter((f) => f.block >= blocks.length && f.block < end);
    const theta = scalarRatio(orders, fixed, 1);
    for (const source of pairedSources(domain, determinant, exchanged)) {
      if (blocks.length > 0) {
        count();
      }
      const placement = wordCycles(assignment, vector, primaries, blocks.length, source.cycles);
      yield { primaries, ...placement, coefficient: source.coefficient.scale(theta) };
    }
  }
}
