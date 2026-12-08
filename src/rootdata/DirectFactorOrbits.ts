import { identity, matrixPower, multiply } from '../algebra/Matrix.js';
import { directFactorFrame, type DirectFactor } from './DirectFactors.js';
import type { RootDatum } from './RootDatum.js';
import { RootDatumCoset } from './RootDatumCoset.js';

/** One Frobenius orbit of certified independent integral factors, starting at the lowest block. */
export interface DirectFactorOrbit extends DirectFactor<RootDatum | RootDatumCoset> {
  /** Forward full-Frobenius orbit of original simple-root blocks. */
  readonly rootCycle: readonly (readonly number[])[];
  /** Field extension degree; the representative provider uses q raised to this power. */
  readonly extensionDegree: number;
}

/**
 * Certify that the complete ambient Frobenius permutes independent lattice blocks,
 * then restrict its d-th power to one representative of each length-d orbit.
 * Both the root permutation and every matrix block are checked: permuting Dynkin
 * components alone does not certify a central quotient or a central-lattice action.
 * @throws RangeError when independence is uncertified or F does not permute whole lattice blocks.
 */
export function directFactorOrbits(
  group: RootDatum,
  coset?: RootDatumCoset,
): readonly DirectFactorOrbit[] {
  let frame = directFactorFrame(group);
  if (
    coset !== undefined &&
    frame.factors.some((factor) =>
      factor.rootIndices.some((r) => !factor.rootIndices.includes(coset.phi[r])),
    )
  ) {
    frame = directFactorFrame(group, true);
  }
  const F = multiply(multiply(frame.basis, coset?.F ?? identity(group.rank)), frame.inverseBasis);
  const permutation = frame.factors.map((factor) => {
    const first = factor.rootIndices[0];
    let target: number;
    if (first === undefined) {
      const column = F[factor.offset].findIndex((entry) => entry !== 0);
      target = frame.factors.findIndex(
        (f) => column >= f.offset && column < f.offset + f.input.rank,
      );
    } else {
      let image = first;
      if (coset !== undefined) {
        image = coset.phi[first];
      }
      target = frame.factors.findIndex((f) => f.rootIndices.includes(image));
    }
    const next = frame.factors[target];
    if (next === undefined || factor.input.rank !== next.input.rank) {
      throw new RangeError('Frobenius must permute certified independent lattice factors');
    }
    if (
      coset !== undefined &&
      factor.rootIndices.some((r) => !next.rootIndices.includes(coset.phi[r]))
    ) {
      throw new RangeError('Frobenius must preserve whole certified factor root blocks');
    }
    for (let row = factor.offset; row < factor.offset + factor.input.rank; row++) {
      for (let column = 0; column < group.rank; column++) {
        if (
          (column < next.offset || column >= next.offset + next.input.rank) &&
          F[row][column] !== 0
        ) {
          throw new RangeError('Frobenius must permute whole certified integral lattice blocks');
        }
      }
    }
    return target;
  });
  if (new Set(permutation).size !== frame.factors.length) {
    throw new RangeError('Frobenius must induce a permutation of certified factors');
  }

  const visited = new Set<number>();
  const result: DirectFactorOrbit[] = [];
  for (let start = 0; start < frame.factors.length; start++) {
    if (visited.has(start)) {
      continue;
    }
    const cycle: number[] = [];
    let current = start;
    do {
      cycle.push(current);
      visited.add(current);
      current = permutation[current];
    } while (current !== start);

    const representative = frame.factors[start];
    const end = representative.offset + representative.input.rank;
    let input: RootDatum | RootDatumCoset = representative.input;
    if (coset !== undefined) {
      const returned = matrixPower(F, cycle.length);
      input = new RootDatumCoset(
        representative.input,
        returned.slice(representative.offset, end).map((r) => r.slice(representative.offset, end)),
      );
    }
    result.push(
      Object.freeze({
        input,
        rootIndices: representative.rootIndices,
        rootCycle: Object.freeze(cycle.map((i) => frame.factors[i].rootIndices)),
        extensionDegree: cycle.length,
      }),
    );
  }
  return Object.freeze(result);
}

/**
 * Fold a word to one representative factor: (wF)^d F^-d is the ordered
 * product w(FwF^-1)... . For character-row actions the k-th simple reflection
 * is transported by phi^-k. Preserve the order within and between passes;
 * returned reflections can fail to commute even when their original factors do.
 */
export function factorOrbitWord(
  orbit: DirectFactorOrbit,
  word: readonly number[],
  coset?: RootDatumCoset,
): readonly number[] {
  const returned: number[] = [];
  for (let k = 0; k < orbit.extensionDegree; k++) {
    for (const root of word) {
      let transported = root;
      if (coset !== undefined) {
        transported = coset.frobeniusRoot(root, k);
      }
      const local = orbit.rootIndices.indexOf(transported);
      if (local >= 0) {
        returned.push(local);
      }
    }
  }
  return Object.freeze(returned);
}
