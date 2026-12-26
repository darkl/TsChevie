import { expect, it } from 'vitest';
import * as a from '../../src/index.js';

const V = (length: number, marked = false): a.OrthogonalOuterSummand => ({
  kind: 'cyclic',
  length,
  form: marked ? 'nonsplit' : 'split',
});
const point = (
  fixed: a.EvenFieldOrthogonalOuterClass['fixed'],
): a.EvenFieldOrthogonalOuterClass => ({ kind: 'even-field', cycles: [], fixed });
const staircase = (
  defect: number,
  markedSizes: readonly number[] = [],
): a.EvenFieldOrthogonalOuterClass =>
  point(
    Array.from({ length: defect }, (_, i) => {
      const length = 4 * (defect - i) - 2;
      return V(length, markedSizes.includes(length));
    }),
  );

// The rational flag comparison fixes the unmarked stalk at +q^8.
// The component order is the existing Springer catalog's order.
it('transports all four rank-nine stalks in the runtime component frame', () => {
  const data = a.evenOrthogonalOuterSpringerData(a.rootdatum('so', 18));
  const source = a.evenOrthogonalOuterCuspidalSource(3);
  const marks = [[], [6, 10], [2, 10], [2, 6]];
  const values = marks.map((m) => source.unitNormalizedTrace(staircase(3, m)));
  expect(values.map((p) => p.toJSON())).toEqual([
    { coefficients: ['1'], valuation: 8 },
    { coefficients: ['-1'], valuation: 8 },
    { coefficients: ['1'], valuation: 8 },
    { coefficients: ['-1'], valuation: 8 },
  ]);
  const points = marks.map((m) => data.classInfo(staircase(3, m)));
  expect(points.map((p) => p.componentClass)).toEqual([0, 1, 2, 3]);
  const cusp = data.springerSeries.find((s) => s.defect === 3)!;
  expect(cusp.relativeRank).toBe(0);
  expect(cusp.parameters).toEqual([[[], []]]);
  const [support, character] = cusp.localSystems[0];
  expect(points.every((p) => p.geometricClass === support)).toBe(true);
  expect(character).toBe(1);
  const c = data.geometricClasses[support];
  expect(c.dimBu).toBe(4);
  expect(c.componentBlocks).toEqual([[2], [6], [10]]);
  expect(c.componentCharacters[character]).toEqual(
    values.map((p) => p.coefficient(source.stalkExponent)),
  );
  expect(source.characteristic).toBe(2);
  expect(source.normalization).toBe('unit-norm');
  expect(source.rank).toBe(9);
  expect(source.defect).toBe(3);
  // The q^4 principal top stalk and the perverse alternating sign
  // are different from the requested unit-normalized source trace.
  expect(values[0].equals(a.q.pow(c.dimBu))).toBe(false);
  expect(values[0].equals(a.q.pow(8).neg())).toBe(false);
  expect(
    values.reduce((s, p) => s.add(p.mul(p)), a.LaurentPolynomial.of(0)).equals(a.q.pow(16).mul(4)),
  ).toBe(true);
  expect(() => data.greenValue([[], []], points[0].parameter)).toThrow(/n-1/);
  for (const q of [2, 4, 8, 16]) {
    expect(values.map((p) => p.evaluate(q).toBigInt())).toEqual(
      [1n, -1n, 1n, -1n].map((sign) => sign * BigInt(q) ** 8n),
    );
  }
});

// Independent component formula. A mark contributes a minus sign
// at block sizes 6 mod 8. Every even subset gives a split rational class.
it.each([
  [3, 8],
  [5, 40],
  [7, 112],
])('checks every rational staircase mark at defect %i', (defect, exponent) => {
  const source = a.evenOrthogonalOuterCuspidalSource(defect);
  for (let mask = 0; mask < 2 ** defect; mask++) {
    const sizes = Array.from({ length: defect }, (_, i) => 4 * i + 2).filter(
      (_, i) => Math.floor(mask / 2 ** i) % 2 === 1,
    );
    if (sizes.length % 2 === 1) {
      continue;
    }
    const sign = (-1n) ** BigInt(sizes.filter((s) => s % 8 === 6).length);
    const value = source.unitNormalizedTrace(staircase(defect, sizes));
    expect(value.toJSON()).toEqual({ coefficients: [String(sign)], valuation: exponent });
    const supplied = staircase(defect, sizes);
    if (typeof supplied.fixed === 'string') {
      throw new Error('Expected rational summands');
    }
    expect(source.unitNormalizedTrace(point([...supplied.fixed].reverse())).equals(value)).toBe(
      true,
    );
  }
});

it.each([
  [9, [2, 6], -1n, 240],
  [11, [2, 10], 1n, 440],
  [65, [6, 258], -1n, 91_520],
  [65, [254, 258], -1n, 91_520],
  [65, [126, 254], 1n, 91_520],
])(
  'evaluates sparse source marks at defect %i without binary class enumeration',
  (defect, marks, sign, exponent) => {
    const source = a.evenOrthogonalOuterCuspidalSource(defect);
    const value = source.unitNormalizedTrace(staircase(defect, marks));
    expect(source.rank).toBe(defect * defect);
    expect(source.stalkExponent).toBe(exponent);
    expect(value.toJSON()).toEqual({ coefficients: [String(sign)], valuation: exponent });
    expect(Object.isFrozen(value)).toBe(true);
  },
);

it('keeps exact source exponents at the polynomial representation boundary', () => {
  // No root datum, partitions, local-system table or dense monomial is needed.
  const source = a.evenOrthogonalOuterCuspidalSource(300_079);
  expect(source.rank).toBe(90_047_406_241);
  expect(source.stalkExponent).toBe(9_007_111_872_364_320);
  expect(source.unitNormalizedTrace(point('regular')).isZero).toBe(true);
  expect(source.unitNormalizedTrace(point('reflection')).isZero).toBe(true);
  expect(Object.isFrozen(source)).toBe(true);
  expect(() => a.evenOrthogonalOuterCuspidalSource(300_081)).toThrow(/exponent.*safe/i);
});

it.each([0, 1, 2, 4, -3, 3.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
  'rejects invalid source defect %s',
  (defect) => {
    expect(() => a.evenOrthogonalOuterCuspidalSource(defect)).toThrow(/odd.*defect/i);
  },
);

it('returns clean-support zero only after validating the rational source-rank class', () => {
  const source = a.evenOrthogonalOuterCuspidalSource(3);
  expect(source.unitNormalizedTrace(point('regular')).isZero).toBe(true);
  expect(source.unitNormalizedTrace(point('reflection')).isZero).toBe(true);
  expect(source.unitNormalizedTrace(point([V(14), V(2), V(2)])).isZero).toBe(true);
  expect(
    source.unitNormalizedTrace(point([V(10), { kind: 'paired', length: 4, form: 'split' }])).isZero,
  ).toBe(true);
  expect(() => source.unitNormalizedTrace(staircase(3, [2]))).toThrow(/Witt/i);
  expect(() => source.unitNormalizedTrace(point([V(16), V(2)]))).toThrow(/Dickson/i);
  expect(() =>
    source.unitNormalizedTrace(point([V(18), { kind: 'paired', length: 2, form: 'nonsplit' }])),
  ).toThrow(/compatible Witt/i);
  expect(() => source.unitNormalizedTrace(point([V(9), V(7), V(2)]))).toThrow(/even cyclic/i);
  expect(() => source.unitNormalizedTrace(point([V(10), V(6)]))).toThrow(/dimension/i);
  // This is a positive-relative-rank class for defect three.
  expect(() =>
    source.unitNormalizedTrace(
      point([V(10), V(6), V(2), { kind: 'paired', length: 1, form: 'split' }]),
    ),
  ).toThrow(/dimension/i);
  expect(() =>
    source.unitNormalizedTrace({
      ...staircase(3),
      cycles: [
        {
          length: 1,
          sign: -1,
          multiplicity: 1,
          element: a.symbolicElement('z', { fieldDegree: 2, norm: a.symbolicConstant(1) }),
        },
      ],
    }),
  ).toThrow(/unipotent/i);
  expect(() => {
    const result: unknown = Reflect.apply(source.unitNormalizedTrace, source, [
      { kind: 'odd-field', cycles: [], fixed: 'regular' },
    ]);
    return result;
  }).toThrow(/characteristic-two/i);
});

it('evaluates the completed height-zero row on the symmetry', () => {
  const G = a.rootdatum('so', 8);
  // A = (03 | 12). The four signed B3 columns have weights −,−,+,+ over two.
  const expected = a.q.pow(2).mul(a.q.pow(3).sub(1)).mul(a.q.pow(2).add(1));
  for (const sign of [1, -1] as const) {
    const value = a.evenOrthogonalOuterCharacterExpression(
      G,
      { characteristic: 2, factors: [], residual: { rank: 4, characterIndex: 4 } },
      point('reflection'),
      sign,
    );
    expect(
      new a.RationalLaurentPolynomial(expected.mul(sign), 2).equals(value.terms[0].coefficient),
    ).toBe(true);
  }
});
