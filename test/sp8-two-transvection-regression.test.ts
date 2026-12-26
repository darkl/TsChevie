import { expect, it } from 'vitest';
import * as a from '../src/index.js';

// CTblLib 1.3.11, ctosymp2.tbl, S8(3)=PSp8(3).
// The matrices are T(1) + I2 + I2 + (-T(b)), with T(b) upper.
// Centralizers and square/cube maps choose the column pairs before
// any character value is used. Column positions below are one-based.
const cuts = [
  {
    b: 1,
    label: '2(11)',
    columns: [30, 31],
    square: 7,
    squareCentralizer: 36_733_201_920n,
    values: [74n, 47n, -44n, -17n],
  },
  {
    b: 2,
    label: '2(2)',
    columns: [28, 29],
    square: 8,
    squareCentralizer: 18_366_600_960n,
    values: [47n, 74n, -17n, -44n],
  },
] as const;
const symbols: readonly a.SymbolRows[] = [
  [[0, 4], [1]],
  [[1, 4], [0]],
  [[0, 1], [4]],
  [[0, 1, 4], []],
];
const externalRows = [9, 8, 7, 4] as const;

it('anchors the mixed column pairs by centralizers and powers independently of row values', () => {
  const field = 3n;
  const sp4 = field ** 4n * (field ** 2n - 1n) * (field ** 4n - 1n);
  const sp6 = field ** 9n * (field ** 2n - 1n) * (field ** 4n - 1n) * (field ** 6n - 1n);
  // Each transvection centralizer is 2*q^(2m-1)*|Sp_(2m-2)|.
  // Divide their product by the scalar centre of order two.
  expect(2n * field ** 6n * sp4).toBe(75_582_720n);
  // Cubing gives the 6+2 involution, CTblLib column 2.
  expect((sp6 * field * (field ** 2n - 1n)) / 2n).toBe(110_048_440_320n);
  for (const cut of cuts) {
    // Squaring gives (2,2,1,1,1,1). Its reductive factor is
    // Sp4 times O2-minus for b=1, O2-plus for b=2; radical q^11.
    let orthogonalFactor = field + 1n;
    if (cut.b === 2) {
      orthogonalFactor = field - 1n;
    }
    expect(field ** 11n * sp4 * orthogonalFactor, 'square target ' + cut.square).toBe(
      cut.squareCentralizer,
    );
  }
});

it('retains both signed rows and the exact symbolic coefficients at the independently anchored cuts', () => {
  const positive = a.q.pow(4).add(a.q.pow(2)).add(a.q).add(1);
  const negative = a.q.pow(4).neg().sub(a.q.pow(2)).add(a.q).sub(1);
  const expected = [
    new a.RationalLaurentPolynomial(positive.add(a.q.pow(3).mul(2)), 2),
    new a.RationalLaurentPolynomial(positive, 2),
    new a.RationalLaurentPolynomial(negative, 2),
    new a.RationalLaurentPolynomial(negative.add(a.q.pow(3).mul(2)), 2),
  ];
  for (const family of ['sp', 'psp'] as const) {
    for (const cut of cuts) {
      const value = a.unipotentCharacterValues(a.rootdatum(family, 8), {
        kind: 'symplectic-involution',
        plus: { rank: 3, unipotentLabel: '21111(11)' },
        minus: { rank: 1, unipotentLabel: cut.label },
      });
      expect(value.characters.map((c) => c.parameter)).toEqual(
        symbols.map((rows) => ({ kind: 'symbol', symbol: new a.ClassicalSymbol(rows) })),
      );
      for (const [i, row] of externalRows.entries()) {
        let target = i;
        if (cut.b === 2) {
          target = i ^ 1;
        }
        expect(expected[target].equals(value.scalar[i]), 'CTblLib row ' + row).toBe(true);
      }
      expect(value.specialize(3).scalar, 'CTblLib columns ' + cut.columns.join('–')).toEqual(
        cut.values,
      );
    }
  }
});
