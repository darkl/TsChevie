import { expect, it } from 'vitest';
import {
  adjointE6Green,
  adjointE6JordanCatalog,
  cubicE6Catalog,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
  q,
  Rational,
  type E6CharacterExpression,
  type E6Character,
  type E6JordanClass,
} from '../src/index.js';

function constant(e: E6CharacterExpression) {
  return e.terms.reduce((s, t) => s.add(t.coefficient), new Value([]));
}

// Hetz, Table 4.3 and Remark 4.1.22. The real origin has Lang exponent zero.
it.each(['split', 'twisted'] as const)(
  'keeps the ordered regular triple in %s E6 at p=3',
  (form) => {
    const a = adjointE6JordanCatalog({ form, qMod3: 0, characteristic: 'odd' });
    const g = adjointE6Green(form, 3);
    expect(a.classes.some((c) => c.determinant !== undefined)).toBe(false);
    const columns = a.classes.filter((c) => c.regular !== undefined);
    expect(columns.map((c) => c.regular)).toEqual([0, 1, 2]);
    const row = a.characters.find((r) => r.label === 'χ29')!;
    for (const [j, c] of columns.entries()) {
      expect(c.centralizerOrder.equals(q.pow(6).mul(3))).toBe(true);
      const z = Cyc.rootOfUnity(3, j);
      const expected = Value.of(q.pow(3))
        .scale(z.mul(2).sub(z.conjugate()))
        .scale(new Rational(1, 3));
      expect(g.values[28][24 + j]).toEqual(expected);
      expect(constant(row.expression(c))).toEqual(expected);
      expect(
        row
          .expression(c)
          .specialize(3)
          .a.equals(z.mul(18).sub(z.conjugate().mul(9))),
      ).toBe(true);
      expect(row.expression(c, { projection: 'uniform' }).terms).toHaveLength(0);
    }
    expect(() => row.expression(columns[0]).specialize(15)).toThrow(/prime power/);
  },
  60000,
);

// Odd E6 paper §§2,5. Check the symmetric-group average separately
// from the signed term. Each one-based test slot reads just one coordinate.
it.each([
  ['split', 1],
  ['twisted', -1],
] as const)(
  'recovers every %s isolated involution coefficient',
  (form, delta) => {
    const a = adjointE6JordanCatalog({ form, qMod3: 0, characteristic: 'odd' });
    const cols = a.classes.filter((c) => c.domain.type === 'A1+A5' && c.involution !== undefined);
    expect(cols).toHaveLength(6);
    const samples = [
      ['6', q.mul(0).sub(delta), [q.pow(2), q.mul(0), q.mul(0)]],
      ['42', q.pow(2).mul(-delta).add(q).sub(delta), [q.pow(3), q.pow(4).mul(delta), q.mul(0)]],
      [
        '222',
        q.pow(4).mul(-delta).add(q).sub(delta),
        [q.pow(5), q.pow(6).mul(delta).add(q.pow(7)), q.pow(8).mul(delta)],
      ],
    ] as const;
    for (const [partition, uniform, vector] of samples) {
      const pair = cols.filter((c) => c.involution?.partition === partition);
      expect(pair.map((c) => c.involution?.sign)).toEqual([1, -1]);
      for (const c of pair) {
        const m = c.involution!;
        expect(m.parity).toBe(Number(m.sign * [1, delta][Number(partition === '6')] < 0));
        for (const [i, j] of [26, 18, 27].entries()) {
          const row = a.characters.find((r) => r.label === 'χ' + j)!;
          const p = constant(row.expression(c, { projection: 'uniform' })).scale(2);
          if (i === 0) {
            expect(p).toEqual(Value.of(uniform));
          }
          expect(constant(row.expression(c)).scale(2).add(p.scale(-1))).toEqual(
            Value.of(vector[i]).scale(m.sign),
          );
        }
      }
    }
  },
  60000,
);

function contrast(r: E6Character, c: E6JordanClass) {
  const v = constant(r.expression(c));
  return v.add(constant(r.expression(c, { projection: 'uniform' })).scale(-1)).scale(2);
}

it.each([
  ['split', 1],
  ['twisted', -1],
] as const)(
  'induces the D4 and D5 Levi signs through all %s involution returns',
  (form, delta) => {
    const a = adjointE6JordanCatalog({ form, qMod3: 0, characteristic: 'odd' });
    const checks = [26, 18, 27].map((i) => a.characters.find((r) => r.label === 'χ' + i)!);
    const mixed = a.classes.filter((c) => c.involution !== undefined);
    // The action on the three pairings of four objects is S4 -> S3.
    const arms = new Map([
      ['1111', 1],
      ['22', 1],
      ['112', 2],
      ['4', 2],
      ['13', 3],
    ]);
    const seen = new Set<number>();
    for (const c of mixed) {
      const { partition: p, sign, pureLabel } = c.involution!;
      let expected: Value[];
      if (p === '2') {
        const lengths: number[] = [];
        const used = new Set<number>(),
          perm = c.domain.centralizer.phi;
        for (let i = 0; i < 4; i++) {
          if (used.has(i)) {
            continue;
          }
          let length = 0;
          for (let j = i; !used.has(j); j = perm[j]) {
            length++;
            used.add(j);
          }
          lengths.push(length);
        }
        const t = arms.get(lengths.sort().join(''))!;
        seen.add(t);
        expect(pureLabel).toEqual(['3311(11)', '3311(2)'][Number(sign < 0)]);
        expected = [
          [1, 2, 1],
          [-1, 0, 1],
          [1, -1, 1],
        ][t - 1].map((b) => Value.of(q.pow(2)).scale(sign * b));
      } else if (p === '4' || p === '22') {
        const x = Value.of(q.pow(2 + Number(p === '22'))).scale(delta * sign);
        const y = Value.of(q.pow(4)).scale(Number(p === '22') * sign);
        expected = [x, x.add(y), y];
      } else {
        continue;
      }
      expect(
        checks.map((r) => contrast(r, c)),
        c.domain.id + ' ' + c.label,
      ).toEqual(expected);
    }
    expect([...seen].sort()).toEqual([1, 2, 3]);

    // The isolated semisimple involution has a lift in the derived D4.
    // At 6,2 only coordinate one contributes, with signs 1,-1,1.
    const c = mixed.find((c) => c.involution?.partition === '6' && c.involution.sign === 1)!;
    for (const r of a.characters.filter(
      (r) => r.domain.type === 'D4' && r.indices[0] === [13, 0, 7][r.domain.armOrder - 1],
    )) {
      expect(contrast(r, c)).toEqual(Value.of(q.pow(2)).scale([1, -1, 1][r.domain.armOrder - 1]));
    }
    const d5 = a.characters.find(
      (r) => r.domain.type === 'D5' && r.indices[0] === [18, 5][r.domain.armOrder - 1],
    )!;
    expect(contrast(d5, c)).toEqual(Value.of(q.pow(2)).scale(delta));
  },
  60000,
);

// Three weights on the D4 plane, from the two end columns of 3K⁻¹.
// In coordinates 1,4,6 the origin is (0,1/2,0) in the split chart.
// In the twisted chart both end coordinates shift by -q/(q+1).
it.each([
  ['split', 1],
  ['twisted', -1],
] as const)(
  'transports the %s D5 character to all three positions on the translated plane',
  (form, delta) => {
    const a = adjointE6JordanCatalog({ form, qMod3: 0, characteristic: 'odd' });
    const row = a.characters.find(
      (r) => r.domain.type === 'D5' && r.indices[0] === [18, 5][r.domain.armOrder - 1],
    )!;
    const positive = a.classes.find(
      (c) =>
        c.involution?.partition === '2' &&
        c.involution.sign === 1 &&
        c.domain.centralizer.phi.slice(0, 4).every((v, i) => v === i),
    )!;
    const negative = a.classes.find(
      (c) => c.domain === positive.domain && c.involution?.sign === -1,
    )!;
    const terms = new Map<string, Value>();
    const N = q.sub(delta);
    for (const c of [positive, negative]) {
      for (const { theta, coefficient } of row.expression(c).terms) {
        const [v, x, y] = theta.numerator[1];
        const d = theta.denominator;
        const k = [v, x, y, d].join(';');
        terms.set(k, (terms.get(k) ?? new Value([])).add(coefficient.scale(c.involution!.sign)));
      }
    }
    const weights = [
      [4, 6, 2],
      [-2, 0, 2],
      [-2, -6, -4],
    ];
    const seen = new Set<number>();
    for (const { theta } of row.expression(positive).terms) {
      const [v, x, y] = theta.numerator[1];
      const d = theta.denominator;
      const term = terms.get([v, x, y, d].join(';'))!;
      if (term.isZero) {
        continue;
      }
      expect(term).toEqual(Value.of(q.pow(2)).scale(delta));
      const j = weights.findIndex(([b, m, h]) => {
        const origin = N.mul(m / 2).sub(q.mul((b + h) * Number(delta < 0)));
        return (
          v.mul(N).equals(d.mul(origin)) &&
          x.mul(N).equals(d.mul(b * delta)) &&
          y.mul(N).equals(d.mul(h * delta))
        );
      });
      expect(j).toBeGreaterThanOrEqual(0);
      seen.add(j);
    }
    expect(seen.size).toBe(3);

    const parameters = [
      [1, 2],
      [3, 2],
    ][Number(delta < 0)];
    const z = Cyc.rootOfUnity(4 + Number(delta < 0));
    const [aPlus, aMinus] = [positive, negative].map((col) =>
      row.expression(col).polynomialValue(9, [1], parameters),
    );
    expect(aPlus.add(aMinus.scale(-1))).toEqual(
      Value.of(q.pow(2)).scale(delta).scale(z.add(z.conjugate()).add(1)),
    );
  },
  60000,
);

it.each([
  ['split', 1],
  ['twisted', -1],
] as const)(
  'keeps the %s cubic Lang phase and independent regular-embedding twist at p=3',
  (form, delta) => {
    const field = { form, qMod3: 0, characteristic: 'odd' } as const;
    const c = cubicE6Catalog(field, 'regular');
    const r = c.characters.find((r) => r.label === 'χ29')!;
    const col = c.classes.find((x) => x.projected.regular === 2)!;
    const entry = r.expression(col);
    expect(entry.terms).toHaveLength(1);
    const { theta, coefficient } = entry.terms[0];
    expect(theta.numerator[1][1].mul(q.sub(delta))).toEqual(theta.denominator);
    expect(coefficient).toEqual(adjointE6Green(form, 3).values[28][26]);
    expect(entry.polynomialValue(9, [1], [1])).toEqual(
      coefficient.scale(Cyc.rootOfUnity(9 - delta)),
    );
  },
  60000,
);
