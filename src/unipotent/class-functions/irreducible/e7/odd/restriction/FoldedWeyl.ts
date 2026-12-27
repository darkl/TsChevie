import { characteristicPolynomial } from '../../../../../../algebra/CharacteristicPolynomial.js';
import { rowTimes } from '../../../../../../algebra/Matrix.js';
import { reflectionWord } from '../../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { f4ReturnIndex } from '../../../f4/Weyl.js';
import { action, frobenius } from '../../Domains.js';
import { frame } from '../../Factors.js';
import { ambient, permutation } from '../../Reflection.js';
import { tori } from '../../Tori.js';
import { compose, invert, key, type Action } from '../../Weyl.js';
import type { OddE7Domain } from '../Domains.js';

/** An element of Bφ in the dual frame, its F₄ column and its rational denominator. */
export interface FoldedReturn {
  readonly D: Action;
  readonly column: number;
  readonly denominator: number;
  readonly sign: 1 | -1;
}

/** The negative eigenspace of the translating component determines the inducing Levi. */
export function axes(d: OddE7Domain): readonly number[] {
  const r = d.component;
  if (r === undefined) {
    throw new RangeError('A folded position requires a translating involution');
  }
  const result = ambient.roots.slice(0, 63).flatMap((root, i) => {
    const image = rowTimes(root, r);
    if (root.every((x, j) => x === -image[j])) {
      return [i];
    }
    return [];
  });
  if (result.length !== 3) {
    throw new Error('The translating component must have three negative root lines');
  }
  return result;
}

function identify(triple: readonly number[], D: Action) {
  const image = triple.map((i) => D[i]);
  const restricted = image.map((i) => triple.map((j) => Number(i === j) - Number(i === j + 63)));
  const determinant = characteristicPolynomial(action(D, false)).divExact(
    characteristicPolynomial(restricted),
  );
  const fixed = image.filter((x, i) => x % 63 === triple[i]).length;
  const sign = ([1, -1] as const)[Number(fixed === 1)];
  return { column: f4ReturnIndex(determinant, sign, fixed - 1), sign };
}

const identity = Uint8Array.from(permutation([]));
function group(generators: readonly Action[]) {
  const found = new Map<number, Action>([[key(identity), identity]]);
  for (const a of found.values()) {
    for (const s of generators) {
      const b = compose(a, s);
      const k = key(b);
      if (!found.has(k)) {
        found.set(k, b);
      }
    }
  }
  return Array.from(found.values());
}

function orbit(p: Action, generators: readonly Action[]) {
  const elements = new Map<number, Action>([[key(p), p]]);
  for (const a of elements.values()) {
    for (const g of generators) {
      const b = compose(compose(g, a), g);
      const k = key(b);
      if (!elements.has(k)) {
        elements.set(k, b);
      }
    }
  }
  return elements;
}

function generators(d: OddE7Domain) {
  const simple = d.centralizer.simpleRootIndices;
  const parts = simple.map((i) => Uint8Array.from(permutation(reflectionWord(ambient, i))));
  const orbits = simple.flatMap((i, k) => {
    const a = rowTimes(ambient.roots[i], d.component!);
    const j = simple.findIndex((r) => ambient.roots[r].every((x, l) => x === a[l]));
    if (j < 0) {
      throw new Error('The translating action must preserve the simple roots');
    }
    if (j < k) {
      return [];
    }
    if (j === k) {
      return [{ nodes: [i], reflections: [parts[k]], folded: parts[k] }];
    }
    const first = parts[k],
      second = parts[j];
    let folded = compose(first, second);
    if (first[simple[j]] !== simple[j]) {
      folded = compose(folded, first);
    }
    return [{ nodes: [i, simple[j]], reflections: [first, second], folded }];
  });
  return { parts, orbits };
}

// The actual matrices of P live on local torus classes. Expand only
// their class indices, once, using ordinary Weyl conjugation.
function traces(
  d: OddE7Domain,
  reflections: readonly Action[],
  labels: readonly (readonly number[])[],
) {
  const index = new Map<number, number[]>();
  const factors = frame(d);
  for (const { p, rows } of tori(d)) {
    const vector = labels.map((indices) =>
      indices.reduce((v, l, i) => v * factors[i].model.traces[rows[i]][l], 1),
    );
    for (const k of orbit(invert(p), reflections).keys()) {
      index.set(k, vector);
    }
  }
  return index;
}

/** Parabolic congruence. The sum with weights t is divided by the size before reducing. */
export interface ParabolicTest {
  readonly counts: readonly number[];
  readonly size: number;
  readonly bits: readonly number[];
}
interface Constraints {
  readonly columns: readonly FoldedReturn[];
  readonly tests: readonly ParabolicTest[];
  readonly order: number;
  readonly triple: readonly number[];
}

/**
 * Compute both sides of §7's tests. A normalizing element has a
 * representative preserving the positive simple system of I, since
 * the chamber correction belongs to the fixed parabolic.
 */
export function constraints(d: OddE7Domain, labels: readonly (readonly number[])[]): Constraints {
  const triple = axes(d);
  const { parts, orbits } = generators(d);
  const generatorsB = orbits.map((x) => x.folded);
  const coset = group(generatorsB).map((w) => compose(w, frobenius(d)));
  const seen = new Set<number>();
  const classes = [];
  for (const h of coset) {
    if (seen.has(key(h))) {
      continue;
    }
    const members = Array.from(orbit(h, generatorsB).keys());
    for (const k of members) {
      seen.add(k);
    }
    const D = invert(h);
    const column = { D, ...identify(triple, D), denominator: coset.length / members.length };
    classes.push({ members, column });
  }
  classes.sort((a, b) => a.column.denominator - b.column.denominator);
  const index = new Map<number, number>();
  for (const [j, x] of classes.entries()) {
    for (const k of x.members) {
      index.set(k, j);
    }
  }
  const columns = classes.map((x) => x.column);
  const P = traces(d, parts, labels);
  const tests = new Map<string, ParabolicTest>();
  for (let mask = 0; mask < 1 << orbits.length; mask++) {
    const I = orbits.filter((_, i) => (mask & (1 << i)) !== 0);
    const roots = I.flatMap((x) => x.nodes);
    const normal = coset.filter((h) => roots.every((i) => roots.includes(h[i])));
    if (normal.length === 0) {
      continue;
    }
    const BI = group(I.map((x) => x.folded));
    const WI = group(I.flatMap((x) => x.reflections));
    for (const h of normal) {
      const counts = columns.map(() => 0);
      for (const b of BI) {
        counts[index.get(key(compose(b, h)))!]++;
      }
      const sums = labels.map(() => 0);
      for (const w of WI) {
        const v = P.get(key(compose(w, h)))!;
        for (let j = 0; j < sums.length; j++) {
          sums[j] += v[j];
        }
      }
      const bits = sums.map((s) => {
        if (s % WI.length !== 0) {
          throw new Error('A parabolic average is not integral');
        }
        return Math.abs(s / WI.length) % 2;
      });
      tests.set([counts, bits].join(':'), { counts, bits, size: BI.length });
    }
  }
  return { columns, tests: Array.from(tests.values()), order: coset.length, triple };
}
