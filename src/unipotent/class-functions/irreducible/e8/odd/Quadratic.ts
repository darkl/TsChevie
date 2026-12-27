import { CyclotomicHalfPolynomial as Value } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { reflectionWord } from '../../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { matchingReturns } from '../../e7/odd/Induction.js';
import { quartet, signedProduct } from '../../e7/odd/QuadraticGreen.js';
import type { Contribution } from '../../e7/Tori.js';
import { compose, invert, type Action } from '../../e7/Weyl.js';
import { frame, frobenius } from '../Frames.js';
import { ambient, permutation } from '../Reflection.js';
import { ambientColumn, normalizer } from '../Relative.js';
import { d4Sources } from '../Regular.js';
import { action, closure, identity, key, normalized, transporters } from '../Weyl.js';
import { seven, type OddE8Character, type OddE8Class, type OddE8Domain } from './Catalog.js';

const base = [1, 2, 3, 4];
interface Position {
  readonly A: Action;
  readonly D: Action;
  readonly word: readonly number[];
}
// The four orthogonal roots have half-sum a root. Adjoining that
// root gives the unique saturated D₄, on which we normalize returns.
function positions(d: OddE8Domain) {
  const nodes = quartet(d)!;
  const roots = nodes.map((i) => d.centralizer.simpleRootIndices[i]);
  const half = ambient.roots.findIndex((r) =>
    r.every((v, i) => 2 * v === roots.reduce((s, j) => s + ambient.roots[j][i], 0)),
  );
  if (half < 0) {
    throw new Error('Missing half-sum on the quadratic support');
  }
  const target = closure([...roots, half]).base;
  const A = transporters(identity, identity, base, target).next().value;
  if (A === undefined) {
    throw new Error('Missing D₄ transporter');
  }
  const make = (word: readonly number[]) =>
    permutation(word.flatMap((i) => reflectionWord(ambient, d.centralizer.simpleRootIndices[i])));
  const local = matchingReturns(d, nodes, frobenius(d), make, key);
  const seen = new Set<string>(),
    result = new Map<string, Position[]>();
  const adjoint = (a: Action) => key(normalized(base, compose(a, invert(A))));
  // A return on the oriented complement fixes a unique relative word
  // in each coset. Keep b' on the torus even after identifying its row.
  for (const n of normalizer()) {
    if (seen.has(key(n))) {
      continue;
    }
    const B = compose(n, A),
      inverse = invert(B);
    for (const { p, returning, word } of local) {
      seen.add(adjoint(compose(B, p)));
      const D = compose(compose(B, returning), inverse);
      const id = key(normalized(base, D));
      const all = result.get(id) ?? [];
      all.push({ D, A: B, word });
      result.set(id, all);
    }
  }
  return result;
}
const cache = new WeakMap<OddE8Domain, ReturnType<typeof positions>>();
/** Signed induction from A₁⁴ with the actual returned D₄ phase. */
export function* quadratic(
  r: OddE8Character,
  c: OddE8Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (c.quadratic === undefined) {
    return;
  }
  const d = c.domain;
  let fixed = cache.get(d);
  if (fixed === undefined) {
    fixed = positions(d);
    cache.set(d, fixed);
  }
  const b = new Value([c.quadratic], 2);
  let green;
  if (d.record !== 2) {
    green = signedProduct(d, c.columns, quartet(d)!, frame(d));
    if (green === undefined) {
      throw new RangeError('Quadratic mark outside the signed Springer block');
    }
  }
  for (const { D, weight } of d4Sources(r, sign)) {
    for (const hit of fixed.get(key(D)) ?? []) {
      let v: Value;
      if (green === undefined) {
        const t = ambientColumn(D);
        const sign = (-1) ** Number([1, 2, 4].filter((i) => D[i] === i).length === 1);
        v = Value.of(seven(d).triples[t][c.columns[0]]).scale(sign);
      } else {
        v = green(hit.word);
      }
      const coefficient = v.mul(b).scale(weight);
      if (r.domain.record === 1) {
        yield { coefficient };
      } else {
        yield { coefficient, D: action(hit.D), A: action(hit.A) };
      }
    }
  }
}
