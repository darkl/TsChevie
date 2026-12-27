import { expect, it } from 'vitest';
import {
  oddE7Catalog,
  oddE7Comparison,
  CyclotomicHalfPolynomial as Value,
  q,
} from '../src/index.js';
import { mixedProjection } from '../src/unipotent/class-functions/irreducible/e7/odd/restriction/Triple.js';
import {
  centralPairing,
  evaluation,
} from '../src/unipotent/class-functions/irreducible/e7/odd/Pairing.js';

function cover() {
  return oddE7Catalog({ form: 'simply-connected', qMod12: 5 });
}

// At the isolated order-three point the parent and projected difference
// can be evaluated independently, by the 672-point count in (28).
it('recovers both E₆ projection signs on regular A₅A₂ by the actual relative transport', () => {
  const c = cover().columns.find((c) => c.domain.type === 'A2+A5' && c.regularSix)!;
  expect(c.triples).toHaveLength(1);
  const y = c.domain;
  for (const slot of [3, 6, 17, 18, 19, 28, 29, 30] as const) {
    const rows = cover().characters.filter(
      (r) => r.domain.type === 'E6' && r.constituent === 1 && r.indices[0] === slot - 1,
    );
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      const x = r.domain;
      const delta = ([1, -1] as const)[Number(x.centralizer.phi[0] !== 0)];
      const pair = oddE7Comparison(
        { slot, delta, qMod12: 5 },
        { fibre: 'regular-six', lift: 0, cubic: 0 },
      );
      const phase = centralPairing(x.charts[0], y.charts[0]);
      const terms = Array.from(mixedProjection(r, c, {}), ({ coefficient, D, A }) => ({
        coefficient,
        theta: phase(D, A),
      }));
      const p = evaluation(terms, r.form, x, y, 0, 0);
      expect(p.polynomialValue(5, [x.defect(5)], [0]), r.label + ' ' + delta).toEqual(
        pair.projection,
      );
      const difference = r.expression(c, { projection: 'difference' });
      expect(difference.polynomialValue(5, [x.defect(5)], [0])).toEqual(pair.difference);
    }
  }
}, 180000);

it('orders mixed semisimple restrictions and keeps the fourth-order comparison separate', () => {
  const rows = cover().characters.filter((r) => r.constituent === 1);
  const r = rows.find((r) => r.domain.type === 'E6' && r.label === 'χ1')!;
  const d = r.domain;
  const c = cover().columns.find((c) => c.domain.type === 'A2+A5' && c.regularSix)!;
  const x = [d.defect(5)];
  const halves = ([0, 1] as const).map((lift) =>
    r.expression(c, { lift }).polynomialValue(5, x, [0]),
  );
  const sum = r.expression(c, { projection: 'parent' }).polynomialValue(5, x, [0]);
  expect(halves[0].add(halves[1])).toEqual(sum);
  expect(halves[0]).not.toEqual(halves[1]);
  const zero = rows.find((r) => r.domain.type === 'A5' && r.label === '321')!;
  const special = cover().columns.find((c) => c.coxeter === 0)!;
  expect(() => zero.expression(special)).toThrow(/half-spin/);
  expect(zero.expression(c).kind).toBe('irreducible');
}, 180000);

// The diagonal anti-invariant space has dimension 2 F₀ by §10.
it('counts the split fibres including those supported only by primitive fourth roots', () => {
  const split = cover().columns.filter((c) => c.split);
  const denominator = 2903040n;
  let count = q.mul(0);
  for (const c of split) {
    const m = c.domain.liftingMultiplicity;
    const divisor = m.denominator * BigInt(c.domain.componentOrder);
    count = count.add(m.numerator.mul((2n * denominator) / divisor));
  }
  const F = q.pow(4).add(q.pow(3).mul(2)).add(q.pow(2).mul(6)).add(q.mul(13)).add(24);
  expect(count).toEqual(F.mul(2n * denominator));
  expect(split.some((c) => c.domain.type === 'A7' && c.label === '44+')).toBe(true);
}, 180000);

// At the identity return each position contributes one Gauss cube.
// For the two inequivalent triples of D₆A₁ the stabilizers have types
// B₄ and B₃ × A₁. This tests the relative sign before phase evaluation.
it('retains both rational triple origins and all split torus positions', () => {
  const g = cover();
  const r = g.characters.find(
    (r) =>
      r.constituent === 1 && r.domain.type === 'T' && r.domain.centralizer.twistWord.length === 0,
  )!;
  const triple = g.columns.find(
    (c) =>
      c.domain.type === 'A1+A1+A1' &&
      c.triples.length === 1 &&
      c.domain.centralizer.twistWord.length === 0,
  )!;
  const pair = g.columns.find(
    (c) => c.domain.type === 'A1+D6' && c.triples.length === 2 && c.label === '(11,1),2+',
  )!;
  expect(() => r.expression(pair)).toThrow(/relative sign/);
  const sum = (c: typeof pair, tripleComparison: 1 | -1 = 1) =>
    Array.from(mixedProjection(r, c, { tripleComparison })).reduce(
      (v, t) => v.add(t.coefficient),
      new Value([]),
    );
  expect(sum(triple)).toEqual(new Value([1152], 1.5));
  for (const sign of [1, -1] as const) {
    expect(sum(pair, sign)).toEqual(new Value([3 + sign * 12], 1.5));
  }
}, 180000);
