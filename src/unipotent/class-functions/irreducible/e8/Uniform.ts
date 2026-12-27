import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { tensor } from '../e6/Jordan.js';
import type { Contribution } from '../e7/Tori.js';
import { invert } from '../e7/Weyl.js';
import type { EvenE8Character, EvenE8Class } from './Catalog.js';
import { frame, tori, type Position } from './Frames.js';
import { evenE8Green } from './Green.js';
import { ambientTori } from './Reflection.js';
import { action, transporters } from './Weyl.js';

interface LocalColumn {
  readonly t: Position;
  readonly value: ValuePolynomial;
}
const columns = new WeakMap<EvenE8Class, LocalColumn[]>();
function local(c: EvenE8Class) {
  let terms = columns.get(c);
  if (terms === undefined) {
    const factors = frame(c.domain);
    terms = tori(c.domain).map((t) => ({
      t,
      value: tensor(factors, (f, i) => f.model.green[t.rows[i]][c.columns[i]]),
    }));
    columns.set(c, terms);
  }
  return terms;
}
/** Either point is the identity. Central phases disappear before any lattice transport. */
function central(r: EvenE8Character, c: EvenE8Class, sign: number, project: boolean) {
  const g = evenE8Green({ qMod3: (r.domain.field.qMod15 % 3) as 1 | 2 });
  const j = r.indices[0],
    k = c.columns[0];
  const terms: [ValuePolynomial, Rational][] = [];
  if (r.domain.record === 1) {
    if (c.domain.record === 1) {
      if (!project) {
        return g.values[j][k];
      }
      for (const [i, t] of ambientTori.entries()) {
        terms.push([g.green[i][k], new Rational(g.traces[i][j], t.denominator)]);
      }
    } else {
      for (const { t, value } of local(c)) {
        terms.push([value, new Rational(g.traces[t.ambient][j], t.denominator)]);
      }
    }
  } else {
    for (const t of tori(r.domain)) {
      terms.push([g.green[t.ambient][k], new Rational(trace(r, t, sign), t.denominator)]);
    }
  }
  return Value.of(polynomialCombination(terms));
}
function trace(r: EvenE8Character, t: Position, sign: number) {
  return frame(r.domain).reduce((a, f, i) => a * f.model.traces[t.rows[i]][r.indices[i]], sign);
}

// At ±I the entire local Weyl group centralizes the return. Keep one
// positive chamber and restore its orbit weight. Otherwise stream the
// solutions of DA=AS so all character phases remain available.
function* positions(
  r: EvenE8Character,
  c: EvenE8Class,
  t: Position,
  s: Position,
  weight: Value,
): Generator<Contribution, void, void> {
  let reverse = false;
  let base: readonly number[] = [];
  let coefficient = weight;
  if (t.ambient === 0 || t.ambient === 1) {
    reverse = c.domain.centralizer.W.N > r.domain.centralizer.W.N;
    const H = [r, c][Number(reverse)].domain.centralizer;
    base = H.simpleRootIndices;
    coefficient = coefficient.scale(H.W.orderBigInt);
  }
  const D = action(t.p);
  if (reverse) {
    for (const g of transporters(s.p, t.p, [], [], base)) {
      yield { coefficient, D, A: action(invert(g)) };
    }
  } else {
    for (const g of transporters(t.p, s.p, [], [], base)) {
      yield { coefficient, D, A: action(g) };
    }
  }
}

/** Formula (1) on the two integral torus lattices. A pure ordinary pair uses direct IC inversion. */
export function* uniform(
  r: EvenE8Character,
  c: EvenE8Class,
  sign: number,
  project: boolean,
): Generator<Contribution, void, void> {
  if (r.domain.record === 1 || c.domain.record === 1) {
    yield { coefficient: central(r, c, sign, project) };
    return;
  }
  for (const t of tori(r.domain, true)) {
    const a = trace(r, t, sign);
    if (a === 0) {
      continue;
    }
    for (const { t: s, value } of local(c)) {
      if (t.ambient === s.ambient && !value.isZero) {
        const weight = new Rational(a, BigInt(t.denominator) * BigInt(s.denominator));
        yield* positions(r, c, t, s, Value.of(value).scale(weight));
      }
    }
  }
}
