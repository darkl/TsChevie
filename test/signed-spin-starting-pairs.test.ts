import { expect, it } from 'vitest';
import * as api from '../src/index.js';

type Sign = 1 | -1;
type Point = api.SignedSpinStartingPoint;
const half = new api.Rational(1, 2);

function regular(
  dimension: 2 | 4,
  unitary: boolean,
  labelPower: number,
  phase: api.Rational = new api.Rational(0),
): Point {
  let kind: 'special-linear' | 'special-unitary' = 'special-linear';
  let element = api.symbolicElement('x', { fieldDegree: 1 });
  let group: api.RootDatum | api.RootDatumCoset = api.rootdatum('sl', dimension);
  if (unitary) {
    kind = 'special-unitary';
    element = api.symbolicElement('x', { fieldDegree: 2, norm: api.symbolicConstant(1) });
    group = api.rootdatum('su', dimension);
  }
  return {
    kind: 'type-a',
    originPower: 0,
    eigenvalues: { x: phase },
    parameter: api.determinantOneJordanClass(
      group,
      {
        kind,
        primary: [{ degree: 1, partition: [dimension], element }],
      },
      labelPower,
    ),
  };
}

function fix(
  eigenvalue: Sign,
  partition: readonly number[],
  ...signs: Sign[]
): api.SignedSpinFixed {
  return { eigenvalue, partition, signs };
}

// CTblLib 1.3.9, Corollary 16.8 and the nonprime comparisons in Section 16.
// Nonidentity regular classes in PSL2 and SL2. No ATLAS order is assumed.
it('retains the two exceptional SL2 rows at q = 9 and 25 in the absolute trace convention', () => {
  for (const [q, vector, faithful, gauss] of [
    [9, [-1n, 2n], [-2n, 1n], 1],
    [25, [-2n, 3n], [-3n, 2n], -1],
  ] as const) {
    for (const [coveringSign, expected] of [
      [1, vector],
      [-1, faithful],
    ] as const) {
      const pair = api.signedSpinStartingPair(q, { dimension: 3, coveringSign });
      const at = pair.at(regular(2, false, 0));
      expect(at.difference.toCanonical(1)).toEqual([[1, [String(gauss)]]]);
      expect(at.ordinary.toCanonical(1)).toEqual([[0, [String(coveringSign)]]]);
      expect(at.values.map((x) => x.evaluate(q).toBigInt()).sort((x, y) => Number(x - y))).toEqual(
        expected,
      );
      const opposite = pair.at(regular(2, false, 1, half));
      expect(opposite.difference.toCanonical(1)).toEqual([[1, [String(-gauss * coveringSign)]]]);
      expect(pair.residual([fix(1, [3], 1)], 'unique')).toEqual(at.difference);
    }
  }
});

it('applies the determinant-origin mark separately from the additive scale at the smallest odd q', () => {
  const pair = api.signedSpinStartingPair(3, { dimension: 3, coveringSign: 1 });
  const x = regular(2, false, 0);
  if (x.kind !== 'type-a') {
    throw new Error('Expected a linear point');
  }
  const value = pair.at({ ...x, originPower: 1 });
  expect(value.ordinary.toCanonical(1)).toEqual([[0, ['-1']]]);
  expect(value.difference.toCanonical(4)).toEqual([[1, ['0', '-1']]]);
  const scaled = api.signedSpinStartingPair(3, {
    dimension: 3,
    coveringSign: 1,
    additiveCharacterSquareClass: -1,
  });
  expect(scaled.at(x).difference).toEqual(value.difference);
});

it('keeps the two rooted SL2 factors, primitive signs and the chosen central lift of −I separate', () => {
  const left = api.signedSpinStartingPair(5, { dimension: 4, coveringSign: -1, factor: 0 });
  const right = api.signedSpinStartingPair(5, { dimension: 4, coveringSign: -1, factor: 1 });
  const two = [fix(1, [2, 2])];
  expect(left.residual(two, 'even').isZero).toBe(true);
  expect(left.residual(two, 'odd').toCanonical(1)).toEqual([[1, ['1']]]);
  expect(right.residual(two, 'even').toCanonical(1)).toEqual([[1, ['1']]]);
  expect(right.residual(two, 'odd').isZero).toBe(true);
  for (const sign of [1, -1] as const) {
    const x = [fix(-1, [3, 1], sign, sign)];
    expect(left.residual(x, 'unique').toCanonical(1)).toEqual([[1, ['-1']]]);
    expect(right.residual(x, 'unique').toCanonical(1)).toEqual([[1, [String(sign)]]]);
  }
  expect(() => left.residual(two, 'unique')).toThrow(/orientation/);
});

it('evaluates both SL4 and SU4 at the two regular SO6 marks with their actual determinant periods', () => {
  const zeta = api.CyclotomicNumber.rootOfUnity(4);
  for (const [q, phase] of [
    [3, zeta.mul(-1)],
    [5, api.CyclotomicNumber.of(-1)],
    [7, zeta],
    [9, api.CyclotomicNumber.of(1)],
  ] as const) {
    const unitary = q % 4 === 3;
    for (const coveringSign of [1, -1] as const) {
      const pair = api.signedSpinStartingPair(q, {
        dimension: 6,
        coveringSign,
        index: 0,
        cutZeroSign: 1,
      });
      const first = pair.at(regular(4, unitary, 0));
      // In the split case the scalar is κ₄(−1) q G. In SU the
      // Hermitian cut gives the fourth-root sign of (5). The GU4
      // degree-four orbit has the other Weyl sign from four lines.
      let multiplier: Sign = 1;
      if (unitary) {
        multiplier = coveringSign;
      }
      const origin = new api.CyclotomicHalfPolynomial([phase.mul(multiplier)], 1.5);
      expect(first.difference.toCanonical(4)).toEqual(origin.toCanonical(4));
      expect(pair.at(regular(4, unitary, 2)).difference.toCanonical(4)).toEqual(
        origin.scale(-1).toCanonical(4),
      );
      expect(pair.at(regular(4, unitary, 1)).difference.isZero).toBe(true);
      expect(pair.at(regular(4, unitary, 0, half)).difference.toCanonical(4)).toEqual(
        origin.scale(coveringSign).toCanonical(4),
      );
      expect(pair.residual([fix(1, [5, 1], 1, 1)], 'unique').toCanonical(4)).toEqual(
        origin.toCanonical(4),
      );
      expect(pair.residual([fix(1, [5, 1], -1, -1)], 'unique').isZero).toBe(true);
      const other = api.signedSpinStartingPair(q, {
        dimension: 6,
        coveringSign,
        index: 1,
        cutZeroSign: 1,
      });
      expect(other.residual([fix(1, [5, 1], -1, -1)], 'unique').toCanonical(4)).toEqual(
        origin.toCanonical(4),
      );
    }
  }
});

it('evaluates the two degree-41 Weil rows on the independently located mixed S4(9) columns', () => {
  // CTblLib 1.3.11. Columns 49–52 have centralizer 72, order 24 and
  // eighth powers 4,4,5,5. No choice of an ATLAS generator is needed.
  const pair = api.signedSpinStartingPair(9, { dimension: 5, coveringSign: 1 });
  const phase = new api.Rational(1, 8);
  const at = pair.at({
    kind: 'weil',
    eigenvalues: { a: phase },
    parameter: {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [
        {
          length: 1,
          sign: 1,
          multiplicity: 1,
          element: api.symbolicElement('a', { fieldDegree: 1 }),
        },
      ],
      selfDualBlocks: [
        {
          rank: 1,
          element: api.symbolicConstant(1),
          unipotentClass: { characteristic: 0, label: '2(11)' },
        },
      ],
    },
  });
  expect(at.values.map((p) => p.evaluate(9).toBigInt()).sort((x, y) => Number(x - y))).toEqual([
    -2n,
    1n,
  ]);
  expect(at.difference.toCanonical(1)).toEqual([[1, ['-1']]]);
  expect(at.degree.evaluate(9).toBigInt()).toBe(41n);
  expect(
    pair
      .residual([fix(1, [1], 1), { degree: 1, sign: 1, partition: [2], phase }], 'unique')
      .toCanonical(1),
  ).toEqual(at.difference.toCanonical(1));
  expect(pair.residual([fix(1, [2, 2, 1], 1)], 'unique').toCanonical(1)).toEqual([[3, ['1']]]);
});

it('distinguishes the Spin5(3) lifts above the order-36 centralizer in 2.U4(2)', () => {
  // CTblLib 1.3.9. Columns 24 and 25 both map to 15. On either lift
  // the two degree-four rows have values ±(ζ₃−ζ₃²), up to their order.
  const pair = api.signedSpinStartingPair(3, { dimension: 5, coveringSign: -1 });
  const primary = [fix(1, [1], 1), fix(-1, [3, 1], -1, -1)];
  const at = pair.at({
    kind: 'weil',
    eigenvalues: {},
    parameter: {
      kind: 'symplectic',
      stratum: 'semisimple-cycles',
      cycles: [],
      selfDualBlocks: [
        {
          rank: 1,
          element: api.symbolicConstant(1),
          unipotentClass: { characteristic: 0, label: '2(11)' },
        },
        {
          rank: 1,
          element: api.symbolicConstant(-1),
          unipotentClass: { characteristic: 0, label: '2(2)' },
        },
      ],
    },
  });
  expect(at.degree.evaluate(3).toBigInt()).toBe(4n);
  expect(at.ordinary.isZero).toBe(true);
  expect(at.difference.toCanonical(4)).toEqual([[1, ['0', '-2']]]);
  expect(at.values.map((x) => x.mul(x).evaluate(3).toBigInt())).toEqual([-3n, -3n]);
  expect(pair.residual(primary, 'unique').toCanonical(4)).toEqual(at.difference.toCanonical(4));
  const vector = api.signedSpinStartingPair(3, { dimension: 5, coveringSign: 1 });
  expect(vector.residual(primary, 'unique').isZero).toBe(true);
  expect(pair.residual([fix(1, [1], 1), fix(-1, [3, 1], 1, 1)], 'unique').isZero).toBe(true);
});

it('induces every starting dimension in both central sectors in ranks seven through nine', () => {
  // GL6 cusp of phase 1/248. On a regular six-block its compressed
  // cuspidal value is one. The only flag gives the linear factor −q^(3/2).
  for (const coveringSign of [1, -1] as const) {
    const choices: readonly api.SignedSpinStart[] = [
      { dimension: 3, coveringSign },
      { dimension: 4, coveringSign, factor: 1 },
      { dimension: 5, coveringSign },
      { dimension: 6, coveringSign, index: 0, cutZeroSign: 1 },
    ];
    for (const choice of choices) {
      const seed = api.signedSpinStartingPair(5, choice);
      const w = choice.dimension;
      let block = fix(1, [12 + w], 1);
      let form: Pick<api.SignedSpinProduct, 'form'> = {};
      if (w % 2 === 0) {
        block = fix(1, [11 + w, 1], 1, 1);
        form = { form: 'split' };
      }
      const factors = {
        linear: { factors: [{ degree: 6, partition: [1], character: 'b' }] },
        character: [63],
        residualDimension: w,
        residual: seed,
        ...form,
      };
      const trace = api.signedSpinInduction(
        5,
        { group: 'GSpin', scalarExponent: Number(coveringSign === -1), ...factors },
        {
          primary: [block],
          spinor: 1,
          lift: 1,
          complete: () => ({ spinor: 1, residualSpinor: 1, residualLift: 1 }),
        },
      );
      expect(trace.terms).toHaveLength(1);
      expect(trace.terms[0].linear.toCanonical(1)).toEqual([[3, ['-1']]]);
      if (w === 6) {
        expect(trace.difference.toCanonical(1)).toEqual([[6, ['1']]]);
      } else {
        expect(trace.difference.toCanonical(1)).toEqual([[4, ['-1']]]);
      }
      if (coveringSign === 1) {
        const vector = api.signedSpinInduction(
          5,
          { group: 'SO', ...factors },
          {
            primary: [block],
            spinor: 1,
            complete: () => ({ spinor: 1, residualSpinor: 1 }),
          },
        );
        expect(vector.difference.toCanonical(1)).toEqual(trace.difference.toCanonical(1));
      }
    }
  }
});

it('keeps the absolute-trace signs of both factors in rank eleven over nonprime fields', () => {
  // The cuspidal GL10 factor contributes G^5. The chosen SL2 row
  // contributes G. For q=25 both coefficients are negative.
  for (const [q, sign] of [
    [9, '1'],
    [25, '-1'],
  ] as const) {
    const trace = api.signedSpinInduction(
      q,
      {
        group: 'SO',
        linear: { factors: [{ degree: 10, partition: [1], character: 'b' }] },
        character: [(q ** 5 + 1) / 2],
        residualDimension: 3,
        residual: api.signedSpinStartingPair(q, { dimension: 3, coveringSign: 1 }),
      },
      {
        primary: [fix(1, [23], 1)],
        spinor: 1,
        complete: () => ({ spinor: 1, residualSpinor: 1 }),
      },
    );
    expect(trace.terms[0].linear.toCanonical(1)).toEqual([[5, [sign]]]);
    expect(trace.terms[0].transported.toCanonical(1)).toEqual([[1, [sign]]]);
    expect(trace.difference.toCanonical(1)).toEqual([[6, ['1']]]);
  }
});

it('transports the mixed degree-four starting pair and its central translate to Spin17(3)', () => {
  const residual = api.signedSpinStartingPair(3, { dimension: 5, coveringSign: -1 });
  const product: api.SignedSpinProduct = {
    group: 'GSpin',
    scalarExponent: 1,
    linear: { factors: [{ degree: 6, partition: [1], character: 'b' }] },
    character: [14],
    residualDimension: 5,
    residual,
  };
  const value = (lift: Sign, residualLift: Sign): api.SignedSpinTrace =>
    api.signedSpinInduction(3, product, {
      primary: [fix(1, [13], 1), fix(-1, [3, 1], -1, -1)],
      spinor: 1,
      lift,
      complete: () => ({ spinor: 1, residualSpinor: 1, residualLift }),
    });

  // The GL3 cusp cannot mix primaries. The negative four-space survives
  // unchanged, so the product of i q^(3/2) and −2i sqrt(q) is 2q².
  const trace = value(1, 1);
  expect(trace.terms).toHaveLength(1);
  const [term] = trace.terms;
  expect(term.frame.residual).toEqual([fix(1, [1], 1), fix(-1, [3, 1], -1, -1)]);
  expect(term.linear.toCanonical(4)).toEqual([[3, ['0', '1']]]);
  expect(term.transported.toCanonical(4)).toEqual([[1, ['0', '-2']]]);
  expect(trace.difference.toCanonical(1)).toEqual([[4, ['2']]]);
  expect(value(1, -1).difference.toCanonical(1)).toEqual([[4, ['-2']]]);
  expect(value(-1, 1).difference.toCanonical(1)).toEqual([[4, ['-2']]]);
  expect(value(-1, -1).difference.toCanonical(1)).toEqual([[4, ['2']]]);
});

it('takes the marked regular SL2 factor on both kinds of free SO4 primary', () => {
  const a = api.signedSpinStartingPair(5, { dimension: 4, coveringSign: 1, factor: 0 });
  const c = api.signedSpinStartingPair(5, {
    dimension: 4,
    coveringSign: 1,
    factor: 1,
    determinantScale: -1,
  });
  for (const sign of [1, -1] as const) {
    const point = [{ degree: 1, sign, partition: [2], phase: new api.Rational(1, 5 - sign) }];
    expect(a.residual(point, 'even').isZero).toBe(true);
    expect(c.residual(point, 'odd').isZero).toBe(true);
    expect(a.residual(point, 'odd').toCanonical(1)).toEqual([[1, ['1']]]);
    expect(c.residual(point, 'even').toCanonical(1)).toEqual([[1, ['1']]]);
  }
  expect(c.residual([fix(1, [3, 1], 1, 1)], 'unique').toCanonical(1)).toEqual([[1, ['-1']]]);
});

it('uses the fourth-root lift of the negative regular SO6 point relative to the chosen cut', () => {
  // On the scalar i the four-line series has exponent 6 and the
  // separate degree-four orbit has exponent 39 at q=5.
  for (const [coveringSign, coefficient] of [
    [1, ['1', '0']],
    [-1, ['0', '1']],
  ] as const) {
    const pair = api.signedSpinStartingPair(5, {
      dimension: 6,
      coveringSign,
      index: 0,
      cutZeroSign: -1,
    });
    const negative = pair.residual([fix(-1, [5, 1], -1, -1)], 'unique');
    expect(negative.toCanonical(4)).toEqual([[3, coefficient]]);
    expect(pair.residual([fix(-1, [5, 1], 1, 1)], 'unique').isZero).toBe(true);
    expect(pair.residual([fix(1, [3, 1], 1, 1), fix(-1, [1, 1], 1)], 'unique').isZero).toBe(true);
  }
});

it('retains the individual values where the Clifford difference vanishes', () => {
  const linear = api.signedSpinStartingPair(9, { dimension: 3, coveringSign: -1 });
  const at = linear.at({
    kind: 'type-a',
    originPower: 0,
    eigenvalues: { x: 0 },
    parameter: api.determinantOneJordanClass(
      api.rootdatum('sl', 2),
      {
        kind: 'special-linear',
        primary: [
          { degree: 1, partition: [1, 1], element: api.symbolicElement('x', { fieldDegree: 1 }) },
        ],
      },
      0,
    ),
  });
  expect(at.difference.isZero).toBe(true);
  expect(at.ordinary.toCanonical(1)).toEqual([
    [0, ['-1']],
    [2, ['1']],
  ]);
  for (const value of at.values) {
    expect(value.toCanonical(1)).toEqual([
      [0, ['-1/2']],
      [2, ['1/2']],
    ]);
  }
});

it('rejects incompatible residual data before a support zero can hide the error', () => {
  const product: api.SignedSpinProduct = {
    group: 'SO',
    linear: { factors: [{ degree: 2, partition: [1], character: 'b' }] },
    character: [3],
    residualDimension: 3,
  };
  const point: api.SignedSpinClass = {
    primary: [fix(1, [1, 1, 1, 1, 1, 1, 1], 1)],
    spinor: 1,
    complete: () => ({ spinor: 1, residualSpinor: 1 }),
  };
  for (const residual of [
    api.signedSpinStartingPair(3, { dimension: 3, coveringSign: 1 }),
    api.signedSpinStartingPair(5, { dimension: 3, coveringSign: -1 }),
    api.signedSpinStartingPair(5, { dimension: 5, coveringSign: 1 }),
  ]) {
    expect(() => api.signedSpinInduction(5, { ...product, residual }, point)).toThrow(
      /dimension, field and covering sign/,
    );
  }
  expect(() => api.signedSpinStartingPair(4, { dimension: 3, coveringSign: 1 })).toThrow(/odd/);
  const pair = api.signedSpinStartingPair(3, {
    dimension: 6,
    coveringSign: 1,
    index: 0,
    cutZeroSign: 1,
  });
  expect(() => pair.at(regular(4, false, 1))).toThrow(/unitary SU/);
  expect(() => pair.residual([fix(1, [5, 1], -1, 1)], 'unique')).toThrow(/form/);
});
