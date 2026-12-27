import { expect, it } from 'vitest';
import {
  cubicE6Catalog,
  translateE6Class,
  q,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
  type CubicE6Class,
  type CubicE6Character,
} from '../src/index.js';
const branches = [
  ['split', 1, 7, 1],
  ['twisted', 2, 5, -1],
] as const;

// Project the three translations of the fixed row. Only the roots of unity
// are specialized. The q-polynomial, including every rational sign, survives.
function fourier(r: CubicE6Character, columns: readonly CubicE6Class[], size: number) {
  expect(columns.map((c) => c.translation)).toEqual([0, 1, 2]);
  return columns.reduce(
    (s, c) =>
      s.add(r.expression(c).polynomialValue(size).scale(Cyc.rootOfUnity(3, -c.translation!))),
    new Value([]),
  );
}

it.each(branches)(
  'separates both residual matrices on the two %s paired supports',
  (form, qMod3, size, delta) => {
    const g = cubicE6Catalog({ form, qMod3, characteristic: 'odd' }, 'simply-connected');
    const fixed = g.classes.filter((c) => c.translation !== undefined && c.lift === 1);
    const columns = [
      fixed.filter(
        (c) => c.projected.involution?.partition === '6' && c.projected.involution.sign === 1,
      ),
      fixed.filter(
        (c) => c.projected.involution?.partition === '6' && c.projected.involution.sign === -1,
      ),
      ...[20, 21].map((u) =>
        fixed.filter((c) => c.domain.type === 'E6' && c.projected.columns[0] === u),
      ),
    ];
    for (const [k, cols] of columns.entries()) {
      for (const c of cols) {
        expect(c.centralizerOrder.equals(q.pow([6, 6, 12, 12][k]).mul(6))).toBe(true);
      }
    }
    for (const e of [0, 1, 2]) {
      const rows = g.characters.filter(
        (r) => r.domain.type === 'D4' && r.centralExponent === e && r.constituent === 0,
      );
      // (I,II) from the cubic paper, §7. V0 moves to A5 A1 in odd characteristic.
      const pairs = [
        [
          [5, 9],
          [4, 13],
        ],
        [
          [2, 6],
          [3, 7],
        ],
      ][Number(e !== 0)];
      const matrix = [
        [
          [1, 1],
          [-1, 1],
        ],
        [
          [-1, -1],
          [-1, 1],
        ],
      ][Number(e !== 0)];
      for (const [i, pair] of pairs.entries()) {
        for (const [k, cols] of columns.entries()) {
          const [a, b] = pair.map((j) =>
            fourier(rows.find((r) => r.indices[0] === j)!, cols, size),
          );
          const sign = [delta, -delta, 1, -1][k] * matrix[i][Number(k >= 2)];
          expect(a.add(b.scale(-1))).toEqual(
            Value.of(q.pow([3, 3, 6, 6][k]))
              .scale(sign)
              .scale(Cyc.rootOfUnity(3, e)),
          );
        }
      }
    }
  },
  60000,
);

// The last triality character has uniform part -1/2 on the local
// four-regular involution (odd E6 paper §5). The ambient isolated
// regular pair has a single rational position for the triality return.
it.each(branches)(
  'keeps the %s triality sign and the full rank-seven phase',
  (form, qMod3, size, delta) => {
    const field = { form, characteristic: 'odd', qMod3 } as const;
    const C = cubicE6Catalog(field, 'regular');
    const row = C.characters.find(
      (r) =>
        r.domain.type === 'D4' &&
        r.domain.componentOrder === 3 &&
        r.domain.armOrder === 3 &&
        r.centralExponent === 1 &&
        r.indices[0] === 7,
    )!;
    const columns = C.classes.filter((c) => c.projected.involution?.partition === '6');
    expect(columns).toHaveLength(2);
    for (const c of columns) {
      const sign = c.projected.involution!.sign;
      const entry = row.expression(c);
      expect(entry.terms).toHaveLength(1);
      const { theta, coefficient } = entry.terms[0];
      expect(coefficient.scale(2)).toEqual(Value.of(q.pow(2).mul(sign).sub(1)));
      const d = theta.denominator;
      const N = q.sub(delta);
      // The two last parameters are k,l. Their contribution is (3k-1)l/N.
      expect(theta.numerator[0][1].mul(N)).toEqual(d.neg());
      expect(theta.numerator[1][1].mul(N)).toEqual(d.mul(3));
      // Compare in a common cyclotomic field, since the phase can reduce its conductor.
      const expected = coefficient.scale(Cyc.rootOfUnity(size - delta, 2));
      const value = entry.polynomialValue(size, [1], [1]);
      expect(value.add(expected.scale(-1)).isZero).toBe(true);
    }
  },
  60000,
);

it.each(branches)(
  'retains both %s faithful sectors at the order-six centre marks',
  (form, qMod3, size) => {
    const S = cubicE6Catalog({ form, characteristic: 'odd', qMod3 }, 'simply-connected');
    const fixed = S.classes.filter(
      (c) => c.domain.componentOrder === 3 && c.projected.involution !== undefined,
    );
    for (const e of [1, 2]) {
      const rows = S.characters.filter(
        (r) => r.domain.type === 'A1+A1+A1+A1' && r.constituent === 0 && r.centralExponent === e,
      );
      expect(rows).toHaveLength(4);
      for (const r of rows) {
        expect(r.domain.charts[r.defaultChart].thirds.some((t) => !Number.isInteger(t))).toBe(true);
        for (const c of fixed) {
          // Translation fixes the class, whereas the row has nontrivial central character.
          expect(r.expression(c).polynomialValue(size).isZero).toBe(true);
        }
      }
    }
  },
  60000,
);

it.each(branches)(
  'keeps the four %s folded A1⁴ rows and the isolated Levi factor',
  (form, qMod3, size) => {
    const g = cubicE6Catalog({ form, qMod3, characteristic: 'odd' }, 'simple');
    const rows = g.characters.filter((r) => r.domain.type === 'A1+A1+A1+A1' && r.constituent === 0);
    expect(rows).toHaveLength(4);
    const cols = g.classes.filter((c) => c.domain.type === 'A1+A5' && c.translation !== undefined);
    expect(cols).toHaveLength(15);
    const labels = [...new Set(cols.map((c) => c.projected.label))].sort();
    expect(labels).toEqual(['33,11', '33,2', '6,11', '6,2+', '6,2-']);
    // The trivial D4 label averages all four line signs independently.
    // At 33 the average is q^4, and the A1 Green average is one.
    const trivial = g.characters.find(
      (r) =>
        r.constituent === 0 &&
        r.domain.type === 'D4' &&
        r.domain.armOrder === 1 &&
        r.indices[0] === 12,
    )!;
    for (const label of labels) {
      const expected = Value.of(q.pow(2 + 2 * Number(label.startsWith('33'))));
      expect(
        fourier(
          trivial,
          cols.filter((c) => c.projected.label === label),
          size,
        ),
        label,
      ).toEqual(expected);
    }
    for (const r of rows) {
      for (const c of cols) {
        // The parent and the cubic Fourier traces are rational here. Integrality
        // tests their relative sign, which an equality of paired norms misses.
        expect(
          r.expression(c).specialize(size).a.toRational().denominator,
          [r.label, c.projected.label, c.translation].join(':'),
        ).toBe(1n);
      }
      const v = labels.map((label) =>
        fourier(
          r,
          cols.filter((c) => c.projected.label === label),
          size,
        ),
      );
      expect(v[3]).toEqual(v[4]);
      const q2 = Value.of(q.pow(2));
      const q3 = Value.of(q.pow(3));
      const q4 = Value.of(q.pow(4));
      const q5 = Value.of(q.pow(5));
      // The two primitive signs on C2 x C2 select the two line
      // coefficients, one on the A5 chain and one on the A1 factor.
      const flip = [-1, 1][Number(form === 'twisted')];
      if (r.indices[0] === 0 && r.indices[3] === 1) {
        expect(v[1]).toEqual(q4.scale(flip).add(q5));
        expect(v[2]).toEqual(q2.scale(flip));
      } else if (r.indices[0] === 1 && r.indices[3] === 0) {
        expect(v[1]).toEqual(q4.scale(flip));
        expect(v[2]).toEqual(q2.scale(flip).add(q3));
      }
    }
  },
  60000,
);

it.each(branches)(
  'preserves the %s quadratic mark through the central rotation',
  (form, qMod3) => {
    const g = cubicE6Catalog({ form, qMod3, characteristic: 'odd' }, 'simply-connected');
    const pairs = g.classes.filter(
      (c) => c.domain.componentOrder === 3 && c.projected.involution !== undefined,
    );
    expect(pairs.length).toBeGreaterThan(0);
    for (const c of pairs) {
      expect(translateE6Class(c, 1)).toBe(c);
    }
  },
  60000,
);
