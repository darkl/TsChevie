import { expect, it } from 'vitest';
import { rationalTwistings, rootdatum, spets, type RootDatum } from '../src/rootdata/index.js';
import { weylCosetFusion, weylCosetTable } from '../src/hecke/weyl/index.js';
import type { Permutation } from '../src/coxeter/Coxeter.js';

// In the natural SO16 coordinates take the two positive roots of each
// coordinate plane. Ordering them by plane makes the signed pair action explicit.
function planeRoots(W: RootDatum): number[] {
  const indices: number[] = [];
  for (let i = 0; i < 4; i++) {
    const pair = W.roots.slice(0, W.N).flatMap((row, r) => {
      if (row[2 * i] !== 0 && row[2 * i + 1] !== 0) {
        return [r];
      }
      return [];
    });
    expect(pair).toHaveLength(2);
    indices.push(...pair);
  }
  return indices;
}

// Independent C2 wr S4 model on the eight positive A1 roots. Exchanging
// the two roots of one plane costs one coordinate sign change. Only even
// sign changes belong to W(D8), giving C = W(D4).
function signedPlanes(odd: boolean): Permutation[] {
  const result: Permutation[] = [];
  function extend(images: number[], remaining: number[], parity: boolean): void {
    if (remaining.length === 0) {
      if (parity === odd) {
        result.push(images);
      }
      return;
    }
    for (const i of remaining) {
      const next = remaining.filter((j) => j !== i);
      extend([...images, 2 * i, 2 * i + 1], next, parity);
      extend([...images, 2 * i + 1, 2 * i], next, !parity);
    }
  }
  extend([], [0, 1, 2, 3], false);
  return result;
}

function classOrbits(odd: boolean): Map<string, ReadonlySet<string>> {
  const group = signedPlanes(false),
    classes = new Map<string, ReadonlySet<string>>();
  for (const p of signedPlanes(odd)) {
    if (classes.has(p.join(','))) {
      continue;
    }
    const orbit = new Set(group.map((g) => g.map((_, i) => g[p[g.indexOf(i)]]).join(',')));
    for (const key of orbit) {
      classes.set(key, orbit);
    }
  }
  expect(classes.size).toBe(192);
  return classes;
}

it.each([
  [false, 13],
  [true, 9],
] as const)(
  'distinguishes paired-plane D8 twistings in the odd=%s coset',
  async (odd, count) => {
    const parent = odd ? rootdatum('so-', 16) : spets(rootdatum('so', 16)),
      roots = planeRoots(parent.W),
      T = await rationalTwistings(parent, roots),
      orbits = classOrbits(odd),
      target = await weylCosetTable(parent),
      seen = new Set<ReadonlySet<string>>(),
      types = new Set<string>();
    expect(T.quotientOrder).toBe(192n);
    expect(T.isParabolic).toBe(false);
    expect(T.size).toBe(BigInt(count));
    for (const entry of T.entries()) {
      const H = entry.subcoset,
        perm = roots
          .map((r) => H.rootInclusion[H.phi[H.rootInclusion.indexOf(r)]])
          .map((r) => roots.indexOf(r)),
        orbit = orbits.get(perm.join(','));
      if (orbit === undefined) {
        throw new Error('A based twist left its signed plane coset');
      }
      seen.add(orbit);
      expect(BigInt(orbit.size)).toBe(entry.classSize);
      const table = await weylCosetTable(H),
        fusion = await weylCosetFusion(table, target);
      types.add(
        table.characters
          .extension(0)
          .preferredLabels.map((l) => l.components.length)
          .sort()
          .join(','),
      );
      // The trivial Weyl word represents the chosen twist, even when another
      // form has the same diagram cycle lengths.
      expect(fusion.image(table.classOf([]))).toBe(target.classOf(entry.word));
      expect(fusion.twistWord).toEqual(entry.word);
    }
    expect(seen).toEqual(new Set(orbits.values()));
    expect(seen.size).toBe(count);
    expect(types.size).toBeLessThan(count);
  },
  15000,
);
