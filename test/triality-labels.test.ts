import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { trialityA2EvenLabels, trialityA2OddLabels } from './fixtures/TrialityA2SeriesOracle.ts';
import { trialityEvenToralColumn, trialityOddToralColumn } from './fixtures/TrialityToralOracle.ts';
import { nonsplitToralRegularArguments } from './fixtures/TrialityNonsplitToralOracle.ts';
import {
  addCoefficient,
  polynomialResidue,
  twoParameterPowers,
} from './fixtures/TrialityOracleArithmetic.ts';

// GenericCharacterTables.jl 7b4e6e01d00786141c33dd44b4b195c7f937d322,
// 3D4.0, 3D4.11 and 3D4.13. Both axes start at [1,0], independently.
const rows = [
  'phi1,0',
  "phi1,3'",
  'phi2,2',
  'phi2,1',
  '^3D4[-1]',
  '^3D4[1]',
  "phi1,3''",
  'phi1,6',
] as const;
const G = a.rootdatum('3D4');
const sc = a.rootdatum('3D4sc');
const { q } = a;

it('orders every unipotent row and column by the named generic coefficients, including u6 and u7', () => {
  const one = a.LaurentPolynomial.of(1);
  const p = q.pow(4).sub(q.pow(2)).add(1);
  const c = q.pow(3);
  const half = (x: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(x, 2);
  const plus = half(c.mul(q.add(1)));
  const minus = half(c.mul(one.sub(q)));
  // Common columns u0..u5. Each row starts with its degree.
  const common = [
    [1, 1, 1, 1, 1, 1],
    [q.mul(p), q.sub(c), q, q.add(q.pow(2)), q.sub(q.pow(2)), q],
    [half(c.mul(q.add(1).pow(2)).mul(p)), half(c.mul(q.mul(2).add(1).sub(c))), plus, 0, c, 0],
    [half(c.mul(c.add(1).pow(2))), half(c.mul(c.add(1))), plus, c, 0, 0],
    [half(c.mul(c.sub(1).pow(2))), half(c.mul(one.sub(c))), minus, 0, c, 0],
    [half(c.mul(q.sub(1).pow(2)).mul(p)), half(c.mul(c.sub(q.mul(2)).add(1))), minus, c, 0, 0],
    [q.pow(7).mul(p), q.pow(7), 0, 0, 0, 0],
    [q.pow(12), 0, 0, 0, 0, 0],
  ] as const;
  const signs = [0, 0, -1, 1, 1, -1, 0, 0];
  for (const characteristic of [2, 3, 5]) {
    const table = a.unipotentValues(a.unipotentClasses(G, characteristic));
    const even = characteristic === 2;
    const columns = even ? trialityA2EvenLabels : trialityA2OddLabels;
    const oracle = even ? trialityEvenToralColumn : trialityOddToralColumn;
    expect(oracle.map(({ native, published }) => [native, published])).toEqual(
      columns.map((name, j) => [name, [`u_${j}`]]),
    );
    for (const [i, name] of rows.entries()) {
      const values = table.scalar[table.rowNames.indexOf(name)];
      const v = q.pow(2).mul(signs[i]);
      const regular = even ? (i === 0 ? [1, 1] : [half(v), half(v.neg())]) : [i === 0 ? 1 : 0];
      const expected = [...common[i], ...regular];
      for (const [j, label] of columns.entries()) {
        const entry = expected[j];
        const value =
          entry instanceof a.RationalLaurentPolynomial
            ? entry
            : new a.RationalLaurentPolynomial(entry);
        expect(value.equals(values[table.columnNames.indexOf(label)]), `${name} at ${label}`).toBe(
          true,
        );
      }
    }
  }
});

it('exhausts the nonprincipal almost-character norm on two independent marked columns in either characteristic', () => {
  // In charinfo order, A = (chi_3 - chi_2 + chi_4 - chi_5) / 2.
  // Read the established values on its support, independently of the cyclic A1^3 columns.
  const even = a.unipotentValues(a.unipotentClasses(G, 2));
  const odd = a.trialityInvolutionClasses(G);
  const order = q
    .pow(12)
    .mul(q.pow(8).add(q.pow(4)).add(1))
    .mul(q.pow(6).sub(1))
    .mul(q.pow(2).sub(1));
  const rational = (v: a.ValuePolynomial) =>
    v instanceof a.RationalLaurentPolynomial ? v : new a.RationalLaurentPolynomial(v);
  for (const [i, label] of ['62(11)', '62(2)'].entries()) {
    const column = even.columnNames.indexOf(label);
    const cl = odd[3 + i];
    const expected = q.pow(2).mul(i === 0 ? 1 : -1);
    const centralizer = expected.pow(2).mul(2);
    expect(cl.centralizerOrder).toEqual(centralizer);
    const size = rational(even.cardClass[column]);
    expect(size.numerator.mul(centralizer)).toEqual(order.mul(size.denominator));
    for (const characteristic of [2, 3]) {
      let value = new a.RationalLaurentPolynomial(0);
      for (const [row, sign] of [
        [3, 1],
        [2, -1],
        [4, 1],
        [5, -1],
      ] as const) {
        const name = rows[row];
        let entry: a.RationalLaurentPolynomial;
        if (characteristic === 2) {
          entry = rational(even.scalar[even.rowNames.indexOf(name)][column]);
        } else {
          const f = a.trialityJordanUnipotentValue(G, name, cl);
          expect(f.publishedClass).toEqual([2, 3 + i]);
          expect(f.publishedCharacter).toEqual([1, row]);
          expect(f.value).toEqual(a.trialityInvolutionUnipotentValue(G, name, cl).value);
          entry = f.value;
        }
        value = addCoefficient(
          value,
          new a.RationalLaurentPolynomial(entry.numerator.mul(sign), 2n * entry.denominator),
        );
      }
      expect(value).toEqual(new a.RationalLaurentPolynomial(expected));
    }
  }
});

// CTblLib 1.3.11, ctotwis1.tbl, 3D4(2) and 3D4(4). One-based positions.
// For each field take columns 1, 6, 7 and the two order-eight columns squaring to 6, 7.
it('separates the regular marks by the CTblLib square maps and the four degree-pinned rows', () => {
  const sample = [
    {
      field: 2,
      order: 211341312n,
      regular: [15, 16],
      squareCentralizers: [3584n, 1536n],
      entries: [
        [10, 'phi2,2', 468n, 0n, 8n, -2n, 2n],
        [6, 'phi2,1', 324n, 8n, 0n, 2n, -2n],
        [4, '^3D4[-1]', 196n, 0n, 8n, 2n, -2n],
        [3, '^3D4[1]', 52n, 8n, 0n, -2n, 2n],
      ],
    },
    {
      field: 4,
      order: 67802350642790400n,
      regular: [19, 20],
      squareCentralizers: [2752512n, 1703936n],
      entries: [
        [6, 'phi2,2', 192800n, 0n, 64n, -8n, 8n],
        [5, 'phi2,1', 135200n, 64n, 0n, 8n, -8n],
        [4, '^3D4[-1]', 127008n, 0n, 64n, 8n, -8n],
        [3, '^3D4[1]', 69408n, 64n, 0n, -8n, 8n],
      ],
    },
  ] as const;
  for (const { field, order, regular, squareCentralizers, entries } of sample) {
    const t = a.unipotentValues(G, field);
    const labels = ['11111111', '3311(11)', '3311(2)', '62(11)', '62(2)'];
    const indices = labels.map((name) => t.columnNames.indexOf(name));
    for (const [j, centralizer] of squareCentralizers.entries()) {
      expect(t.cardClass[indices[j + 1]] * centralizer).toBe(order);
      expect(t.cardClass[indices[j + 3]] * 2n * BigInt(field) ** 4n).toBe(order);
    }
    for (const [row, name, ...expected] of entries) {
      const v = t.scalar[t.rowNames.indexOf(name)];
      expect(
        indices.map((i) => v[i]),
        `3D4(${field}) row ${row}, columns 1,6,7,${regular}`,
      ).toEqual(expected);
    }
  }
});

it('matches ATLAS words ababbb (8A) and abb (8B) by fixed points of the words and their squares', () => {
  // ATLAS TD42G1-p819B0, rank four. The permutation character has degrees 1+26+324+468.
  const t = a.unipotentValues(G, 2);
  const fixed = (name: string) =>
    ['phi1,0', "phi1,3'", 'phi2,1', 'phi2,2'].reduce(
      (sum, row) => sum + t.scalar[t.rowNames.indexOf(row)][t.columnNames.indexOf(name)],
      0n,
    );
  // The remaining nonidentity classes of 2-power order have unique centralizer sizes.
  for (const [atlas, label, centralizer] of [
    ['2A', '(22)1111', 258048n],
    ['2B', '2222', 3072n],
    ['4C', '44', 64n],
  ] as const) {
    expect(t.cardClass[t.columnNames.indexOf(label)] * centralizer, atlas).toBe(211341312n);
  }
  expect(fixed('11111111')).toBe(819n);
  for (const [word, label, square, count] of [
    ['ababbb', '62(11)', '3311(11)', 15n],
    ['abb', '62(2)', '3311(2)', 7n],
  ] as const) {
    expect([fixed(label), fixed(square), fixed('(22)1111')], word).toEqual([1n, count, 19n]);
  }
});

const theta = { name: 'theta' };
const one = a.symbolicConstant(1);
const W = new a.Coxeter(G.W.cartan);
const longest = W.permtoword(a.longestperm(W));

it('transports the h15 coroot generators to the twelve ordered [15,0] generic monomials', () => {
  // Himstedt (3.1), A.4–5. The library node order is 1,4,2,3 in these coordinates.
  const x = a.symbolicElement('a', { fieldDegree: 6, norm: one, normToDegree: 3 });
  const y = a.symbolicElement('b', { fieldDegree: 2, norm: one });
  const f = a.trialityNonsplitToralCharacterExpression(sc, theta, {
    kind: 'regular-semisimple',
    torus: a.subspets(sc, [], longest),
    coordinates: [x, a.symbolicFrobenius(x, 2), y, a.symbolicFrobenius(x, 4)],
  });
  expect(f.characterWeights).toEqual([
    [2, 0, -1, 0],
    [1, 1, -1, 1],
  ]);
  // Each formal theta slot has two exponents, on x and y, with different periods.
  // The coroot pair maps to the Weyl orbit of (x^(R-2),y), R=q²-q+1.
  const e = q.pow(2).sub(q).sub(1);
  const moduli = [q.pow(3).add(1), q.add(1)];
  const remaining = f.terms.map((t) => t.theta.argument.flatMap(twoParameterPowers));
  for (const source of nonsplitToralRegularArguments) {
    const expected = source.map((c, j) => new a.LaurentPolynomial(c).mul(j % 2 === 0 ? e : 1));
    const i = remaining.findIndex(
      (p) =>
        p.length === 4 &&
        p.every((v, j) => polynomialResidue(v.sub(expected[j]), moduli[j % 2]).isZero),
    );
    expect(i).toBeGreaterThanOrEqual(0);
    remaining.splice(i, 1);
  }
  expect(remaining).toHaveLength(0);
});

// CTblLib 1.3.11, 3D4(3). Choose the h15 point (g, h²) in column 55, h=g^7.
// Cubing cycles 55 -> 57 -> 56 -> 55. The table does not choose g in the field.
const torus = a.subspets(G, [], longest);
const toral = a.trialityNonsplitToralCharacterExpression(G, theta, {
  kind: 'regular-semisimple',
  torus,
  coordinates: ['x', 'y', 'z', 'w'].map((name) => a.symbolicElement(name, { fieldDegree: 6 })),
});
const h15 = a.ss(
  sc.W,
  [1, 9, 14, -3].map((i) => new a.Rational(i, 28)),
);
const t = a.ss(
  G.W,
  sc.W.simpleroots.map((r) => h15.evaluate(r)),
);
const dual = [
  { row: 51, character: [9, 1], powers: [1, 2, 3] },
  { row: 52, character: [1, 1], powers: [3, 1, 2] },
  { row: 53, character: [3, 3], powers: [2, 3, 1] },
] as const;
const columnPowers = [1, 9, 3] as const;
const zeta = a.CyclotomicNumber.rootOfUnity(7);
const period = (j: number) => zeta.pow(j).add(zeta.pow(-j));

function regularValue(point: a.SemisimpleElement, character: readonly number[]) {
  const [x, y, z, w] = point.coordinates;
  return toral.specialize({ fieldSize: 3, character, eigenvalues: { x, y, z, w } }).value;
}

it('matches the three degree-345436 rows on columns 55..57 relative to one declared generator', () => {
  expect(t.order).toBe(28n);
  expect(toral.characterWeights.map((w) => t.evaluate(w))).toEqual([
    new a.Rational(16, 28),
    new a.Rational(3, 4),
  ]);
  expect(toral.degree.evaluate(3).toBigInt()).toBe(345436n);
  for (const { row, character, powers } of dual) {
    for (const [j, power] of columnPowers.entries()) {
      const value = regularValue(t.pow(power), character);
      expect(value.equals(period(powers[j]).mul(-2)), `row ${row}, column ${55 + j}`).toBe(true);
      // Changing g to g³ moves the column. The inverse dual power preserves the entry.
      expect(regularValue(t.pow(3 * power), character).equals(value)).toBe(false);
      expect(
        regularValue(
          t.pow(3 * power),
          character.map((c) => 19 * c),
        ).equals(value),
      ).toBe(true);
    }
  }
});

it('identifies the order-four class and its mixed companion independently of the choice among 55..57', () => {
  // All three seventh powers are column 7. Column 21 has order 12 and cube in 7.
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: one });
  for (const [column, power, label, expected] of [
    [7, 7, '11,11,11', 52],
    [21, 21, '2,2,2', -2],
  ] as const) {
    const point = a.ss(G.W, [0, 0, new a.Rational(1, 4), 0]);
    for (const p of columnPowers) {
      expect(
        toral.normalizerActions.some((w) =>
          t
            .pow(p * power)
            .pullback(w)
            .equals(point),
        ),
      ).toBe(true);
    }
    const cl = a.trialityJordanClass(G, {
      torus,
      coordinates: [one, one, z, one],
      centralizerRoots: [0, 1, 3],
      characteristic: 3,
      label,
    });
    const f = a.trialityNonsplitToralCharacterExpression(G, theta, cl);
    for (const { row, character } of dual) {
      const r = f.specialize({ fieldSize: 3, character, eigenvalues: { z: new a.Rational(1, 4) } });
      expect(r.value.equals(expected), `row ${row}, column ${column}`).toBe(true);
    }
  }
});

it('follows the same power maps to the ordered [9,*] and [10,*] semisimple and mixed columns', () => {
  // The semisimple parts of 37..39, 40..42 and 70..72 are recovered by inverting
  // cubing on the prime-to-three part. Exponents of z are checked in the original X lattice.
  const z = a.symbolicElement('z', { fieldDegree: 6, norm: one, normToDegree: 3 });
  for (const [column, power, exponent, label, coefficient, phase] of [
    [34, 2, 10, '11', 2, 2],
    [13, 4, 8, '111', -14, 3],
    [37, 20, 12, '21', -5, 1],
    [40, 20, 12, '3', 1, 1],
    [70, 10, 22, '2', -1, 3],
  ] as const) {
    const point = a.ss(
      G.W,
      [exponent, 9 * exponent, 0, -3 * exponent].map((i) => new a.Rational(i, 28)),
    );
    expect(toral.normalizerActions.some((w) => t.pow(power).pullback(w).equals(point))).toBe(true);
    const cl = a.trialityJordanClass(G, {
      torus,
      coordinates: [z, a.symbolicFrobenius(z, 2), one, a.symbolicFrobenius(z, 4)],
      centralizerRoots: label === '11' || label === '2' ? [2] : [2, 10],
      characteristic: 3,
      label,
    });
    const f = a.trialityNonsplitToralCharacterExpression(G, theta, cl);
    for (const { row, character, powers } of dual) {
      for (const [j, p] of columnPowers.entries()) {
        const result = f.specialize({
          fieldSize: 3,
          character,
          eigenvalues: { z: new a.Rational(p * exponent, 28) },
        });
        expect(
          result.value.equals(period(phase * powers[j]).mul(coefficient)),
          `row ${row}, column ${column + j}`,
        ).toBe(true);
      }
    }
  }
});
