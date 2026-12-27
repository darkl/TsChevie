import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  CyclotomicNumber as C,
  q,
  Rational,
  reeF4Catalog,
  type ReeF4CharacterExpression,
} from '../src/index.js';
import { genericReeF4 } from './fixtures/ReeF4Generic.ts';

const i = C.rootOfUnity(4);
const one = new Value([1]);
const Q = Value.of(q);
const r = new Value([C.rootOfUnity(8).add(C.rootOfUnity(8, -1))], 0.5);
const exact = (p: Value) => p.toCanonical(24);
function constant(x: ReeF4CharacterExpression) {
  let value = new Value([]);
  for (const { coefficient, theta } of x.terms) {
    expect(theta.numerator.every((row) => row.every((p) => p.isZero))).toBe(true);
    value = value.add(coefficient);
  }
  return value;
}

// GenericCharacterTables.jl uses generic label order. Only the unipotent
// indices need transporting. Four types are absent from its character list.
const pureRows = [0, 11, 8, 3, 2, 18, 19, 7, 10, 6, 13, 14, 16, 15, 5, 17, 20, 4, 12, 9, 1];
const pureColumns = [0, 1, 2, 17, 18, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
for (const mParity of [0, 1] as const) {
  it(`agrees coefficient by coefficient with the fixed restrictions in 2F4.${mParity + 1}`, () => {
    const G = reeF4Catalog({ mParity });
    const columns = [...pureColumns.map((j) => G.classes[j]), ...G.classes.slice(19)];
    const rows = [
      ...pureRows.map((j) => G.characters[j]),
      ...G.characters.slice(21).filter((f) => ![8, 10, 13, 14].includes(f.domain.type)),
    ];
    expect(rows.length).toBe(genericReeF4.length);
    for (const [j, row] of rows.entries()) {
      for (const [k, target] of genericReeF4[j].entries()) {
        expect(
          exact(constant(row.expression(columns[k]))),
          `Generic row ${j}, column ${k}`,
        ).toEqual(target);
      }
    }
  });

  it(`retains the branch-dependent cubic phase in the type 5 diagonal, parity ${mParity}`, () => {
    const G = reeF4Catalog({ mParity });
    const row = G.characterFamily(5, '1');
    const column = G.classFamily(5, 'regular:0');
    const x = row.expression(column);
    // t modulo 9 has period six. The theta factors, unlike the coefficients,
    // see the full period inside each parity branch.
    for (let m = mParity; m < 6; m += 2) {
      const t = 2 ** m;
      const phase = C.rootOfUnity(9, 4 * t - 1 + 2 * mParity);
      expect(exact(x.polynomialValue(2 * t * t))).toEqual(
        exact(new Value([phase.add(phase.conjugate()).neg()])),
      );
    }
    for (const j of [0, 1, 2]) {
      const c = G.classFamily(5, `regular:${j}`);
      expect(exact(G.almostValue(5, c))).toEqual(exact(Q.scale(C.rootOfUnity(3, j))));
      expect(exact(G.almostValue(17, c))).toEqual(exact(Q.scale(C.rootOfUnity(3, -j))));
    }
  });
}

it('orders the three Suzuki pairs by pure fusion and the B.11 differences', () => {
  const G = reeF4Catalog({ mParity: 1 });
  const factors = [Value.of(q.sub(1)), Q.add(one).add(r.scale(-1)), Q.add(one).add(r)];
  for (const [j, type] of ([2, 8, 10] as const).entries()) {
    const plus = G.characterFamily(type, '+');
    const minus = G.characterFamily(type, '-');
    const degree = r
      .shift(2)
      .scale(i)
      .mul(factors[(j + 1) % 3])
      .mul(factors[(j + 2) % 3]);
    const u11 = Q.scale(i.mul(2)).mul([one, one.add(r).scale(-1), r.add(one.scale(-1))][j]);
    const reg = r.scale(i.mul([1, -1, -1][j]));
    const values = [...Array.from({ length: 19 }, () => new Value([]))];
    for (const [k, value] of [
      [3, degree],
      [11, u11],
      [15, reg],
      [17, reg],
    ] as const) {
      values[k] = value;
      values[k + 1] = value.scale(-1);
    }
    for (const [k, target] of values.entries()) {
      const c = G.classes[pureColumns[k]];
      const mean = constant(plus.uniformExpression(c));
      const difference = target.scale(new Rational(1, 2));
      expect(exact(constant(plus.expression(c)))).toEqual(exact(mean.add(difference)));
      expect(exact(constant(minus.expression(c)))).toEqual(exact(mean.add(difference.scale(-1))));
    }
    const c = G.classFamily(type, '+');
    const slot = G.almostValue(14, c);
    expect(exact(slot)).toEqual(exact(r.scale(i.mul([0, 1, -1][j]))));
    const x = plus.expression(c);
    expect(() => x.polynomialValue(8, [0], [1])).toThrow();
    expect(() => x.specialize(2, [1], [1])).toThrow();
    // With the integral generators the basic pairing numerators are
    // 2(t+1), 2(t−1), −2(t+1). The normalizer adds inversion and ±Q.
    const a = [r.add(one.scale(2)), r.add(one.scale(-2)), r.add(one.scale(2)).scale(-1)][j];
    const powers = [one, one.scale(-1)];
    if (j !== 0) {
      powers.push(Q, Q.scale(-1));
    }
    const terms = x.terms.filter((t) => t.coefficient.coefficients.some((c) => !c.isRational));
    expect(terms.map((t) => exact(t.theta.numerator[0][0]))).toEqual(
      powers.map((b) => exact(a.mul(b))),
    );
    for (const term of terms) {
      expect(exact(term.theta.denominator)).toEqual(exact(factors[j]));
      expect(exact(term.coefficient)).toEqual(exact(r.scale(i.div(2))));
    }
  }
});

it('retains the rational Weyl sum on both square tori omitted from the character files', () => {
  const G = reeF4Catalog({ mParity: 0 });
  for (const type of [13, 14] as const) {
    const row = G.characterFamily(type, '1');
    const x = row.expression(G.classFamily(type));
    expect(x.terms).toHaveLength(96);
    expect(x.terms.every((t) => t.coefficient.coefficient(0).toBigInt() === 1n)).toBe(true);
    expect(
      x.terms.every((t) => t.theta.numerator.length === 2 && t.theta.numerator[0].length === 2),
    ).toBe(true);
    expect(exact(constant(row.expression(G.classFamily(1, 'F4'))))).toEqual(exact(one));
    expect(() => x.polynomialValue(8, [1, 2], [1, 2])).toThrow();
  }
});
