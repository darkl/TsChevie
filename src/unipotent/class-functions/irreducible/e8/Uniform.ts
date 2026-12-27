import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { integerInverse } from '../../../../algebra/Matrix.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootSubsystem } from '../../../../rootdata/RootSubsystem.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import { tensor } from '../e6/Jordan.js';
import type { Contribution } from '../e7/Tori.js';
import { invert, type Action } from '../e7/Weyl.js';
import type { EvenE8Character as Row, EvenE8Class as Column } from './Catalog.js';
import { oddE8Green, type OddE8Field } from './odd/Green.js';
import { frame, tori, type Position } from './Frames.js';
import { evenE8Green } from './Green.js';
import { ambient, ambientTori } from './Reflection.js';
import { action, transporters } from './Weyl.js';

type Character = Row | Row<OddE8Field>;
type ColumnLabel = Column | Column<OddE8Field>;

interface LocalColumn {
  readonly t: Position;
  readonly value: ValuePolynomial;
}
const columns = new WeakMap<ColumnLabel, LocalColumn[]>();
function local(c: ColumnLabel) {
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
function central(r: Character, c: ColumnLabel, sign: number, project: boolean) {
  const field = r.domain.field;
  let g;
  if ('qMod60' in field) {
    g = oddE8Green(field);
  } else {
    g = evenE8Green({ qMod3: (field.qMod15 % 3) as 1 | 2 });
  }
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
function trace(r: Character, t: Position, sign: number) {
  return frame(r.domain).reduce((a, f, i) => a * f.model.traces[t.rows[i]][r.indices[i]], sign);
}

// A local reflection commutes with t precisely when t fixes its line.
// Quotient by the larger reflection subgroup on either side. This preserves
// the torus character because its local Weyl group fixes the central point.
const stabilizers = new Map<string, { base: readonly number[]; size: bigint }>();
function chamber(d: ColumnLabel['domain'] | Character['domain'], t: Position) {
  const H = d.centralizer;
  const lines = H.rootInclusion.slice(0, H.W.N).filter((i) => t.p[i] % 120 === i);
  const key = lines.join();
  let data = stabilizers.get(key);
  if (data === undefined) {
    const W = rootSubsystem(ambient, lines);
    data = { base: W.simpleRootIndices, size: W.W.orderBigInt };
    stabilizers.set(key, data);
  }
  return data;
}

function* solutions(
  t: Position,
  s: Position,
  base: readonly number[],
  reverse: boolean,
): Generator<Action, void, void> {
  if (reverse) {
    for (const g of transporters(s.p, t.p, [], [], base)) {
      yield invert(g);
    }
  } else {
    yield* transporters(t.p, s.p, [], [], base);
  }
}

// On the isolated vertices only the omitted simple coordinate varies.
// Collect identical entries of K⁻¹A and K⁻¹DA there, still as separate
// coefficients of 1 and q. This works simultaneously on all translates.
const cartanInverse = integerInverse(ambient.cartan);
interface Orbit {
  readonly A: Action;
  count: number;
}
const isolated = new WeakMap<Position, WeakMap<Position, readonly Orbit[]>>();
function axes(d: ColumnLabel['domain'] | Character['domain']) {
  return cartanInverse.flatMap((_, i) =>
    d.charts.some((c) => !c.numerator[i][0].isZero) ? [i] : [],
  );
}
function collect(r: Character, c: ColumnLabel, t: Position, s: Position, items: Iterable<Action>) {
  let cache = isolated.get(t);
  if (cache === undefined) {
    cache = new WeakMap<Position, readonly Orbit[]>();
    isolated.set(t, cache);
  }
  let existing = cache.get(s);
  if (existing !== undefined) {
    return existing;
  }
  const pairs = axes(r.domain).flatMap((i) =>
    axes(c.domain).map((j) => ({ x: cartanInverse[i], j })),
  );
  const groups = new Map<string, Orbit>();
  for (const A of items) {
    let id = '';
    for (const { x, j } of pairs) {
      let a = 0,
        b = 0;
      for (let k = 0; k < 8; k++) {
        a += x[k] * ambient.roots[A[k]][j];
        b += x[k] * ambient.roots[A[t.p[k]]][j];
      }
      id += a + ',' + b + ';';
    }
    const group = groups.get(id);
    if (group === undefined) {
      groups.set(id, { A, count: 1 });
    } else {
      group.count++;
    }
  }
  existing = [...groups.values()];
  cache.set(s, existing);
  return existing;
}

function* positions(
  r: Character,
  c: ColumnLabel,
  t: Position,
  s: Position,
  weight: Value,
): Generator<Contribution, void, void> {
  const a = chamber(r.domain, t),
    b = chamber(c.domain, s);
  const reverse = a.size > b.size;
  const { base, size } = [b, a][Number(reverse)];
  const coefficient = weight.scale(size);
  const D = action(t.p);
  const items = solutions(t, s, base, reverse);
  if (r.domain.dimension === 0 && c.domain.dimension === 0) {
    for (const { A, count } of collect(r, c, t, s, items)) {
      yield { coefficient: coefficient.scale(count), D, A: action(A) };
    }
  } else {
    for (const g of items) {
      yield { coefficient, D, A: action(g) };
    }
  }
}

/** Formula (1) on the two integral torus lattices. A pure ordinary pair uses direct IC inversion. */
export function* uniform(
  r: Character,
  c: ColumnLabel,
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
