import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../../classical/characters/ClassicalSymbols.js';
import { freeReturnCycles } from '../../assembly/HalfSpinFree.js';
import { scalarPositions, type ScalarAllocation } from '../../half-spin/HalfSpinPositions.js';
import { linearTarget } from '../../paired/PairedLinear.js';
import { tensorSources } from '../../paired/PairedSpinCharacter.js';
import {
  fixedDeterminant,
  spinPartitionSize,
  spinWeight,
  supported,
} from '../../signed/SignedSpinDomain.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { exchangeSources } from '../../spin-exchange/ExchangeDeterminant.js';
import type { ExchangeSpectrum } from '../../spin-exchange/ExchangeSpectrum.js';
import { primaryAssignments } from '../../spin-packets/PacketAssignments.js';
import { negativeReturns } from '../half-spin/NegativeFrobenius.js';
import type { HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import type {
  HalfSpinTorusPosition,
  HalfSpinTorusMarks,
  HalfSpinTorusPairing,
} from './ExpressionTypes.js';
import { leviPairing } from './ScalarWeights.js';

/** Class shape for all three signed inductions, with the independent
 * primitive-form and covering marks in the catalog frame. */
export function signedColumn(column: HalfSpinNonliftingFamily, omega: Sign) {
  const free = negativeReturns(column).map((f) => ({
    ...f,
    size: spinPartitionSize(f.partition),
    green: linearTarget(f),
  }));
  const fixed = column.fixed && { ...column.fixed, eigenvalue: 1 as const };
  const dimension = spinPartitionSize(fixed?.partition ?? []);
  let determinant = 1;
  if (fixed) {
    determinant = fixedDeterminant(fixed);
  }
  const weight = spinWeight(column.marks.spinor, column.marks.lift, omega);
  return {
    free,
    fixed,
    determinant,
    weight,
    dimension,
    supported: supported([fixed, ...free], omega),
  };
}

type Column = ReturnType<typeof signedColumn>;
interface Addition {
  readonly paired?: NonNullable<HalfSpinTorusPosition['paired']>;
  readonly linear: readonly (readonly number[])[];
  readonly fixed: Bipartition;
  readonly coefficient: Polynomial;
  readonly pairing: readonly HalfSpinTorusPairing[];
}

function* additions(
  vector: Column,
  slot: ScalarAllocation,
  marks: HalfSpinTorusMarks,
  spectrum: ExchangeSpectrum | undefined,
  count: () => void,
): Generator<Addition, void, undefined> {
  const { needed, remaining } = slot;
  if (!spectrum || spectrum.rows.length === 0) {
    if (needed === 0 && remaining.every((x) => x === 0)) {
      yield {
        linear: remaining.map(() => []),
        fixed: [[], []],
        coefficient: new Polynomial([1]),
        pairing: [],
      };
    }
    return;
  }
  const { free } = vector;
  const { rows, scalar } = spectrum;
  const domain = { blocks: rows, dimension: 4 * rows.reduce((s, r) => s + r.size * r.degree, 0) };
  const targets = free.map(({ degree, sign }, i) => ({
    degree,
    sign,
    partition: [2 * remaining[i]],
  }));
  if (needed > 0) {
    targets.push({ degree: 2, sign: 1, partition: [needed / 2] });
  }
  for (const primaries of primaryAssignments(domain, targets, count, free.length)) {
    const factors = rows.map((_, i) =>
      exchangeSources(
        spectrum,
        marks,
        i,
        primaries.filter((f) => f.block === i),
      ),
    );
    const pairing = leviPairing(free, spectrum, primaries);
    for (const { cycles, coefficient } of tensorSources(
      factors,
      primaries,
      new Polynomial([scalar]),
    )) {
      const placement = freeReturnCycles(rows, free, primaries, cycles);
      yield { ...placement, paired: { primaries, cycles }, coefficient, pairing };
    }
  }
}

function join(a: readonly number[], b: readonly number[]): number[] {
  return [...a, ...b].sort((x, y) => y - x);
}

export interface SignedPosition {
  readonly value: Polynomial;
  readonly fixed: Bipartition;
  readonly pairing: readonly HalfSpinTorusPairing[];
  readonly scalars: HalfSpinTorusPosition['scalars'];
  readonly paired: HalfSpinTorusPosition['paired'];
}

/** Complete the two-space cycles by the unused GL/U determinant sources.
 * A domino twist already contains those cycles and needs no further source. */
export function* signedPositions(
  vector: Column,
  seed: number,
  cycles: readonly { degree: number; sign: Sign }[],
  marks: HalfSpinTorusMarks,
  count: () => void,
  spectrum?: ExchangeSpectrum,
): Generator<SignedPosition, void, undefined> {
  for (const slot of scalarPositions(vector, seed, cycles)) {
    for (const source of additions(vector, slot, marks, spectrum, count)) {
      count();
      let value = source.coefficient.scale(vector.weight);
      for (const [i, orbit] of vector.free.entries()) {
        value = value.mul(orbit.green([join(slot.linear[i], source.linear[i]), []]));
      }
      if (value.isZero) {
        continue;
      }
      const fixed: Bipartition = [
        join(slot.fixed[0], source.fixed[0]),
        join(slot.fixed[1], source.fixed[1]),
      ];
      yield {
        value,
        fixed,
        pairing: source.pairing,
        scalars: [...slot.scalars],
        paired: source.paired,
      };
    }
  }
}
