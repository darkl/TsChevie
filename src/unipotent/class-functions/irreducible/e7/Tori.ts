import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import { reflectionWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { productIndices } from '../../../products/ProductCombinatorics.js';
import { tensor } from '../e6/Jordan.js';
import type { EvenE7Class, EvenE7Character } from './Catalog.js';
import { action, frobenius, type EvenE7Domain } from './Domains.js';
import { frame } from './Factors.js';
import { evenE7Green } from './Green.js';
import { ambientIndex, permutation } from './Reflection.js';
import { compose, invert, transporters, type Action } from './Weyl.js';

/** Coefficient of exp(2πi xᵗ(qD−I)Ay), constant if D is absent. */
export interface Contribution {
  readonly coefficient: Value;
  readonly D?: Matrix;
  readonly A?: Matrix;
}
interface Torus {
  readonly p: Action;
  readonly ambient: number;
  readonly rows: readonly number[];
  readonly denominator: number;
}
const cache = new WeakMap<EvenE7Domain, readonly Torus[]>();
// A single component carries the whole word of a first return.
// In the dual datum transpose on the paired lattice means inverting
// the permutation. Retain this inverse also on an arm three-cycle.
function tori(d: EvenE7Domain) {
  const existing = cache.get(d);
  if (existing !== undefined) {
    return existing;
  }
  const parts = frame(d);
  const choices = parts.map((f) => f.model.tori());
  const H = d.centralizer;
  const words = H.simpleRootIndices.map((i) => reflectionWord(H.parent.W, i));
  const result = productIndices(choices.map((c) => c.length)).map((indices) => {
    const chosen = indices.map((i, j) => choices[j][i]);
    const word = chosen.flatMap((t, i) => t.word.flatMap((j) => words[parts[i].cycle[0][j]]));
    let p = compose(Uint8Array.from(permutation(word)), frobenius(d));
    if (d.side === 'character') {
      p = invert(p);
    }
    return {
      p,
      ambient: ambientIndex(Array.from(p)),
      rows: chosen.map((t) => t.row),
      denominator: chosen.reduce((a, t) => a * t.denominator, 1),
    };
  });
  cache.set(d, result);
  return result;
}

interface Column {
  readonly t: Torus;
  readonly value: Value;
}
const columnCache = new WeakMap<EvenE7Class, readonly Column[]>();
function columns(c: EvenE7Class) {
  const existing = columnCache.get(c);
  if (existing !== undefined) {
    return existing;
  }
  const result = tori(c.domain).map((t) => {
    const value = tensor(frame(c.domain), (f, i) => f.model.green[t.rows[i]][c.columns[i]]);
    return { t, value: Value.of(value).scale(new Rational(1, t.denominator)) };
  });
  columnCache.set(c, result);
  return result;
}

function ambient(r: EvenE7Character, c: EvenE7Class) {
  const g = evenE7Green();
  const j = r.indices[0];
  if (c.domain.type === 'E7') {
    return Value.of(g.principal[j][c.columns[0]]);
  }
  return columns(c).reduce(
    (s, { t, value }) => s.add(value.scale(g.traces[t.ambient][j])),
    new Value([]),
  );
}

// When the return is ±I an entire local Weyl group preserves the
// transport equation and fixes the marked point modulo integers.
// Keep its positive representatives, reinstating the full orbit weight.
function* positions(
  r: EvenE7Domain,
  c: EvenE7Domain,
  t: Torus,
  s: Torus,
  weight: Value,
): Generator<Contribution, void, void> {
  const sc = c.field.isogeny === 'simply-connected';
  const D = action(t.p, sc);
  let reverse = false;
  let factors: readonly number[] = [];
  let coefficient = weight;
  if (t.ambient === 0 || t.ambient === 30) {
    reverse = c.centralizer.W.N > r.centralizer.W.N;
    const local = [r, c][Number(reverse)].centralizer;
    factors = local.simpleRootIndices;
    coefficient = weight.scale(local.W.orderBigInt);
  }
  if (reverse) {
    for (const g of transporters(s.p, t.p, [], factors)) {
      yield { coefficient, D, A: action(invert(g), sc) };
    }
  } else {
    for (const g of transporters(t.p, s.p, [], factors)) {
      yield { coefficient, D, A: action(g, sc) };
    }
  }
}

/** Jordan torus projection, with the two local rational Weyl denominators. */
export function* uniform(
  r: EvenE7Character,
  c: EvenE7Class,
  sign: number,
): Generator<Contribution, void, void> {
  if (r.domain.type === 'E7') {
    yield { coefficient: ambient(r, c) };
    return;
  }
  const factors = frame(r.domain);
  for (const t of tori(r.domain)) {
    const trace = factors.reduce((v, f, i) => v * f.model.traces[t.rows[i]][r.indices[i]], sign);
    if (trace === 0) {
      continue;
    }
    const weight = new Rational(trace, t.denominator);
    if (c.domain.type === 'E7') {
      yield { coefficient: Value.of(evenE7Green().green[t.ambient][c.columns[0]]).scale(weight) };
      continue;
    }
    for (const { t: s, value } of columns(c)) {
      if (s.ambient === t.ambient && !value.isZero) {
        yield* positions(r.domain, c.domain, t, s, value.scale(weight));
      }
    }
  }
}
