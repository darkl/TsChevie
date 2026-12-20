import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { so8MinusColumnReference, so8MinusMarkedColumns } from './fixtures/SO8MinusColumns.ts';
import { digits, primitiveField, type FixtureField } from './fixtures/finite-field/FiniteField.ts';
import { determinant, identity, product } from './fixtures/finite-field/MatrixClasses.ts';

function transpose(M: readonly (readonly number[])[]) {
  return M[0].map((_, j) => M.map((r) => r[j]));
}
function add(
  A: readonly (readonly number[])[],
  B: readonly (readonly number[])[],
  F: FixtureField,
) {
  return A.map((row, i) => row.map((x, j) => F.add(x, B[i][j])));
}
function act(M: readonly (readonly number[])[], v: readonly number[], F: FixtureField) {
  return M.map((row) => row.reduce((s, x, i) => F.add(s, F.mul(x, v[i])), 0));
}
function norm(B: readonly (readonly number[])[], v: readonly number[], F: FixtureField) {
  const Bv = act(B, v, F);
  return v.reduce((s, x, i) => F.add(s, F.mul(x, Bv[i])), 0);
}
function eta(x: number, F: FixtureField): 1 | -1 {
  if (x === 0) throw new Error('A primitive determinant must be nonzero');
  return F.pow(x, (F.size - 1) / 2) === 1 ? 1 : -1;
}
function* projectivePoints(d: number, F: FixtureField): Generator<number[], void, undefined> {
  for (let pivot = 0; pivot < d; pivot++) {
    for (let n = 0; n < F.size ** (d - pivot - 1); n++) {
      yield [...Array<number>(pivot).fill(0), 1, ...digits(n, F.size, d - pivot - 1)];
    }
  }
}
function model(b: number, c: number, F: FixtureField) {
  const B = Array.from({ length: 8 }, () => Array<number>(8).fill(0));
  const X = Array.from({ length: 8 }, () => Array<number>(8).fill(0));
  for (const [start, scale] of [
    [0, 1],
    [3, b],
  ]) {
    B[start][start + 2] = B[start + 2][start] = scale;
    B[start + 1][start + 1] = F.neg(scale);
    X[start][start + 1] = X[start + 1][start + 2] = 1;
  }
  B[6][6] = 1;
  B[7][7] = c;
  const X2 = product(X, X, F);
  const u = add(
    add(identity(8), X, F),
    X2.map((r) => r.map((x) => F.mul(x, F.inverse(2)))),
    F,
  );
  return { B, X, X2, u };
}
function integral(p: a.ValuePolynomial): a.LaurentPolynomial {
  if (p instanceof a.RationalLaurentPolynomial) {
    expect(p.denominator).toBe(1n);
    return p.numerator;
  }
  return p;
}
function pointExpression(label: string) {
  const G = a.rootdatum('so-', 8);
  const H = a.harishChandraInduction(G, [0, 1, 2]);
  const trivial = H.sourceCharacters.findIndex((c) => c.degree.equals(1));
  if (trivial < 0) throw new Error('Missing trivial Levi row');
  const weights = H.scalar[trivial];
  const characters = a.unipotentCharacters(G).characters;
  const info = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
    primary: [],
    plusOne: { rank: 4, form: 'nonsplit', unipotentLabel: label },
  });
  let value = a.q.mul(0),
    degree = a.q.mul(0);
  for (const [i, multiplicity] of weights.entries()) {
    if (multiplicity === 0n) continue;
    const characterIndex = characters.findIndex((c) => c.name === H.targetCharacters[i].name);
    if (characterIndex < 0) throw new Error('Missing native parabolic constituent');
    const expression = a.orthogonalCharacterExpression(
      G,
      { factors: [], residual: { rank: 4, form: 'nonsplit', characterIndex } },
      info.parameter,
    );
    degree = degree.add(integral(expression.degree).mul(multiplicity));
    for (const term of expression.terms) {
      expect(term.theta.argument).toEqual([]);
      expect(term.quadraticMinusOne).toBeUndefined();
      value = value.add(integral(term.coefficient).mul(multiplicity));
    }
  }
  return { value, degree, info };
}

it('checks the two exact symbolic line-action values via the public parabolic and ordinary APIs', () => {
  for (const selected of so8MinusMarkedColumns) {
    const expression = pointExpression(selected.native);
    expect(expression.info.plusOne?.partition).toEqual([3, 3, 1, 1]);
    expect(expression.value.toJSON()).toEqual(
      new a.LaurentPolynomial(selected.polynomial).toJSON(),
    );
    expect(expression.degree.equals(a.q.pow(4).add(1).mul(a.q.pow(2).add(a.q).add(1)))).toBe(true);
    expect(expression.degree.evaluate(3).toBigInt()).toBe(
      BigInt(so8MinusColumnReference.pointDegree),
    );
    // Equal centralizers certify the quotient normalization, but do not order these columns.
    expect(expression.info.centralizerOrderPolynomial.evaluate(3).toBigInt()).toBe(
      2n * BigInt(selected.centralizer),
    );
    expect(expression.value.evaluate(3).toBigInt()).toBe(BigInt(selected.fixedLines));
  }
});

it('anchors CTblLib 3F and 3G with the supplied F3 Gram matrices before comparing any rows', () => {
  const F = primitiveField(3, 1),
    epsilon = F.generator;
  for (const selected of so8MinusMarkedColumns) {
    const [b, c] = selected.determinantSigns.map((s) => (s === 1 ? 1 : epsilon));
    expect([eta(b, F), eta(c, F)]).toEqual(selected.determinantSigns);
    expect([eta(F.neg(b), F), eta(F.neg(c), F)]).toEqual(selected.wittSigns);
    const { B, X, X2, u } = model(b, c, F);
    expect(eta(determinant(B, F), F)).toBe(-1);
    expect(determinant(u, F)).toBe(1);
    expect(product(product(transpose(u), B, F), u, F)).toEqual(B);
    expect(add(product(transpose(X), B, F), product(B, X, F), F)).toEqual(
      Array.from({ length: 8 }, () => Array<number>(8).fill(0)),
    );
    expect(product(X2, X, F)).toEqual(Array.from({ length: 8 }, () => Array<number>(8).fill(0)));
    expect(product(product(u, u, F), u, F)).toEqual(identity(8));
    expect(u).not.toEqual(identity(8));
    let all = 0,
      fixed = 0;
    for (const v of projectivePoints(8, F)) {
      if (norm(B, v, F) !== 0) continue;
      all++;
      if (act(u, v, F).every((x, i) => x === v[i])) fixed++;
    }
    expect(all).toBe(so8MinusColumnReference.pointDegree);
    expect(fixed).toBe(selected.fixedLines);
    // The geometric count orders the named columns; it is not an unordered row comparison.
    expect(pointExpression(selected.native).value.evaluate(3).toBigInt()).toBe(BigInt(fixed));
  }
});

it('keeps determinant signs separate from Witt signs over odd extensions and q=1 mod 4', () => {
  for (const [p, f] of [
    [5, 1],
    [3, 2],
  ]) {
    const F = primitiveField(p, f),
      q = F.size,
      delta = eta(F.neg(1), F);
    for (const selected of so8MinusMarkedColumns) {
      const [b, c] = selected.wittSigns.map((s) => (s * delta === 1 ? 1 : F.generator));
      expect([eta(F.neg(b), F), eta(F.neg(c), F)]).toEqual(selected.wittSigns);
      const { B, u } = model(b, c, F);
      expect(eta(determinant(B, F), F)).toBe(-1);
      expect(product(product(transpose(u), B, F), u, F)).toEqual(B);
      let fixed = 0;
      for (const coordinates of projectivePoints(4, F)) {
        const v = [coordinates[0], 0, 0, coordinates[1], 0, 0, coordinates[2], coordinates[3]];
        expect(act(u, v, F)).toEqual(v);
        if (norm(B, v, F) === 0) fixed++;
      }
      expect(fixed).toBe(q + 1 + q * q * (1 + eta(F.neg(c), F)));
      expect(new a.LaurentPolynomial(selected.polynomial).evaluate(q).toBigInt()).toBe(
        BigInt(fixed),
      );
    }
  }
});
