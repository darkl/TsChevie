import { freezeMatrix, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import {
  enumerateWeylGroup,
  inversePermutation,
  type EnumeratedWeylElement,
} from '../../../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { rootSubsystem } from '../../../../rootdata/RootSubsystem.js';

/** A closed root set, with one bit per pair of opposite roots. */
export interface E6Flat {
  readonly base: readonly number[];
  readonly mask: bigint;
}

/** Chamber stabilizer and rational normalizer for one return, modulo the local Weyl group. */
export interface E6Return {
  readonly face: E6Flat;
  readonly index: number;
  readonly rational: readonly number[];
}

const simple = [0, 1, 2, 3, 4, 5];
const bits = Array.from({ length: 72 }, (_, i) => 1n << BigInt(i % 36));

/** Test stability using generators, including their negative images. */
export function preserves(flat: E6Flat, p: readonly number[]): boolean {
  return flat.base.every((i) => (flat.mask & bits[p[i]]) !== 0n);
}

// Extended diagram faces, including the three order-two centralizers.
function faces(elements: readonly EnumeratedWeylElement[], group: RootDatum) {
  const flats = new Map<bigint, E6Flat>();
  const representatives: E6Flat[] = [];
  const systems = Array.from({ length: 64 }, (_, i) => simple.filter((j) => (i & (1 << j)) !== 0));
  // Choose the D5 line with free coordinate 1 as in the paper.
  systems.unshift([1, 2, 3, 4, 5]);
  systems.push([0, 1, 2, 4, 5, 35]);
  // Delete the central node in D4 and D5, and node 2 in E6.
  // The final index in each frame is the highest root of its Levi closure.
  systems.push([1, 2, 4, 23], [1, 2, 4, 5, 30], [0, 2, 3, 4, 5, 35]);
  for (const nodes of systems) {
    const sub = rootSubsystem(group, nodes);
    const positive = sub.rootInclusion.slice(0, sub.W.N);
    function mask(p: readonly number[]) {
      let b = 0n;
      for (const i of positive) {
        b |= bits[p[i]];
      }
      return b;
    }
    const key = mask(elements[0].permutation);
    if (flats.has(key)) {
      continue;
    }
    // Generate the orbit by simple reflections, retaining an integral base.
    const orbit: E6Flat[] = [{ mask: key, base: sub.simpleRootIndices }];
    flats.set(key, orbit[0]);
    representatives.push(orbit[0]);
    for (const face of orbit) {
      for (const p of group.generators) {
        let image = 0n;
        for (let i = 0; i < 36; i++) {
          if ((face.mask & bits[i]) !== 0n) {
            image |= bits[p[i]];
          }
        }
        if (!flats.has(image)) {
          const translated = { mask: image, base: face.base.map((i) => p[i]) };
          flats.set(image, translated);
          orbit.push(translated);
        }
      }
    }
  }
  return { representatives, flats: [...flats.values()].sort((a, b) => (a.mask > b.mask ? -1 : 1)) };
}

// Six images in base 72 identify a Weyl element exactly.
function key(p: readonly number[]) {
  let k = 0;
  for (let i = 0; i < 6; i++) {
    k = 72 * k + p[i];
  }
  return k;
}

function build() {
  const group = rootdatum('E6');
  const { elements } = enumerateWeylGroup(group);
  const positions = new Map(elements.map(({ permutation: p }, i) => [key(p), i]));
  const inverse = elements.map(({ permutation: p }) => inversePermutation(p));
  const { representatives, flats } = faces(elements, group);
  const returns: E6Return[] = [];
  function conjugate(index: number, g: number) {
    const a = elements[g].permutation,
      b = elements[index].permutation,
      c = inverse[g];
    let k = 0;
    for (let i = 0; i < 6; i++) {
      k = 72 * k + c[b[a[i]]];
    }
    return positions.get(k)!;
  }
  // The twisted coset is -W. On this complement, normalization back
  // into the local chamber multiplies by the central opposition -w_I.
  for (const face of representatives) {
    const complement: number[] = [];
    for (let i = 0; i < elements.length; i++) {
      const p = elements[i].permutation;
      if (face.base.every((r) => face.base.includes(p[r]))) {
        complement.push(i);
      }
    }
    const seen = new Set<number>();
    for (const index of complement) {
      if (seen.has(index)) {
        continue;
      }
      const rational: number[] = [];
      for (const g of complement) {
        const k = conjugate(index, g);
        seen.add(k);
        if (k === index) {
          rational.push(g);
        }
      }
      returns.push({ face, index, rational });
    }
  }
  const cache: Matrix[][] = [[], []];
  function matrix(index: number, dual: boolean = false): Matrix {
    const slot = cache[Number(dual)];
    if (slot[index] === undefined) {
      if (dual) {
        slot[index] = freezeMatrix(
          transpose(inverse[index].slice(0, 6).map((i) => group.roots[i])),
        );
      } else {
        slot[index] = Object.freeze(
          elements[index].permutation.slice(0, 6).map((i) => group.roots[i]),
        );
      }
    }
    return slot[index];
  }
  function cyclicStabilizers(h: readonly number[]) {
    const seen = new Set<number>();
    const result: { generator: number; normalizer: number[]; conjugates: number[] }[] = [];
    for (const generator of h) {
      if (generator === 0 || seen.has(generator)) {
        continue;
      }
      const p = elements[generator].permutation;
      if (!simple.every((i) => p[p[p[i]]] === i)) {
        continue;
      }
      const opposite = positions.get(key(inverse[generator]))!;
      const normalizer: number[] = [],
        conjugates: number[] = [];
      for (const g of h) {
        const j = conjugate(generator, g);
        if (j === generator || j === opposite) {
          normalizer.push(g);
        }
        if (!seen.has(j)) {
          conjugates.push(j);
          seen.add(j);
          seen.add(positions.get(key(inverse[j]))!);
        }
      }
      result.push({ generator, normalizer, conjugates });
    }
    return result;
  }
  return { group, elements, flats, returns, matrix, cyclicStabilizers };
}

let cache: ReturnType<typeof build> | undefined;
/** Share all ambient Weyl classes, flats and embedded normalizers between both graph forms. */
export function e6Weyl(): ReturnType<typeof build> {
  cache ??= build();
  return cache;
}
