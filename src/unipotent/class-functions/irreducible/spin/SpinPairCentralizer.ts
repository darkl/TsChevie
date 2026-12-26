import { Rational } from '../../../../algebra/Rational.js';
import { rationalMultiply } from '../../../../algebra/Matrix.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  integerPartitions,
  partitionCentralizer,
  symmetricCharacter,
} from '../../../classical/characters/SymmetricCharacters.js';
import {
  orthogonalImageWord,
  orthogonalInductionSign,
} from '../orthogonal/OrthogonalCharacterTori.js';
import type { SpinFrame } from './SpinFrame.js';
import type { SpinTorusData, SpinCentralizerData } from './SpinUniformity.js';

type Partition = readonly number[];
const half = new Rational(1, 2);

interface ReturnFactor {
  // One signed, one-based slot list per pair in a Frobenius orbit.
  readonly slots: readonly (readonly number[])[];
  readonly sign: 1 | -1;
  readonly partition: Partition;
}

function matchingSlots(values: readonly Rational[], phase: Rational): number[] {
  const slots: number[] = [];
  const inverse = moduloOne(phase.neg());
  for (const [i, value] of values.entries()) {
    if (value.equals(phase)) {
      slots.push(i + 1);
    } else if (value.equals(inverse)) {
      slots.push(-i - 1);
    }
  }
  return slots;
}

/** Type A orbits under y ↦ κ(μ)y^q, starting after any fixed orthogonal factors. */
export function returnFactors(
  frame: SpinFrame,
  labels?: readonly Partition[],
  offset: number = 0,
): ReturnFactor[] {
  const values = frame.normalized;
  const factors: ReturnFactor[] = [];
  const used = new Set<number>();
  for (const [i, start] of values.entries()) {
    if (i < offset || used.has(i)) {
      continue;
    }
    if (start.equals(0) || start.equals(half)) {
      throw new RangeError(
        'Exceptional dual eigenspaces require marked connected centralizer data',
      );
    }
    const slots: number[][] = [];
    let phase = start;
    do {
      const list = matchingSlots(values, phase);
      if (list.length === 0 || (slots.length > 0 && slots[0].length !== list.length)) {
        throw new RangeError(
          'The rational dual pairs must have constant multiplicity around each orbit',
        );
      }
      for (const slot of list) {
        const index = Math.abs(slot) - 1;
        if (used.has(index)) {
          throw new RangeError('Dual pair orbits must close at their first pair');
        }
        used.add(index);
      }
      slots.push(list);
      phase = moduloOne(phase.mul(frame.field.q).add(new Rational(1 - frame.coveringSign, 4)));
    } while (!phase.equals(start) && !phase.equals(moduloOne(start.neg())));

    const multiplicity = slots[0].length;
    let sign: 1 | -1 = 1;
    if (!phase.equals(start)) {
      sign = -1;
    }
    const partition = labels?.[factors.length] ?? [multiplicity];
    if (
      partition.some(
        (part, j) => !Number.isSafeInteger(part) || part < 1 || (j > 0 && part > partition[j - 1]),
      ) ||
      partition.reduce((x, y) => x + y, 0) !== multiplicity
    ) {
      throw new RangeError('Each descending partition must have the multiplicity of its dual pair');
    }
    factors.push({ slots, partition, sign });
  }
  if (labels !== undefined && labels.length !== factors.length) {
    throw new RangeError('Supply one partition per Frobenius orbit of dual pairs');
  }
  const negative = factors.reduce((a, f) => a + Number(f.sign === -1) * f.slots[0].length, 0);
  if (frame.even && negative % 2 !== Number(frame.form === 'nonsplit')) {
    throw new RangeError('The dual return signs disagree with the ambient Witt form');
  }
  return factors;
}

/** Test c·bw − b ∈ X in the quotient lattice on a component word or Frobenius representative. */
export function preservesLift(frame: SpinFrame, image: readonly number[], scale: bigint): boolean {
  const { normalized, lattice } = frame;
  const difference = normalized.map((x) => x.neg());
  for (const [i, slot] of image.entries()) {
    const j = Math.abs(slot) - 1;
    difference[j] = difference[j].add(normalized[i].mul(scale * BigInt(Math.sign(slot))));
  }
  return rationalMultiply([difference], lattice)[0].every((x) => x.denominator === 1n);
}

// The extra component, when present, takes y to -y. The signed
// matching is unique modulo W_0. Test its difference in the actual X,
// using the same basis change as in the character pairing.
export function negatingComponent(
  frame: SpinFrame,
  factors: readonly ReturnFactor[],
  exchange: readonly number[] = [],
): number[] | undefined {
  const { group, rank, even, normalized } = frame;
  if (group.rank !== rank || (even && rank % 2 !== 0)) {
    return undefined;
  }
  const image = [...exchange];
  const targets: number[] = [];
  const owner = Array<number>(rank);
  for (const [j, f] of factors.entries()) {
    for (const slot of f.slots.flat()) {
      owner[Math.abs(slot) - 1] = j;
    }
  }
  for (const f of factors) {
    for (const slots of f.slots) {
      const first = Math.abs(slots[0]) - 1;
      const opposite = matchingSlots(normalized, moduloOne(normalized[first].add(half)));
      if (opposite.length !== slots.length) {
        return undefined;
      }
      // The first slot of a later pair in this orbit can itself be negative.
      for (const [k, slot] of slots.entries()) {
        image[Math.abs(slot) - 1] = Math.sign(slot) * Math.sign(slots[0]) * opposite[k];
      }
    }
    const source = Math.abs(f.slots[0][0]) - 1;
    const target = Math.abs(image[source]) - 1;
    targets.push(owner[target]);
  }
  if (even && image.filter((x) => x < 0).length % 2 !== 0) {
    return undefined;
  }
  if (!preservesLift(frame, image, 1n)) {
    return undefined;
  }
  return targets;
}

/** Type A torus multiplicity, including the ordinary unitary return sign. */
export function spinReturnMultiplicity(
  sign: 1 | -1,
  cycle: Partition,
  partition: Partition,
): bigint {
  const trace = symmetricCharacter(partition, cycle);
  if (sign === 1) {
    return trace;
  }
  const parity = partition.reduce(
    (s, k) => s + (k * (k - 1)) / 2,
    Math.floor(partition.reduce((sum, k) => sum + k, 0) / 2),
  );
  return (-1n) ** BigInt(parity) * trace;
}

/** Embed a permutation on the return arrow, retaining the oriented slots on earlier arrows. */
export function returnImage(image: number[], factor: ReturnFactor, cycle: Partition): void {
  let base = 0;
  for (const length of cycle) {
    for (let k = base; k < base + length; k++) {
      for (const [j, list] of factor.slots.entries()) {
        const slot = list[k];
        let destination: number;
        if (j + 1 < factor.slots.length) {
          destination = factor.slots[j + 1][k];
        } else {
          const next = base + ((k - base + 1) % length);
          destination = factor.sign * factor.slots[0][next];
        }
        image[Math.abs(slot) - 1] = Math.sign(slot) * destination;
      }
    }
    base += length;
  }
}

/** Check rationality and the negating component in X before enumerating any torus classes. */
export function halfSpinPairTest(frame: SpinFrame, labels: readonly Partition[]): boolean {
  const factors = returnFactors(frame, labels);
  const image = Array<number>(frame.rank);
  for (const f of factors) {
    returnImage(image, f, Array<number>(f.slots[0].length).fill(1));
  }
  if (!preservesLift(frame, image, frame.field.q)) {
    throw new RangeError('The marked dual lift must be rational on the half-spin quotient');
  }
  return negatingComponent(frame, factors) !== undefined;
}

/** Expand actual GL and unitary rational return permutations in an existing signed frame. */
export function visitReturnTori(
  factors: readonly ReturnFactor[],
  image: number[],
  emit: (order: bigint, trace: bigint, other: bigint) => void,
  negation?: readonly number[],
): void {
  function visit(index: number, z: bigint, trace: bigint, other: bigint): void {
    if (index === factors.length) {
      emit(z, trace, other);
      return;
    }
    const f = factors[index];
    for (const cycle of integerPartitions(f.slots[0].length)) {
      returnImage(image, f, cycle);
      const m = spinReturnMultiplicity(f.sign, cycle, f.partition);
      let second = m;
      if (negation !== undefined) {
        second = spinReturnMultiplicity(f.sign, cycle, factors[negation[index]].partition);
      }
      visit(index + 1, z * partitionCentralizer(cycle), trace * m, other * second);
    }
  }
  visit(0, 1n, 1n, 1n);
}

/** Equations (5)–(7) for all type A returns without exceptional eigenspaces. */
export function spinPairCentralizer(
  frame: SpinFrame,
  labels?: readonly Partition[],
): SpinCentralizerData {
  const factors = returnFactors(frame, labels);
  const negation = negatingComponent(frame, factors);
  const moved =
    negation?.some((k, j) => factors[k].partition.join(',') !== factors[j].partition.join(',')) ===
    true;
  const image = Array<number>(frame.rank);
  const tori: SpinTorusData[] = [];
  visitReturnTori(
    factors,
    image,
    (z, trace, other) => {
      const multiplicities = [trace];
      if (moved) {
        multiplicities.push(other);
      }
      tori.push({
        word: orthogonalImageWord(frame, frame.rootOrder, image),
        normalizerOrder: z,
        multiplicities,
      });
    },
    negation,
  );
  return {
    rankSign: orthogonalInductionSign(frame, factors),
    componentOrder: 1 + Number(negation !== undefined),
    tori,
  };
}
