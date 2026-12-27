import { expect, it } from 'vitest';
import {
  cubicE6Catalog,
  CyclotomicNumber as Cyc,
  CyclotomicHalfPolynomial as Value,
  q,
  Rational,
} from '../src/index.js';
import { active, pureGreen } from '../src/unipotent/class-functions/irreducible/e6/cubic/Green.js';

it.each(['odd', 'even'] as const)(
  'uses the rational weights of %s pure supports in the cubic Green Gram matrix',
  (characteristic) => {
    const q2 = q.pow(2).sub(1);
    const orders = [
      q22(),
      q.pow(22).mul(q2),
      q.pow(12).mul(q2),
      q.pow(12).mul(2),
      q.pow(12).mul(2),
      q.pow(8),
      q.pow(6).mul(2),
      q.pow(6).mul(2),
    ];
    if (characteristic === 'odd') {
      orders.splice(6, 2, q.pow(6));
    }
    function q22() {
      return q.pow(22).mul(q2).mul(q.pow(6).sub(1));
    }
    const common = q22().mul(2);
    const plane = [
      q.sub(1).pow(2),
      q.add(1).pow(2),
      q2,
      q2,
      q.pow(2).add(q).add(1),
      q.pow(2).sub(q).add(1),
    ];
    for (const [i, Z] of plane.entries()) {
      for (let j = 0; j <= i; j++) {
        const inner = active(characteristic).reduce(
          (s, u, k) =>
            s.add(
              common
                .divExact(orders[k])
                .mul(pureGreen(i, u, characteristic))
                .mul(pureGreen(j, u, characteristic)),
            ),
          q.mul(0),
        );
        expect(inner.mul(Z)).toEqual(common.mul([12, 12, 4, 4, 6, 6][i] * Number(i === j)));
      }
    }
  },
);

it.each([
  ['split', 1, 1],
  ['twisted', 2, -1],
] as const)(
  'includes the two central coordinates in the %s rank-seven pairing',
  (form, qMod3, delta) => {
    const g = cubicE6Catalog({ form, qMod3 }, 'regular');
    const N = q.sub(delta);
    const c = g.classes.find(
      (c) => c.domain.type === 'D5' && c.projected.label === '82(11)' && c.residue === 1,
    )!;
    const e = 1;
    // D5 line: (K^-1)11=4/3, and the other Weyl position has entry
    // -2/3. The central term is (-e+3k)(δ+3l)/(3N).
    const block = { split: [10, 11, 14, 18], twisted: [5, 7, 12, 19] }[form];
    let aligned = new Value([]),
      opposite = new Value([]);
    for (const [i, index] of block.entries()) {
      const r = g.characters.find(
        (r) => r.domain.type === 'D5' && r.indices[0] === index && r.centralExponent === e,
      )!;
      for (const { theta, coefficient } of r.expression(c).terms) {
        const n = theta.numerator,
          d = theta.denominator;
        expect(n[2][2].mul(N)).toEqual(d.mul(3));
        expect(n[0][2].mul(N)).toEqual(d.mul(-1));
        expect(n[2][0].mul(N)).toEqual(d.mul(delta));
        expect(n[0][0].mul(N).mul(3)).toEqual(d.mul(-delta));
        const term = coefficient.scale(new Rational(-delta * (-1) ** i, 2));
        if (
          n[1][1]
            .mul(N)
            .mul(3)
            .equals(d.mul(4 * delta))
        ) {
          aligned = aligned.add(term);
        } else {
          expect(n[1][1].mul(N).mul(3)).toEqual(d.mul(-2 * delta));
          opposite = opposite.add(term);
        }
      }
    }
    expect(aligned.toRationalPolynomial().equals(q.pow(2))).toBe(true);
    expect(opposite.toRationalPolynomial().equals(q.pow(2))).toBe(true);
    const x = g.characters.find(
      (r) =>
        r.domain.type === 'D4' &&
        r.domain.armOrder === 3 &&
        r.domain.componentOrder === 3 &&
        r.centralExponent === 1 &&
        r.indices[0] === 0,
    )!;
    const z = g.classes.find((c) => c.projected.label === 'u0')!;
    const id = x.expression(z);
    const size = { split: 4, twisted: 2 }[form];
    expect(id.polynomialValue(size, [0], [-1])).toEqual(
      Value.of(x.degree).scale(Cyc.rootOfUnity(3)),
    );
    expect(() => id.polynomialValue(size, [0], [])).toThrow(/coordinates/);
    expect(() =>
      x.expression(z, { characterChart: 1 - x.defaultChart }).specialize(size, [0], [0]),
    ).toThrow(/sector/);
    const isolated = g.classes.find((c) => c.projected.determinant === 1 && c.residue === 1)!;
    const central = g.characters.find((r) => r.label === 'χ29' && r.domain.type === 'E6')!;
    const value = central.expression(isolated).polynomialValue(size, [0], [0]);
    const twist = central.expression(isolated).polynomialValue(size, [1], [0]);
    expect(twist).toEqual(value.scale(Cyc.rootOfUnity(3, delta)));
  },
  60000,
);

it.each([
  ['split', 2, 8, 7],
  ['twisted', 1, 4, 5],
] as const)('is a direct product in the coprime %s branch', (form, qMod3, size, N) => {
  const field = { form, qMod3 };
  const g = cubicE6Catalog(field, 'regular');
  const r = g.characters.find((r) => r.label === 'χ29')!;
  const c = g.classes.find((c) => c.projected.determinant === 2)!;
  const base = cubicE6Catalog(field, 'simple');
  const direct = base.characters
    .find((t) => t.label === 'χ29')!
    .expression(base.classes.find((t) => t.projected.determinant === 2)!);
  expect(r.expression(c).polynomialValue(size, [2], [1])).toEqual(
    direct.polynomialValue(size).scale(Cyc.rootOfUnity(N, 2)),
  );
  expect(() => r.expression(base.classes[0])).toThrow(/same group/);
});

it.each([
  ['split', 1, 16],
  ['twisted', 2, 8],
] as const)(
  'keeps the A1³ cycles and both residual centre-line signs in %s E6',
  (form, qMod3, size) => {
    const g = cubicE6Catalog({ form, qMod3 }, 'simply-connected');
    const pure = g.classes.filter((c) => c.projected.label === 'u26' && c.lift === 0);
    const rows = g.characters.filter((r) => r.constituent === 0 && r.domain.type === 'A1+A1+A1');
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      const get = (k: number) => r.expression(pure[k]).terms[0]?.coefficient ?? new Value([]);
      const difference = get(0).add(get(1).scale(-1));
      // Only the trivial local label survives averaging q² over the
      // diagonal C2. Its rank sign includes the Frobenius cycle.
      if (r.label.split(',')[0] === '11') {
        expect(difference.isZero).toBe(true);
      } else {
        expect(difference.mul(difference).toRationalPolynomial().equals(q.pow(4))).toBe(true);
      }
    }
    // The split D4 trivial label has all six coefficients +1. The two
    // A5 line actions average to q^4 on 33, and averaging the unused
    // A1 torus gives the trivial character at either unipotent class.
    const r = g.characters.find(
      (r) =>
        r.domain.type === 'D4' &&
        r.domain.armOrder === 1 &&
        r.indices[0] === 12 &&
        r.constituent === 0,
    )!;
    const cols = g.classes.filter(
      (c) => ['A1+A2+A2', 'A5'].includes(c.domain.type) && c.translation === 0 && c.lift === 0,
    );
    expect(cols).toHaveLength(8);
    for (const c of cols) {
      const mate = g.classes.find(
        (v) => v.projected === c.projected && v.lift === 0 && v.translation === 1,
      )!;
      const a = r.expression(c).polynomialValue(size, [], [1]);
      const b = r.expression(mate).polynomialValue(size, [], [1]);
      let expected = q.pow(2);
      if (c.projected.label === '33') {
        expected = q.pow(4);
      }
      expect(a.add(b.scale(-1)), c.domain.id + ' ' + c.projected.label).toEqual(Value.of(expected));
    }
  },
  60000,
);
