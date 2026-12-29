// Positive subsystem conventions follow MIT Chevie.jl src/Weyl.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { RootDatum } from './RootDatum.js';

/** A paired subsystem in the unchanged ambient character/cocharacter bases. */
export interface RootSubsystem {
  readonly W: RootDatum;
  readonly simpleRootIndices: readonly number[];
  readonly rootInclusion: readonly number[];
}

// A subsystem carries the parent's lattices. Its diagram symmetries need
// not extend to that parent, even when the subsystem has the same rank.
let embedded: WeakSet<RootDatum> | undefined;

/** Distinguish an actual proper embedding from a standalone paired datum. */
export function isProperSubsystem(W: RootDatum): boolean {
  return embedded?.has(W) === true;
}

function rootKey(root: readonly number[]): string {
  return root.join(',');
}

/** Compute a root reflection with bigint intermediates, even in a sheared lattice basis. */
function reflectedIndex(
  W: RootDatum,
  root: number,
  reflection: number,
  locate: ReadonlyMap<string, number>,
): number {
  const x = W.roots[root];
  const alpha = W.roots[reflection];
  const coroot = W.coroots[reflection];
  let pairing = 0n;

  for (let j = 0; j < W.rank; j++) {
    pairing += BigInt(x[j]) * BigInt(coroot[j]);
  }

  const image = x.map((entry, j) => BigInt(entry) - pairing * BigInt(alpha[j]));
  const index = locate.get(image.join(','));

  if (index === undefined) {
    throw new Error('A paired root reflection left the ambient root system');
  }

  return index;
}

/** Positive simple roots of an already closed subsystem, in ambient order.
 * Normalizers already know the full roots and need no second orbit closure. */
export function positiveSubsystemBase(W: RootDatum, roots: readonly number[]): number[] {
  const positive = roots.filter((i) => i < W.N).sort((a, b) => a - b);
  const positiveKeys = new Set(positive.map((i) => rootKey(W.roots[i])));
  const simple: number[] = [];

  // Ambient order increases with height. A nonsimple positive subsystem root
  // has a simple root beta for which alpha-beta is another positive subsystem
  // root; that beta has already been found. Testing only the growing base
  // avoids comparing every pair of positive roots.
  for (const index of positive) {
    const alpha = W.roots[index];
    const decomposable = simple.some((j) => {
      const difference = alpha.map((entry, k) => BigInt(entry) - BigInt(W.roots[j][k]));
      return positiveKeys.has(difference.join(','));
    });

    if (!decomposable) {
      simple.push(index);
    }
  }

  return simple;
}

/**
 * Generate the reflection subsystem of arbitrary zero-based ambient root indices.
 * Simple-root inputs retain their order; other generating sets select the
 * canonical positive base in ambient root order. Both integral lattices retain
 * their original bases and full rank, including central directions.
 * @throws RangeError for an invalid ambient root index.
 */
export function rootSubsystem(W: RootDatum, generators: readonly number[]): RootSubsystem {
  if (generators.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= W.roots.length)) {
    throw new RangeError('Subsystem root index out of range');
  }

  const locate = new Map(W.roots.map((root, i) => [rootKey(root), i]));
  const reflections = [...new Set(generators.map((i) => i % W.N))];
  const roots = [...reflections];
  const included = new Set(roots);

  // The orbits of the generating roots under their reflections are exactly
  // the subgroup roots, including their negatives. No Weyl elements need be
  // enumerated, so the construction is governed by root-system size.
  for (const root of roots) {
    for (const reflection of reflections) {
      const image = reflectedIndex(W, root, reflection, locate);

      if (!included.has(image)) {
        included.add(image);
        roots.push(image);
      }
    }
  }

  let simple: number[];

  if (generators.every((i) => i < W.semisimpleRank)) {
    simple = [...new Set(generators)];
  } else {
    simple = positiveSubsystemBase(W, roots);
  }

  const R = new RootDatum(
    simple.map((i) => W.roots[i]),
    simple.map((i) => W.coroots[i]),
    { rank: W.rank },
  );
  const rootInclusion = R.roots.map((root) => {
    const index = locate.get(rootKey(root));

    if (index === undefined || !included.has(index)) {
      throw new Error('Canonical subsystem base changed the generated roots');
    }

    return index;
  });

  if (rootInclusion.length !== included.size) {
    throw new Error('Canonical subsystem base lost generated roots');
  }

  if (R.N !== W.N || isProperSubsystem(W)) {
    embedded ??= new WeakSet<RootDatum>();
    embedded.add(R);
  }
  return Object.freeze({
    W: R,
    simpleRootIndices: Object.freeze(simple),
    rootInclusion: Object.freeze(rootInclusion),
  });
}
