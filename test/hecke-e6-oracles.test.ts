import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { determinantOneMinusVariable } from '../src/algebra/CharacteristicPolynomial.js';
import { lcm } from '../src/algebra/Rational.js';
import { e6HeckeReference, type E6ReferencePolynomial } from './fixtures/HeckeE6Reference.ts';

const reference = e6HeckeReference();
const P = api.MultivariateLaurentPolynomial;

/** Horner evaluation of the unpooled source Pol descriptors. */
function evaluate(
  p: E6ReferencePolynomial,
  x: api.MultivariateLaurentPolynomial,
): api.MultivariateLaurentPolynomial {
  let result = P.of(0);
  for (let i = p.coefficients.length - 1; i >= 0; i--) {
    result = result.mul(x).add(BigInt(p.coefficients[i]));
  }
  return result.mul(x.pow(p.valuation));
}

function algebra(a: api.MultivariateInput, b: api.MultivariateInput): api.HeckeAlgebra {
  return new api.HeckeAlgebra(
    new api.Coxeter('E', 6),
    Array.from({ length: 6 }, () => [a, b] as const),
  );
}

it('retains the exact source pin, literal extraction provenance and all metadata', () => {
  expect(reference.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  expect(reference.source.method).toBe('literal-source-extraction');
  expect(reference.source.license).toBe('MIT');
  expect(reference.source.sourceFiles[0]).toEqual({
    path: 'src/tbl/weyle6.jl',
    sha256: 'c8296e8aea6f67e6e3d0314f1fa5072eb3ac51c5ade9b08dfdaa09080626afab',
  });
  const table = api.heckeCharacterTable(algebra(1, -1));
  expect(table.rowLabels).toEqual(reference.rowLabels);
  expect(table.columnLabels).toEqual(reference.columnLabels);
  expect(
    table.rowParameters.map((p) =>
      p.family === 'E6' && p.kind === 'character' ? [p.degree, p.bInvariant] : null,
    ),
  ).toEqual(reference.rowParameters);
  expect(table.classWords).toEqual(reference.classWords);
  expect(table.classSizes).toEqual(reference.classSizes.map(BigInt));
  expect(
    table.columnParameters.map((p) => (p.family === 'E6' && p.kind === 'class' ? p.order : null)),
  ).toEqual(reference.classOrders);
  expect(reference.normalized.flat()).toHaveLength(625);
  expect(reference.schurs).toHaveLength(25);
});

it.each([
  ['q', P.variable('q'), P.of(-1)],
  ['two ordered roots', P.variable('a'), P.variable('b')],
  ['normalized Laurent roots', P.variable('v'), P.variable('v').pow(-1).neg()],
  [
    'rational Laurent roots',
    P.variable('q').mul(new api.Rational(1, 2)),
    P.of(new api.Rational(-1, 3)),
  ],
  ['nonmonomial first root', P.variable('a').add(1), P.of(-1)],
] as const)('matches all 625 source polynomials and exact homogeneity with %s', (_name, a, b) => {
  const table = api.heckeCharacterTable(algebra(a, b));
  const ratio = a.mul(b.pow(-1)).neg();
  for (const [i, row] of reference.normalized.entries()) {
    for (const [j, p] of row.entries()) {
      const expected = evaluate(p, ratio).mul(b.neg().pow(reference.classWords[j].length));
      expect(table.value(i, j).toCanonical(table.value(i, j).variables)).toEqual(
        expected.toCanonical(table.value(i, j).variables),
      );
    }
  }
});

it.each([
  ['default', P.variable('q'), P.of(-1)],
  ['ordered roots', P.variable('a'), P.variable('b')],
  ['Laurent', P.variable('v'), P.variable('v').pow(-1).neg()],
  ['rational', P.variable('q').mul(new api.Rational(2, 3)), P.of(new api.Rational(-3, 2))],
  ['reversed', P.of(-1), P.variable('q')],
  ['group', P.of(1), P.of(-1)],
  ['singular', P.of(1), P.of(1)],
] as const)('matches all 25 expanded native Schurs at %s', (_name, a, b) => {
  const table = api.heckeCharacterTable(algebra(a, b));
  const ratio = a.mul(b.pow(-1)).neg();
  for (const [i, p] of reference.schurs.entries()) {
    expect(table.schurElement(i).equals(evaluate(p, ratio))).toBe(true);
  }
});

it('matches every column of the reflection exterior powers in the group specialization', () => {
  const W = new api.Coxeter('E', 6);
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(W, 1));
  const exteriorRows = [0, 3, 6, 5, 7, 4, 1];
  for (const [j, word] of table.classWords.entries()) {
    const matrix = W.wordtomat(word);
    const determinant = determinantOneMinusVariable(matrix);
    for (const [k, row] of exteriorRows.entries()) {
      const expected = determinant.coefficient(k) * (k % 2 === 0 ? 1n : -1n);
      expect(table.value(row, j).evaluate({}).toBigInt()).toBe(expected);
    }
    expect(W.permtoword(W.wordtoperm(word))).toHaveLength(word.length);
    const permutation = W.wordtoperm(word);
    const visited = new Set<number>();
    let order = 1n;
    for (let k = 0; k < permutation.length; k++) {
      if (visited.has(k)) {
        continue;
      }
      let point = k;
      let length = 0n;
      do {
        visited.add(point);
        point = permutation[point];
        length++;
      } while (point !== k);
      order = lcm(order, length);
    }
    expect(order).toBe(BigInt(reference.classOrders[j]));
  }
});

it('satisfies the standard-trace identity on every native class word symbolically', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('E', 6)));
  let poincare = new api.LaurentPolynomial([1n]);
  for (const d of [2, 5, 6, 8, 9, 12]) {
    poincare = poincare.mul(new api.LaurentPolynomial(Array<bigint>(d).fill(1n)));
  }
  const genericDegrees = reference.schurModels.map(([c], i) => {
    const p = reference.schurs[i];
    const monic = new api.LaurentPolynomial(p.coefficients.map(BigInt), p.valuation).divExact(c);
    const degree = poincare.divExact(monic);
    let result = P.of(0);
    for (const [k, coefficient] of degree.coefficients.entries()) {
      result = result.add(
        P.variable('q')
          .pow(degree.valuation + k)
          .mul(new api.Rational(coefficient, c)),
      );
    }
    return result;
  });
  const target = P.of(0).add(
    evaluate(
      { coefficients: poincare.coefficients.map(String), valuation: poincare.valuation },
      P.variable('q'),
    ),
  );
  for (const [j, word] of table.classWords.entries()) {
    const sum = genericDegrees.reduce(
      (value, d, i) => value.add(d.mul(table.value(i, j))),
      P.of(0),
    );
    expect(sum.equals(word.length === 0 ? target : P.of(0))).toBe(true);
  }
});

it('checks every trace at either zero root by the boundary coefficients of the source', () => {
  const x = P.variable('x');
  const atFirstZero = api.heckeCharacterTable(algebra(0, x));
  const atSecondZero = api.heckeCharacterTable(algebra(x, 0));
  for (const [i, row] of reference.normalized.entries()) {
    for (const [j, p] of row.entries()) {
      const length = reference.classWords[j].length;
      const initial = p.valuation === 0 ? BigInt(p.coefficients[0] ?? '0') : 0n;
      const final = BigInt(p.coefficients[length - p.valuation] ?? '0');
      expect(atFirstZero.value(i, j).equals(x.neg().pow(length).mul(initial))).toBe(true);
      expect(atSecondZero.value(i, j).equals(x.pow(length).mul(final))).toBe(true);
    }
  }
});

it('substitutes two polynomial roots into the exact homogeneous matrix', () => {
  const formal = api.heckeCharacterTable(algebra(P.variable('a'), P.variable('b')));
  const x = P.variable('x');
  const a = x.add(1);
  const b = x.sub(1);
  const table = api.heckeCharacterTable(algebra(a, b));
  expect(() => table.schurElements).toThrow(/nonzero Laurent-monomial/);
  for (const [i, row] of formal.values.entries()) {
    for (const [j, polynomial] of row.entries()) {
      let expected = P.of(0);
      for (const { coefficient, powers } of polynomial.terms) {
        expect(powers.reduce((n, [, k]) => n + k, 0)).toBe(reference.classWords[j].length);
        let term = P.of(coefficient);
        for (const [name, exponent] of powers) {
          term = term.mul((name === 'a' ? a : b).pow(exponent));
        }
        expected = expected.add(term);
      }
      expect(table.value(i, j).equals(expected)).toBe(true);
    }
  }
});
