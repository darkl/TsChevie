import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as Cyc,
  evenE7Catalog,
  q,
  RationalLaurentPolynomial as Fraction,
  type EvenE7Character,
  type EvenE7Class,
  type ValuePolynomial,
} from '../src/index.js';

const zero = q.mul(0);
function integral(x: ValuePolynomial) {
  if (x instanceof Fraction) {
    return x.numerator.divExact(x.denominator);
  }
  return x;
}
function scalar(r: EvenE7Character, c: EvenE7Class, uniform: boolean) {
  const options: { projection?: 'uniform' } = {};
  if (uniform) {
    options.projection = 'uniform';
  }
  return Array.from(r.expression(c, options).terms).reduce(
    (s, t) => s.add(t.coefficient),
    new Value([]),
  );
}
// Ordinary slots 61–70 have just their own complementary coordinate,
// of coefficient 1/2. Recover each signed value through the public API.
function signed(rows: readonly EvenE7Character[], c: EvenE7Class) {
  return rows.map((r) =>
    integral(
      scalar(r, c, false)
        .add(scalar(r, c, true).scale(-1))
        .scale(2)
        .toRationalPolynomial(),
    ),
  );
}

const a = q.sub(1),
  b = q.add(1),
  cycl4 = q.pow(2).add(1);
const orders = [
  a.pow(3),
  a.pow(2).mul(b),
  a.mul(b.pow(2)),
  b.pow(3),
  a.pow(2).mul(b),
  a.mul(cycl4),
  b.pow(2).mul(a),
  b.mul(cycl4),
  q.pow(3).sub(1),
  q.pow(3).add(1),
];
const arms = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3];
// Signed cycle columns, Theorem 2.1. The nontrivial characters
// of the sign subgroup give the first two triples of three-dimensional rows.
function induction(j: number) {
  const permutation = 1 - 2 * Number(arms[j] === 2);
  const parity = [1, -1, 1, -1, 1, -1, -1, 1, 1, -1][j];
  const reflection = [3, 1, -1, -3, 1, 1, -1, -1, 0, 0][j];
  const standard = [2, 0, -1][arms[j] - 1];
  return [
    parity,
    parity * standard,
    parity * permutation,
    reflection * parity,
    reflection * parity * permutation,
    reflection,
    1,
    reflection * permutation,
    standard,
    permutation,
  ];
}
function determinant(c: EvenE7Class) {
  const [[a, b, c0], [d, e, f], [g, h, i]] = c.domain.relations;
  const p = a
    .mul(e.mul(i).sub(f.mul(h)))
    .sub(b.mul(d.mul(i).sub(f.mul(g))))
    .add(c0.mul(d.mul(h).sub(e.mul(g))));
  return p.mul(p.coefficient(3));
}
it('distinguishes all ten signed returns, including equal polynomial pairs', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const rows = g.characters.filter((r) => r.domain.type === 'E7').slice(60, 70);
  const seen = new Set<number>();
  for (const c of g.classes.filter((c) => c.domain.type === 'D4' && c.label.startsWith('62('))) {
    const order = determinant(c);
    const j = orders.findIndex((p, i) => arms[i] === c.domain.armOrder && p.equals(order));
    expect(j).toBeGreaterThanOrEqual(0);
    seen.add(j);
    const sign = 1 - 2 * Number(c.label === '62(2)');
    expect(signed(rows, c)).toEqual(induction(j).map((m) => q.pow(2).mul(m * sign)));
  }
  expect(seen.size).toBe(10);
}, 90000);

it('returns both D6 internal lines to the two coordinates before signed fusion', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const rows = g.characters.filter((r) => r.domain.type === 'E7').slice(60, 70);
  // Section 2, geometric D6 sign test. Rows here are positive classes.
  const targets = ['621111', '8211', '6222', '[10]2', '84'];
  const p = q.pow.bind(q);
  const T = [
    [p(6), p(7).add(p(5)), p(8), p(4), p(6)],
    [p(3), p(4), zero, p(3), zero],
    [zero, p(5), zero, p(4), p(6)],
    [zero, zero, zero, p(2), zero],
    [p(3), zero, zero, zero, zero],
  ];
  const V = [
    [1, 2, 1, 1, 1],
    [-1, 0, 1, -1, 1],
    [1, -2, 1, 1, 1],
    [-1, 0, -1, 1, 1],
    [1, 0, -1, -1, 1],
  ];
  const z = [48, 16, 16, 48, 8, 8, 8, 8, 6, 6];
  const norms = [8, 4, 8, 4, 4];
  for (const d of g.semisimple.filter((d) => d.type === 'D6')) {
    const fusion = [
      [0, 4, 2, 1, 5],
      [1, 6, 3, 2, 7],
    ][Number(d.centralizer.twistWord.length !== 0)];
    for (const [j, name] of targets.entries()) {
      for (const [m, suffix] of ['(11)', '(2)'].entries()) {
        const column = g.classes.find((c) => c.domain === d && c.label === name + suffix)!;
        const B = signed(rows, column);
        for (const [k, t] of fusion.entries()) {
          const weights = induction(t);
          const actual = B.reduce((s, x, i) => s.add(x.mul(weights[i])), zero);
          const expected = T[j].reduce((s, x, i) => s.add(x.mul(V[k][i])), zero);
          expect(actual.mul(norms[k])).toEqual(expected.mul(z[t] * (1 - 2 * m)));
        }
      }
    }
  }
}, 90000);

it('checks the exact ten-row Gram matrix over the signed supports', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const rows = g.characters.filter((r) => r.domain.type === 'E7').slice(60, 70);
  const gram = rows.map(() => rows.map(() => zero));
  const scale = 12 * 2903040;
  for (const c of g.classes.filter((c) => /D|E/.test(c.domain.type))) {
    const v = signed(rows, c);
    if (v.every((x) => x.isZero)) {
      continue;
    }
    const m = c.domain.multiplicity;
    const weight = m.numerator
      .mul(c.classSize.numerator)
      .mul(scale)
      .divExact(m.denominator * c.classSize.denominator);
    for (let i = 0; i < 10; i++) {
      for (let j = 0; j <= i; j++) {
        gram[i][j] = gram[i][j].add(v[i].mul(v[j]).mul(weight));
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j <= i; j++) {
      expect(gram[i][j]).toEqual(g.order.mul(scale * Number(i === j)));
    }
  }
}, 120000);

it('retains all six triality phases and their actual cyclic starts at two', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const start = [1, 0, 0];
  for (const c of g.classes.filter(
    (c) => c.domain.type === 'D4' && c.domain.armOrder === 3 && c.label === '62(11)',
  )) {
    const r = g.characters.find((r) => r.domain.id === c.domain.id && r.indices[0] === 7)!;
    const plus = r.expression(c),
      minus = r.expression(g.classes.find((k) => k.domain === c.domain && k.label === '62(2)')!);
    const seventh = determinant(c).equals(q.pow(3).sub(1));
    const signedTerms = Array.from(plus.terms).filter((t) =>
      t.coefficient
        .scale(4 * Number(seventh) - 2)
        .toRationalPolynomial()
        .equals(q.pow(2)),
    );
    expect(signedTerms).toHaveLength(6);
    if (seventh) {
      const expected = [
        q.pow(2).mul(-2).sub(q.mul(2)).add(4),
        q.pow(2).mul(4).sub(q.mul(2)).sub(2),
        q.pow(2).mul(-2).add(q.mul(4)).sub(2),
      ];
      const both = expected.flatMap((x) => [String(x), String(x.neg())]).sort();
      expect(signedTerms.map((t) => String(t.theta.numerator[1][1])).sort()).toEqual(both);
      expect(signedTerms.every((t) => t.theta.denominator.equals(q.pow(3).sub(1)))).toBe(true);
    }
    // The primitive seventh roots sum to -1 and the primitive ninth roots to zero.
    const difference = plus
      .polynomialValue(2, start, start)
      .add(minus.polynomialValue(2, start, start).scale(-1));
    expect(difference).toEqual(Value.of(q.pow(2).mul(-Number(seventh))));
    expect(() => plus.specialize(2, [], start)).toThrow(RangeError);
  }
}, 90000);

it('keeps the two opposite E6 phases over the three-cycle of A2 factors', () => {
  const g = evenE7Catalog({ qMod3: 2 });
  const rows = g.characters.filter(
    (r) => r.domain.type === 'E6' && r.domain.centralizer.phi[0] !== 0,
  );
  const c = g.classes.find(
    (c) => c.domain.type === 'A2+A2+A2' && c.cubic === 1 && c.columns.length === 1,
  )!;
  // At these starts, x=(1,0,2,0,1,2,0)/3 and (2F−I)y=(0,0,0,-1,0,2,-3).
  // The two line phases sum to −1, cancelling the twisted rank sign.
  const u = rows[28].expression(c),
    v = rows[29].expression(c);
  const z = Cyc.rootOfUnity(3);
  expect(u.polynomialValue(2, [1], [0]).add(v.polynomialValue(2, [1], [0]).scale(-1))).toEqual(
    Value.of(q.pow(3)).scale(z.sub(z.conjugate())),
  );
}, 90000);
