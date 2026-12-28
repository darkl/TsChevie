import { expect, it } from 'vitest';
import * as api from '../src/hecke/index.js';
import { Coxeter } from '../src/coxeter/index.js';
import { LaurentPolynomial } from '../src/algebra/LaurentPolynomial.js';
import { lcm, Rational } from '../src/algebra/Rational.js';
import { e8HeckeReference } from './fixtures/HeckeE8Reference.ts';
import type { HeckeReferencePolynomial } from './fixtures/HeckeSourceReference.ts';

type Polynomial = api.MultivariateLaurentPolynomial;
const P = api.MultivariateLaurentPolynomial;
const W = new Coxeter('E', 8);
const source = e8HeckeReference();
const x = P.variable('x'),
  y = P.variable('y');

function algebra(a: Polynomial, b: Polynomial): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    W,
    Array.from({ length: 8 }, () => [a, b] as const),
  );
}

function evalpoly(c: readonly string[], t: Polynomial): Polynomial {
  let value = P.of(0);
  for (let k = c.length - 1; k >= 0; k--) {
    value = value.mul(t).add(BigInt(c[k]));
  }
  return value;
}

/** Interpret the literal tuple with Julia's two different evaluation variables. */
function literal(p: HeckeReferencePolynomial, q: Polynomial, v: Polynomial): Polynomial {
  if (p.valuation < 0) {
    return evalpoly(p.coefficients, v).mul(v.pow(-p.valuation));
  }
  return evalpoly(p.coefficients, q).mul(q.pow(p.valuation));
}

/** Evaluate a missing row by reciprocal substitution in its preceding source
 * row. No exponent reversal, polynomial pool or homogeneous evaluator is used. */
function native(i: number, j: number, q: Polynomial, v: Polynomial): Polynomial {
  const row = source.nativeRows[i];
  if (row !== null) {
    return literal(row[j], q, v);
  }
  const previous = source.nativeRows[i - 1];
  if (previous === null || previous === undefined) {
    throw new Error('Missing sign-twist seed');
  }
  const p = previous[j];
  const inverseRoot = p.valuation < 0 ? v.pow(-1) : v;
  return literal(p, q.pow(-1), inverseRoot).mul(q.neg().pow(source.classWords[j].length));
}

it('keeps the pinned E8 metadata and the original literal and sign-twist positions', () => {
  expect(source.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  expect(source.source.method).toBe('literal-source-extraction');
  expect(source.source.origin).toBe('Jean Michel, March 1995');
  expect(source.source.license).toBe('MIT');
  expect(source.source.sourceFiles[0]).toEqual({
    path: 'src/tbl/weyle8.jl',
    sha256: '627f53eb31ce27911d7105f16ac8569902a1cfd1d9d468ddf55fbe6c6c869ce1',
  });
  expect(source.nativeRows.filter((r) => r === null)).toHaveLength(47);
  const tuples = source.nativeRows.filter((r) => r !== null).flat();
  expect(tuples).toHaveLength(7280);
  expect(tuples.filter((p) => p.valuation < 0)).toHaveLength(48);
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W));
  expect(table.rowLabels).toEqual(source.rowLabels);
  expect(table.columnLabels).toEqual(source.columnLabels);
  expect(table.classWords).toEqual(source.classWords);
  expect(table.classWords).toEqual(
    source.rawWords.map((word) =>
      word.flatMap((s) => (s === 0 ? [0, 1, 2, 3, 4, 5, 6, 7] : [s - 1])),
    ),
  );
  expect(table.classSizes).toEqual(source.classSizes.map(BigInt));
  expect(
    table.rowParameters.map((p) =>
      p.family === 'E8' && p.kind === 'character' ? [p.degree, p.bInvariant] : null,
    ),
  ).toEqual(source.rowParameters);
  expect(
    table.columnParameters.map((p) =>
      p.family === 'E8' && p.kind === 'class' ? [p.name, p.order] : null,
    ),
  ).toEqual(source.columnLabels.map((name, j) => [name, source.classOrders[j]]));
});

it.each([1, -1])(
  'checks every homogeneous trace on the generic splitting ring for root sign %i',
  { timeout: 30000 },
  (sign) => {
    // Independent x and y with a=x^2/y, b=-y, r=+/-x parameterize the splitting ring.
    const a = x.pow(2).mul(y.pow(-1)),
      b = y.neg(),
      r = x.mul(sign);
    const table = api.heckeCharacterTable(algebra(a, b), { rootParameter: r });
    const q = a.mul(y.pow(-1)),
      v = r.mul(y.pow(-1));
    const scales = source.classWords.map((word) => y.pow(word.length));
    for (const [i, row] of table.values.entries()) {
      for (const [j, value] of row.entries()) {
        const expected = native(i, j, q, v).mul(scales[j]);
        expect(value.equals(expected), 'trace ' + i + ',' + j).toBe(true);
      }
    }
  },
);

it(
  'admits exactly the 12448 invariant entries before adjoining the root',
  { timeout: 20000 },
  () => {
    const q = P.variable('q');
    const table = api.heckeCharacterTable(new api.HeckeAlgebra(W));
    const dependent: number[][] = [];
    for (const [i, row] of source.nativeRows.entries()) {
      const seed = row ?? source.nativeRows[i - 1];
      if (!seed) {
        throw new Error('Missing sign-twist seed');
      }
      for (const [j, p] of seed.entries()) {
        if (p.valuation < 0) {
          expect(p.coefficients.some((c, k) => c !== '0' && (k - p.valuation) % 2 === 1)).toBe(
            true,
          );
          dependent.push([i, j]);
          expect(() => table.value(i, j)).toThrow(/rootParameter/);
        } else {
          expect(table.value(i, j).equals(native(i, j, q, P.of(0)))).toBe(true);
        }
      }
    }
    expect(dependent).toHaveLength(96);
    expect([...new Set(dependent.map(([i]) => i))]).toEqual([61, 62, 104, 105]);
    expect(new Set(dependent.map(([, j]) => j)).size).toBe(24);
  },
);

it('specializes every homogeneous trace at both zero-root boundaries', { timeout: 15000 }, () => {
  const first = api.heckeCharacterTable(algebra(P.of(0), x));
  const second = api.heckeCharacterTable(algebra(x, P.of(0)));
  for (const [i, row] of source.nativeRows.entries()) {
    const seed = row ?? source.nativeRows[i - 1];
    if (!seed) {
      throw new Error('Missing sign-twist seed');
    }
    for (const [j, p] of seed.entries()) {
      const l = source.classWords[j].length;
      const lo = p.valuation < 0 ? -p.valuation : 2 * p.valuation;
      const step = p.valuation < 0 ? 1 : 2;
      function coefficient(k: number): bigint {
        const power = row === null ? 2 * l - k : k;
        const sign = row === null && l % 2 !== 0 ? -1n : 1n;
        return sign * BigInt(p.coefficients[(power - lo) / step] ?? '0');
      }
      expect(first.value(i, j).equals(x.neg().pow(l).mul(coefficient(0)))).toBe(true);
      expect(second.value(i, j).equals(x.pow(l).mul(coefficient(2 * l)))).toBe(true);
    }
  }
  expect(() => first.schurElement(0)).toThrow(/Laurent-monomial/);
  expect(() => second.schurElements).toThrow(/Laurent-monomial/);
});

it.each([
  ['formal q', P.variable('q'), P.of(-1)],
  ['scaled Laurent roots', x.mul(3), y.mul(new Rational(-1, 2))],
  ['repeated roots', P.of(1), P.of(1)],
] as const)('checks all aligned scalar and cyclotomic Schur products at %s', (_label, a, b) => {
  const q = a.neg().mul(b.pow(-1));
  const schurs = api.schurElements(algebra(a, b));
  expect(schurs).toHaveLength(112);
  for (const [i, p] of source.schurs.entries()) {
    expect(schurs[i].equals(evalpoly(p.coefficients, q).mul(q.pow(p.valuation)))).toBe(true);
  }
});

/** Read an integral Laurent polynomial from actual public coefficients in v. */
function univariate(value: Polynomial): LaurentPolynomial {
  const terms = value.toCanonical(['v']);
  if (terms.length === 0) {
    return LaurentPolynomial.of(0);
  }
  const start = terms[0][0][0],
    end = terms[terms.length - 1][0][0];
  const c = Array<bigint>(end - start + 1).fill(0n);
  for (const [[k], scalar] of terms) {
    c[k - start] = BigInt(scalar);
  }
  return new LaurentPolynomial(c, start);
}

it('recovers the standard trace symbolically on all 112 word lifts', { timeout: 25000 }, () => {
  const v = P.variable('v');
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W, v.pow(2)), { rootParameter: v });
  // Multiply the trace identity by P_W(v^2) and the lcm of Schur leading
  // coefficients, so polynomial division and every coefficient are integral.
  const schurs = table.schurElements.map(univariate);
  const multiplier = schurs.reduce((m, s) => lcm(m, s.coefficients[s.coefficients.length - 1]), 1n);
  const common = W.degrees.reduce(
    (p, d) =>
      p.mul(
        new LaurentPolynomial(Array.from({ length: 2 * d - 1 }, (_, k) => (k % 2 === 0 ? 1n : 0n))),
      ),
    LaurentPolynomial.of(multiplier),
  );
  const weights = schurs.map((s) => common.divExact(s));
  for (let j = 0; j < 112; j++) {
    const trace = weights.reduce(
      (p, d, i) => p.add(d.mul(univariate(table.value(i, j)))),
      LaurentPolynomial.of(0),
    );
    expect(trace.equals(j === 0 ? common : 0)).toBe(true);
  }
});
