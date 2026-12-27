import { expect, it } from 'vitest';
import {
  CyclotomicNumber,
  LaurentPolynomial,
  q,
  Rational,
  splitG2Catalog,
  type G2CharacterExpression,
  type G2ParameterDomain,
  type SplitG2Field,
} from '../src/index.js';
import { g2CoxeterPowers } from './fixtures/G2Literature.ts';

function thetaPowers(
  expression: G2CharacterExpression,
  denominator: LaurentPolynomial,
  sign: number,
) {
  return expression.terms
    .map(({ theta, coefficient }) => {
      expect(coefficient.toRationalPolynomial().equals(sign)).toBe(true);
      const x = theta.numerator[0][0];
      if (!x.isZero) {
        expect(theta.denominator.equals(denominator)).toBe(true);
      }
      return String(x);
    })
    .sort();
}

// GenericCharacterTables.jl G2.111, rows X_1a', X_3 and X_6 in the pinned
// revision in G2Literature. Compare Weyl orbits, without naming a generator.
it('pairs the two independent parameters of cyclic tori and rank-one mixed classes', () => {
  const g = splitG2Catalog({ characteristic: 0, qMod3: 1 });
  const coxeter = g.characterFamily('T:G2', '1');
  const a2 = g.characterFamily('T:A2', '1');
  const c = g.classFamily('T:G2', '1');
  const d = g.classFamily('T:A2', '1');
  const powers = g2CoxeterPowers.map(
    (p) => new LaurentPolynomial(p.coefficients.map(BigInt), p.valuation),
  );
  expect(thetaPowers(coxeter.expression(c), q.pow(2).sub(q).add(1), 1)).toEqual(
    powers.map(String).sort(),
  );
  expect(thetaPowers(a2.expression(d), q.pow(2).add(q).add(1), 1)).toEqual(
    ['1', '-1', 'q', '-q', 'q + 1', '-q - 1'].sort(),
  );
  expect(coxeter.expression(d).terms).toHaveLength(0);

  for (const series of ['T:~A1', 'T:A1'] as const) {
    const row = g.characterFamily(series, '1');
    expect(thetaPowers(row.expression(g.classFamily(series, '1')), q.pow(2).sub(1), -1)).toEqual(
      ['1', '-1', 'q', '-q'].sort(),
    );
  }
  const mirror = g.characterFamily('long-split', '2');
  expect(thetaPowers(mirror.expression(g.classFamily('short-split', '2')), q.sub(1), 1)).toEqual(
    ['-2', '-1', '1', '2'].sort(),
  );
  expect(thetaPowers(mirror.expression(g.classFamily('long-split', '2')), q.sub(1), 1)).toEqual(
    ['-3', '0', '3'].sort(),
  );
  const reverse = g.characterFamily('long-nonsplit', '2');
  expect(
    thetaPowers(reverse.expression(g.classFamily('long-nonsplit', '2')), q.add(1), -1),
  ).toEqual(['-3', '0', '3'].sort());
});

// Form the actual G2.111 split-torus sum in simple-root coordinates.
// The six positive roots in these coordinates supply the mirror exclusions.
it('returns all twelve integral bilinear forms for the split torus', () => {
  const g = splitG2Catalog({ characteristic: 0, qMod3: 1 });
  const row = g.characterFamily('T:A0', '1');
  const c = g.classFamily('T:A0', '1');
  const e = row.expression(c);
  expect(e.terms).toHaveLength(12);
  const matrices = e.terms.map((t) => {
    expect(t.coefficient.toRationalPolynomial().equals(1)).toBe(true);
    expect(t.theta.denominator.equals(q.sub(1))).toBe(true);
    return t.theta.numerator.map((line) => line.map((x) => Number(x.coefficient(0))));
  });
  expect(matrices.map(String).sort()).toEqual(c.domain.actions.map(String).sort());
  expect(c.domain.exclusions).toEqual(g.group.roots.slice(0, 6));
  expect(row.domain.exclusions).toEqual(g.group.coroots.slice(0, 6));
  expect(() => e.specialize(13, [1, 2], [1, 1])).toThrow(/centralizer/);
  expect(() => e.specialize(13, [1, 3], [1, 1])).toThrow(/centralizer/);
  const value = e.specialize(13, [1, 4], [1, 1]);
  // Apply the first reflection independently on each side.
  expect(e.specialize(13, [3, 4], [1, 1]).a.equals(value.a)).toBe(true);
  expect(e.specialize(13, [1, 4], [11, 2]).a.equals(value.a)).toBe(true);
});

function key(point: readonly Rational[], domain: G2ParameterDomain) {
  const images = domain.actions.map((matrix) =>
    matrix
      .map((row) => {
        const r = point.reduce((sum, v, i) => sum.add(v.mul(row[i])), new Rational(0));
        const residue = ((r.numerator % r.denominator) + r.denominator) % r.denominator;
        return String(new Rational(residue, r.denominator));
      })
      .join(','),
  );
  return images.sort()[0];
}

// Test-only finite orbit enumeration from the public symbolic coordinate charts.
function representatives(domain: G2ParameterDomain, size: number) {
  const bounds = domain.moduli.map((m) => Number(m.evaluate(size).toBigInt()));
  const chosen = new Map<string, number[]>();
  function visit(v: number[]): void {
    if (v.length < bounds.length) {
      for (let i = 0; i < bounds[v.length]; i++) {
        visit([...v, i]);
      }
      return;
    }
    try {
      const image = key(domain.coordinates(size, v), domain);
      if (!chosen.has(image)) {
        chosen.set(image, v);
      }
    } catch (error) {
      if (!(error instanceof RangeError) || !error.message.includes('larger centralizer')) {
        throw error;
      }
    }
  }
  visit([]);
  expect(BigInt(chosen.size)).toBe(domain.multiplicity.evaluate(size).toBigInt());
  return [...chosen.values()];
}

function checkOrdinaryGram(field: SplitG2Field, size: number) {
  const g = splitG2Catalog(field);
  const columns = g.classes.flatMap((c) =>
    representatives(c.domain, size).map((j) => ({
      c,
      j,
      length: c.classSize.evaluate(size).toBigInt(),
    })),
  );
  const rows = g.characters.flatMap((r) =>
    representatives(r.domain, size).map((k) => {
      return columns.map(({ c, j }) => {
        const x = r.expression(c).specialize(size, k, j);
        expect(x.b.isZero).toBe(true);
        return x.a;
      });
    }),
  );
  const order = g.order.evaluate(size).toBigInt();
  expect(rows).toHaveLength(columns.length);
  for (const [i, row] of rows.entries()) {
    for (let j = 0; j <= i; j++) {
      const product = row.reduce(
        (sum, x, t) => sum.add(x.mul(rows[j][t].conjugate()).mul(columns[t].length)),
        CyclotomicNumber.of(0),
      );
      if (i === j) {
        expect(product.equals(order)).toBe(true);
      } else {
        expect(product.isZero).toBe(true);
      }
    }
  }
}

it('gives the full ordinary Gram matrix including the q=2,3 boundaries', () => {
  checkOrdinaryGram({ characteristic: 2, qMod3: 2 }, 2);
  checkOrdinaryGram({ characteristic: 3 }, 3);
  checkOrdinaryGram({ characteristic: 2, qMod3: 1 }, 4);
  checkOrdinaryGram({ characteristic: 0, qMod3: 2 }, 5);
});

it('checks the actual rational orbits of both domains against the symbolic multiplicities', () => {
  for (const [field, size] of [
    [{ characteristic: 0, qMod3: 1 }, 7],
    [{ characteristic: 2, qMod3: 2 }, 8],
  ] as const) {
    const g = splitG2Catalog(field);
    const domains = new Set([...g.characters, ...g.classes].map((f) => f.domain));
    for (const domain of domains) {
      representatives(domain, size);
    }
  }
});
