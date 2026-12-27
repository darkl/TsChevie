import { rootSubsystem } from '../../../../rootdata/RootSubsystem.js';
import { reducedWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { ambient as W, ambientTori, minuscule } from './Reflection.js';

const simple = [0, 1, 2, 3, 4, 5, 6];
const identity = W.roots.map((_, i) => i);
const bits = identity.map((i) => 1n << BigInt(i % 63));

/** Ambient permutation with right action on roots, stored one byte per root. */
export type Action = Uint8Array;

/** Invert a permutation on all roots. */
export function invert(p: Action): Action {
  const v = new Uint8Array(p.length);
  for (let i = 0; i < p.length; i++) {
    v[p[i]] = i;
  }
  return v;
}

/** Apply the left factor first, as for the rows of the simple root matrix. */
export function compose(a: Action, b: Action): Action {
  const v = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) {
    v[i] = b[a[i]];
  }
  return v;
}

/** Seven root images fit exactly in a safe integer. */
export function key(p: Action): number {
  let k = 0;
  for (let i = 0; i < 7; i++) {
    k = k * 126 + p[i];
  }
  return k;
}

// Factor the full group into a minuscule transversal and its stabilizer.
// Keep only 51,840 byte vectors in memory. Generate those by simple
// reflections inside E₇ to retain their action on the complementary roots.
function stabilizer() {
  const generators = W.generators.slice(0, 6).map((g) => Uint8Array.from(g));
  const elements: Action[] = [Uint8Array.from(identity)];
  const seen = new Set([key(elements[0])]);
  for (const p of elements) {
    for (const s of generators) {
      let id = 0;
      for (let j = 0; j < 7; j++) {
        id = id * 126 + s[p[j]];
      }
      if (!seen.has(id)) {
        elements.push(compose(p, s));
        seen.add(id);
      }
    }
  }
  return elements;
}
let subgroup: Action[] | undefined;
const reps = minuscule.reps.map((p) => Uint8Array.from(p));

/** Iterate all A with DA=AS in the adjoint basis. A base imposes chamber stability.
 * The optional positive roots select left coset representatives. */
export function* transporters(
  D: Action,
  S: Action,
  base: readonly number[] = [],
  positive: readonly number[] = [],
): Generator<Action, void, void> {
  subgroup ??= stabilizer();
  for (const r of reps) {
    const needed = invert(r);
    const allowed = new Uint8Array(D.length);
    for (const i of base) {
      allowed[needed[i]] = 1;
    }
    const target = compose(compose(r, S), needed);
    next: for (const p of subgroup) {
      for (let j = 0; j < base.length; j++) {
        if (allowed[p[base[j]]] === 0) {
          continue next;
        }
      }
      for (let j = 0; j < 7; j++) {
        if (p[D[j]] !== target[p[j]]) {
          continue next;
        }
      }
      for (let j = 0; j < positive.length; j++) {
        if (r[p[positive[j]]] >= 63) {
          continue next;
        }
      }
      yield compose(p, r);
    }
  }
}

/** Chamber stabilizer modulo the local Weyl group. */
export function complement(base: readonly number[]): Action[] {
  const unit = Uint8Array.from(identity);
  return [...transporters(unit, unit, base)];
}

/** One F-stable geometric centralizer and a normalized action on its frame. */
export interface Return {
  readonly base: readonly number[];
  readonly p: Action;
  readonly word: readonly number[];
  readonly denominator: number;
}

function returns(base: readonly number[]): Return[] {
  if (base.length === 0) {
    return ambientTori.map((t) => ({
      base,
      p: Uint8Array.from(t.permutation),
      word: t.word,
      denominator: t.denominator,
    }));
  }
  const group = complement(base);
  const inverses = group.map(invert);
  const seen = new Set<number>();
  const result: Return[] = [];
  for (const p of group) {
    const target = key(p);
    if (seen.has(target)) {
      continue;
    }
    let denominator = 0;
    for (let j = 0; j < group.length; j++) {
      const g = group[j],
        h = inverses[j];
      let id = 0;
      for (let i = 0; i < 7; i++) {
        id = id * 126 + h[p[g[i]]];
      }
      seen.add(id);
      if (id === target) {
        denominator++;
      }
    }
    result.push({ base, p, word: reducedWord(W, Array.from(p)), denominator });
  }
  return result;
}

/** A translated closed root set, with transport to and from its chosen base. */
export interface Flat {
  readonly mask: bigint;
  readonly lines: readonly number[];
  readonly base: readonly number[];
  readonly to: Action;
  readonly from: Action;
}

/** Connected centralizer frames. In odd characteristic include the full affine diagram. */
export function strata(odd: boolean = false): { frame: Flat; returns: Return[]; above: Flat[] }[] {
  const flats: Flat[] = [],
    frames: Flat[] = [];
  const seen = new Set<bigint>();
  const generators = W.generators.map((g) => Uint8Array.from(g));
  const systems = Array.from({ length: 128 }, (_, i) => simple.filter((j) => (i & (1 << j)) !== 0));
  // Keep the common D₄ frame and the standard E₆ Levi for signed induction.
  systems.unshift(
    [1, 2, 3, 4],
    [1, 2, 3, 4, 6],
    [0, 1, 2, 3, 4],
    [0, 1, 2, 3, 4, 6],
    [1, 2, 3, 4, 5, 6],
    [0, 1, 2, 3, 4, 5],
  );
  // Delete a node of coefficient three in the affine E₆ and E₇ diagrams.
  const highest = W.roots
    .slice(0, 63)
    .map((r, i) => (r[6] === 0 ? i : -1))
    .reduce((a, b) => Math.max(a, b));
  systems.push([0, 1, 2, 4, 5, highest], [0, 1, 3, 4, 5, 6, 62]);
  if (odd) {
    // Every semisimple point is conjugate into the closed alcove.
    // Keep the characteristic-two representatives on the common faces.
    for (let mask = 0; mask < 127; mask++) {
      systems.push([...simple.filter((i) => (mask & (1 << i)) !== 0), 62]);
    }
  }
  for (const input of systems) {
    const sub = rootSubsystem(W, input);
    const lines = sub.rootInclusion.slice(0, sub.W.N);
    const mask = lines.reduce((m, i) => m | bits[i], 0n);
    if (seen.has(mask)) {
      continue;
    }
    const base = sub.simpleRootIndices;
    const unit = Uint8Array.from(identity);
    const first = { base, lines, mask, to: unit, from: unit };
    const orbit: Flat[] = [first];
    frames.push(first);
    seen.add(mask);
    for (const f of orbit) {
      flats.push(f);
      for (const g of generators) {
        let image = 0n;
        for (const i of f.lines) {
          image |= bits[g[i]];
        }
        if (!seen.has(image)) {
          seen.add(image);
          const to = compose(f.to, g);
          orbit.push({
            base,
            mask: image,
            lines: lines.map((i) => to[i] % 63),
            to,
            from: invert(to),
          });
        }
      }
    }
  }
  flats.sort((a, b) => b.lines.length - a.lines.length);
  return frames.map((frame) => ({
    frame,
    returns: returns(frame.base),
    above: flats.filter((f) => (frame.mask & f.mask) === frame.mask),
  }));
}
