import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { determinantOneMinusVariable } from '../src/algebra/CharacteristicPolynomial.js';
import { lcm } from '../src/algebra/Rational.js';
import { e7HeckeReference, type E7ReferencePolynomial } from './fixtures/HeckeE7Reference.ts';

const source = e7HeckeReference();
const P = api.MultivariateLaurentPolynomial;

/** Apply the exact native sign-dual rule before evaluation; retain source padding. */
function descriptor(i: number, j: number): E7ReferencePolynomial {
  const row = source.nativeRows[i];
  if (row !== null) {
    return row[j];
  }
  const previous = source.nativeRows[i - 1];
  if (previous === null || previous === undefined) {
    throw new Error('Missing native dual seed');
  }
  const p = previous[j],
    length = source.classWords[j].length;
  const sign = length % 2 === 0 ? 1n : -1n;
  return {
    coefficients: [...p.coefficients].reverse().map((c) => String(sign * BigInt(c))),
    rootValuation: 2 * length + 2 - 2 * p.coefficients.length - p.rootValuation,
  };
}

/** Native evalpoly(q,c)*v^valuation, rather than the runtime homogenization pool. */
function nativeValue(
  p: E7ReferencePolynomial,
  q: api.MultivariateLaurentPolynomial,
  v: api.MultivariateLaurentPolynomial,
): api.MultivariateLaurentPolynomial {
  let result = P.of(0);
  for (let k = p.coefficients.length - 1; k >= 0; k--) {
    result = result.mul(q).add(BigInt(p.coefficients[k]));
  }
  if (result.isZero) {
    return result;
  }
  if (p.rootValuation % 2 === 0) {
    return result.mul(q.pow(p.rootValuation / 2));
  }
  return result.mul(v.pow(p.rootValuation));
}

function algebra(a: api.MultivariateInput, b: api.MultivariateInput): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('E', 7),
    Array.from({ length: 7 }, () => [a, b] as const),
  );
}

it('retains the exact native source, row labels, zero-word expansion and Schur ordering', () => {
  expect(source.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  expect(source.source.license).toBe('MIT');
  expect(source.source.method).toBe('literal-source-extraction');
  expect(source.source.sourceFiles[0]).toEqual({
    path: 'src/tbl/weyle7.jl',
    sha256: 'e04ff1dd10ad294e59900b685ac8a1630122d8d026b895164ea12a537a5c4f4e',
  });
  expect(source.nativeRows.filter((row) => row !== null)).toHaveLength(30);
  expect(source.nativeRows.filter((row) => row !== null).flat()).toHaveLength(1800);
  const table = api.heckeCharacterTable(algebra(1, -1));
  expect(table.rowLabels).toEqual(source.rowLabels);
  expect(table.columnLabels).toEqual(source.columnLabels);
  expect(table.classWords).toEqual(source.classWords);
  expect(table.classWords).toEqual(
    source.rawWords.map((word) => word.flatMap((s) => (s === 0 ? [6, 5, 4, 3, 2, 1, 0] : [s - 1]))),
  );
  expect(table.classSizes).toEqual(source.classSizes.map(BigInt));
  expect(
    table.rowParameters.map((p) =>
      p.family === 'E7' && p.kind === 'character' ? [p.degree, p.bInvariant] : null,
    ),
  ).toEqual(source.rowParameters);
  expect(
    table.columnParameters.map((p) => (p.family === 'E7' && p.kind === 'class' ? p.order : null)),
  ).toEqual(source.classOrders);
});

const x = P.variable('x'),
  y = P.variable('y');
it('evaluates all 3582 source entries over Q[q] and requires a root on precisely the other 18', () => {
  const q = P.variable('q');
  const table = api.heckeCharacterTable(algebra(q, -1));
  let rootEntries = 0;
  for (let i = 0; i < 60; i++) {
    for (let j = 0; j < 60; j++) {
      const p = descriptor(i, j);
      if (p.rootValuation % 2 !== 0 && p.coefficients.some((c) => BigInt(c) !== 0n)) {
        rootEntries++;
        expect(() => table.value(i, j)).toThrow(/rootParameter|splitting/);
      } else {
        expect(table.value(i, j).equals(nativeValue(p, q, P.of(0)))).toBe(true);
      }
    }
  }
  expect(rootEntries).toBe(18);
});

it.each([
  ['squared parameter', x.pow(2), P.of(-1), x],
  ['two ordered roots', x.pow(2), y.pow(2).neg(), x.mul(y)],
  ['normalized Laurent', x, x.pow(-1).neg(), P.of(1)],
  ['rational roots', x.pow(2).mul(2), y.pow(2).mul(new api.Rational(-1, 2)), x.mul(y)],
] as const)('compares all 3600 source traces in both root branches at %s', (_name, a, b, root) => {
  const q = a.mul(b.pow(-1)).neg();
  for (const r of [root, root.neg()]) {
    const table = api.heckeCharacterTable(algebra(a, b), { rootParameter: r });
    const v = r.mul(b.neg().pow(-1));
    for (let i = 0; i < 60; i++) {
      for (let j = 0; j < 60; j++) {
        const expected = nativeValue(descriptor(i, j), q, v).mul(
          b.neg().pow(source.classWords[j].length),
        );
        expect(table.value(i, j).equals(expected)).toBe(true);
      }
    }
  }
});

it('checks common-scale homogeneity while scaling the chosen root by the same factor', () => {
  const z = P.variable('z');
  const a = x.pow(2),
    b = y.pow(2).neg(),
    r = x.mul(y);
  const original = api.heckeCharacterTable(algebra(a, b), { rootParameter: r });
  const scaled = api.heckeCharacterTable(algebra(a.mul(z), b.mul(z)), { rootParameter: r.mul(z) });
  for (let i = 0; i < 60; i++) {
    for (let j = 0; j < 60; j++) {
      expect(
        scaled.value(i, j).equals(original.value(i, j).mul(z.pow(source.classWords[j].length))),
      ).toBe(true);
    }
  }
});

it.each([
  ['default q', P.variable('q'), P.of(-1)],
  ['two ordered roots', x.pow(2), y.pow(2).neg()],
  ['rational roots', x.pow(2).mul(2), y.pow(2).mul(new api.Rational(-1, 2))],
  ['reversed', P.of(-1), x.pow(2)],
  ['group', P.of(1), P.of(-1)],
  ['repeated', P.of(1), P.of(1)],
] as const)('compares all 60 native Schurs at %s without a splitting root', (_name, a, b) => {
  const table = api.heckeCharacterTable(algebra(a, b));
  const q = a.mul(b.pow(-1)).neg();
  for (const [i, p] of source.schurs.entries()) {
    let expected = P.of(0);
    for (let k = p.coefficients.length - 1; k >= 0; k--) {
      expected = expected.mul(q).add(BigInt(p.coefficients[k]));
    }
    expected = expected.mul(q.pow(p.valuation));
    expect(table.schurElement(i).equals(expected)).toBe(true);
  }
});

it('checks all exterior-power Weyl rows, class-word orders and reduced lengths without enumeration', () => {
  const W = new api.Coxeter('E', 7);
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
  const exteriorRows = [0, 3, 6, 13, 12, 7, 2, 1];
  for (const [j, word] of table.classWords.entries()) {
    const determinant = determinantOneMinusVariable(W.wordtomat(word));
    for (const [k, i] of exteriorRows.entries()) {
      const expected = determinant.coefficient(k) * (k % 2 === 0 ? 1n : -1n);
      expect(table.value(i, j).evaluate({}).toBigInt()).toBe(expected);
    }
    const permutation = W.wordtoperm(word),
      seen = new Set<number>();
    expect(W.permtoword(permutation)).toHaveLength(word.length);
    let order = 1n;
    for (let i = 0; i < permutation.length; i++) {
      if (seen.has(i)) {
        continue;
      }
      let point = i,
        length = 0n;
      do {
        seen.add(point);
        point = permutation[point];
        length++;
      } while (point !== i);
      order = lcm(order, length);
    }
    expect(order).toBe(BigInt(source.classOrders[j]));
  }
});

it('extends every trace to either zero-root boundary using source coefficients', () => {
  const firstZero = api.heckeCharacterTable(algebra(0, x));
  const secondZero = api.heckeCharacterTable(algebra(x, 0));
  for (let i = 0; i < 60; i++) {
    for (let j = 0; j < 60; j++) {
      const p = descriptor(i, j),
        length = source.classWords[j].length;
      let first = P.of(0),
        second = P.of(0);
      if (p.rootValuation === 0) {
        first = x
          .neg()
          .pow(length)
          .mul(BigInt(p.coefficients[0] ?? '0'));
      }
      if (p.rootValuation % 2 === 0) {
        const coefficient = BigInt(p.coefficients[length - p.rootValuation / 2] ?? '0');
        second = x.pow(length).mul(coefficient);
      }
      expect(firstZero.value(i, j).equals(first)).toBe(true);
      expect(secondZero.value(i, j).equals(second)).toBe(true);
    }
  }
});

it('satisfies the standard-trace identity at symbolic root v on the identity and four nontrivial words', () => {
  let poincare = new api.LaurentPolynomial([1n]);
  for (const d of [2, 6, 8, 10, 12, 14, 18]) {
    poincare = poincare.mul(new api.LaurentPolynomial(Array<bigint>(d).fill(1n)));
  }
  const v = P.variable('v'),
    q = v.pow(2);
  const table = api.heckeCharacterTable(algebra(q, -1), { rootParameter: v });
  function atQ(p: api.LaurentPolynomial, denominator: number): api.MultivariateLaurentPolynomial {
    let result = P.of(0);
    for (const [k, c] of p.coefficients.entries()) {
      result = result.add(q.pow(p.valuation + k).mul(new api.Rational(c, denominator)));
    }
    return result;
  }
  const genericDegrees = source.schurModels.map(([c], i) => {
    const p = source.schurs[i];
    const monic = new api.LaurentPolynomial(p.coefficients.map(BigInt), p.valuation).divExact(c);
    return atQ(poincare.divExact(monic), c);
  });
  for (const j of [0, 30, 31, 54, 59]) {
    const trace = genericDegrees.reduce((sum, d, i) => sum.add(d.mul(table.value(i, j))), P.of(0));
    expect(trace.equals(j === 0 ? atQ(poincare, 1) : P.of(0))).toBe(true);
  }
});
