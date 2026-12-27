import { Rational } from '../../../../../algebra/Rational.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { action } from '../Domains.js';
import { ambient, permutation } from '../Reflection.js';
import type { Contribution } from '../Tori.js';
import { compose, invert, key, complement, type Action } from '../Weyl.js';
import type { OddE7Character } from './Catalog.js';
import type { OddE7Column } from './Columns.js';
import { gaussCube } from './Comparison.js';
import type { OddE7Domain } from './Domains.js';
import { foldedData } from './Folded.js';
import { relativeCoset } from './Quadratic.js';
import { tripleSystems } from './TripleMarks.js';
import type { OddE7Options } from './Values.js';

const standard = [1, 4, 6];
const reflections = new Map<number, Action>();
function positive(p: Action) {
  let a = p;
  for (const i of standard) {
    if (a[i] >= 63) {
      const root = a[i] - 63;
      let s = reflections.get(root);
      if (s === undefined) {
        s = Uint8Array.from(permutation(reflectionWord(ambient, root)));
        reflections.set(root, s);
      }
      a = compose(a, s);
    }
  }
  return a;
}

function stamp(indices: readonly number[]) {
  return [...indices].sort((a, b) => a - b).join();
}

// Normalize signs of the three factors, which amounts to quotienting
// by W_L. This leaves the full F₄ action on the four-dimensional centre.
function frames() {
  const unit = Uint8Array.from(permutation([]));
  const representatives = new Map<string, Action>([[stamp(standard), unit]]);
  const simple = ambient.generators.map((s) => Uint8Array.from(s));
  for (const a of representatives.values()) {
    for (const s of simple) {
      const k = stamp(standard.map((i) => s[a[i]] % 63));
      if (!representatives.has(k)) {
        representatives.set(k, positive(compose(a, s)));
      }
    }
  }
  return { representatives, normalizer: complement(standard) };
}
let frameData: ReturnType<typeof frames> | undefined;
function transporter(indices: readonly number[]) {
  frameData ??= frames();
  const a = frameData.representatives.get(stamp(indices));
  if (a === undefined) {
    throw new Error('The three selected axes do not have the E₇ half-sum');
  }
  return a;
}

interface Position {
  readonly A: Action;
  readonly word: readonly number[];
}

const positions = new WeakMap<readonly number[], Map<number, Position[]>>();
function target(d: OddE7Domain, K: readonly number[]) {
  const existing = positions.get(K);
  if (existing !== undefined) {
    return existing;
  }
  const a = transporter(K.map((i) => d.centralizer.simpleRootIndices[i]));
  const group = relativeCoset(d, K);
  const seen = new Set<number>();
  const result = new Map<number, Position[]>();
  for (const n of frameData!.normalizer) {
    const A = compose(n, a);
    if (seen.has(key(A))) {
      continue;
    }
    const inverse = invert(A);
    for (const { p, returning, word } of group) {
      seen.add(key(compose(A, p)));
      const D = key(compose(compose(A, returning), inverse));
      let entries = result.get(D);
      if (entries === undefined) {
        entries = [];
        result.set(D, entries);
      }
      entries.push({ A, word });
    }
  }
  positions.set(K, result);
  return result;
}

/** Folded difference, retaining the pairing of each fixed rational double coset. */
export function* mixedProjection(
  r: OddE7Character,
  c: OddE7Column,
  options: OddE7Options,
): Generator<Contribution, void, void> {
  const data = foldedData(r.domain);
  const v = data.coefficients(r.indices);
  const a = transporter(data.triple),
    inverse = invert(a);
  const cube = gaussCube(c.domain.field, options.gaussSign ?? 1, options.lift ?? 0);
  for (const [k, { nodes, green }] of tripleSystems(c).entries()) {
    const positions = target(c.domain, nodes);
    let compare = 1;
    if (k !== 0) {
      if (options.tripleComparison === undefined) {
        throw new RangeError('Supply the relative sign for the two triple origins');
      }
      compare = options.tripleComparison;
    }
    for (const [j, h] of data.columns.entries()) {
      if (v[j] === 0) {
        continue;
      }
      const returned = key(positive(compose(compose(a, h.D), inverse)));
      const weight = new Rational(v[j] * h.sign * compare, h.denominator);
      for (const { A, word } of positions.get(returned) ?? []) {
        const coefficient = cube.mul(green(word)).scale(weight);
        if (!coefficient.isZero) {
          yield { coefficient, D: action(h.D, false), A: action(compose(inverse, A), false) };
        }
      }
    }
  }
}
