import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import * as u from '../src/unipotent/index.js';

// Ordered roots and row indices independently fixed in the rank-one seed
// and the Sp8/Sp18 projector tests. The minimum and component polynomial
// replay through k=7 remains in symplectic-gggr-staircase.test.ts.
const fields = [
  { q: 3, p: 3, f: 1, epsilon: -1, ratio: 1, even: 1, odd: 0 },
  { q: 5, p: 5, f: 1, epsilon: 1, ratio: 1, even: 0, odd: 0 },
  { q: 7, p: 7, f: 1, epsilon: -1, ratio: 1, even: 0, odd: 1 },
  { q: 9, p: 3, f: 2, epsilon: 1, ratio: 1, even: 1, odd: 1 },
  { q: 25, p: 5, f: 2, epsilon: 1, ratio: -1, even: 0, odd: 0 },
  { q: 27, p: 3, f: 3, epsilon: -1, ratio: -1, even: 0, odd: 1 },
  { q: 49, p: 7, f: 2, epsilon: 1, ratio: 1, even: 1, odd: 1 },
  { q: 81, p: 3, f: 4, epsilon: 1, ratio: -1, even: 0, odd: 0 },
  { q: 125, p: 5, f: 3, epsilon: 1, ratio: 1, even: 0, odd: 0 },
] as const;

function orders(k: number): readonly a.SymbolRows[] {
  const row = Array.from({ length: 2 * k }, (_, j) => j);
  return [
    [row, []],
    [[], row],
  ];
}

it('exports the shared selector through both public entry points', () => {
  expect(a.symplecticGelfandGraevSelector).toBeTypeOf('function');
  expect(u.symplecticGelfandGraevSelector).toBe(a.symplecticGelfandGraevSelector);
});

for (const k of [1, 2, 3, 4, 5, 6, 7]) {
  it('selects the ordered staircase pair on every binary fibre for k = ' + k, () => {
    for (const { q, p, f, epsilon, ratio, even, odd } of fields) {
      for (let bits = 0; bits < 2 ** (k - 1); bits++) {
        const binary: (1 | -1)[] = Array.from({ length: k - 1 }, (_, j) =>
          bits & (2 ** j) ? -1 : 1,
        );
        for (const long of [1, -1] as const) {
          for (const scalar of [1, -1] as const) {
            const datum: a.SymplecticGelfandGraevDatum = {
              longSquareClass: long,
              binaryDeterminantSquareClasses: binary,
              additiveSquareClass: scalar,
            };
            const result = a.symplecticGelfandGraevSelector(k, BigInt(q), datum);
            const supported = binary.every((sign) => sign !== epsilon);
            const first = k % 2 === 0 ? even : odd;
            const index = long === scalar ? first : 1 - first;
            expect(result.k).toBe(k);
            expect(result.rank).toBe(k * k);
            expect(result.fieldSize).toBe(BigInt(q));
            expect(result.characteristic).toBe(p);
            expect(result.exponent).toBe(f);
            expect(result.datum).toEqual(datum);
            expect(result.binaryWittSigns).toEqual(binary.map((sign) => epsilon * sign));
            expect(result.gaussRootRatio).toBe(ratio);
            expect(result.centralSign).toBe(k % 2 === 0 || epsilon === -1 ? 1 : -1);
            expect(result.characters.map((row) => row.negative)).toEqual(orders(k));
            expect(result.characters.map((row) => row.factors)).toEqual([[], []]);
            expect(result.multiplicities).toEqual(
              supported ? (index === 0 ? [1, 0] : [0, 1]) : [0, 0],
            );
            if (supported) expect(result.selectedCharacter).toBe(result.characters[index]);
            else expect(result.selectedCharacter).toBeUndefined();
          }
        }
      }
    }
  });
}

it('keeps binary coordinates in increasing size order and builds the actual staircase', () => {
  const result = a.symplecticGelfandGraevSelector(4, 3, {
    longSquareClass: -1,
    binaryDeterminantSquareClasses: [1, -1, 1],
    additiveSquareClass: 1,
  });
  expect(result.partition).toEqual([8, 6, 6, 4, 4, 2, 2]);
  expect(result.binaryWittSigns).toEqual([-1, 1, -1]);
  expect(result.multiplicities).toEqual([0, 0]);
  const rankOne = a.symplecticGelfandGraevSelector(1, 3, {
    longSquareClass: 1,
    binaryDeterminantSquareClasses: [],
    additiveSquareClass: 1,
  });
  expect(rankOne.partition).toEqual([2]);
  expect(rankOne.multiplicities).toEqual([1, 0]);
});

it('preserves every existing wrapper field and the original ordered labels', () => {
  for (const { q } of fields) {
    for (const long of [1, -1] as const) {
      for (const two of [1, -1] as const) {
        for (const four of [1, -1] as const) {
          for (const scalar of [1, -1] as const) {
            const common: a.SymplecticGelfandGraevDatum = {
              longSquareClass: long,
              binaryDeterminantSquareClasses: [two],
              additiveSquareClass: scalar,
            };
            const left = a.symplecticGelfandGraevSelector(2, q, common);
            const sp8 = a.sp8GelfandGraevSelector(q, {
              lengthFourSquareClass: long,
              lengthTwoDeterminantSquareClass: two,
              additiveSquareClass: scalar,
            });
            const right = a.symplecticGelfandGraevSelector(3, q, {
              ...common,
              binaryDeterminantSquareClasses: [two, four],
            });
            const sp18 = a.sp18GelfandGraevSelector(q, {
              lengthSixSquareClass: long,
              lengthFourDeterminantSquareClass: four,
              lengthTwoDeterminantSquareClass: two,
              additiveSquareClass: scalar,
            });
            for (const [shared, wrapper] of [
              [left, sp8],
              [right, sp18],
            ] as const) {
              expect(wrapper.fieldSize).toBe(shared.fieldSize);
              expect(wrapper.characteristic).toBe(shared.characteristic);
              expect(wrapper.exponent).toBe(shared.exponent);
              expect(wrapper.gaussRootRatio).toBe(shared.gaussRootRatio);
              expect(wrapper.multiplicities).toEqual(shared.multiplicities);
              expect(wrapper.characters).toEqual(shared.characters);
              expect(wrapper.selectedCharacter).toEqual(shared.selectedCharacter);
              expect(wrapper.lengthTwoWittSign).toBe(shared.binaryWittSigns[0]);
            }
            expect(sp18.lengthFourWittSign).toBe(right.binaryWittSigns[1]);
            expect(sp18.centralSign).toBe(right.centralSign);
          }
        }
      }
    }
  }
});

it('uses the continued ordering at q=3 and k=12 without a field cutoff', () => {
  const result = a.symplecticGelfandGraevSelector(12, 3, {
    longSquareClass: 1,
    binaryDeterminantSquareClasses: Array<1>(11).fill(1),
    additiveSquareClass: 1,
  });
  expect(result.rank).toBe(144);
  expect(result.partition.reduce((sum, size) => sum + size, 0)).toBe(288);
  expect(result.multiplicities).toEqual([0, 1]);
  expect(result.selectedCharacter?.negative).toEqual(orders(12)[1]);
});

it('keeps the multiplicity exact when k exceeds the floating-point power range', () => {
  for (const [k, expected] of [
    [1025, [1, 0]],
    [1026, [0, 1]],
  ] as const) {
    const result = a.symplecticGelfandGraevSelector(k, 3, {
      longSquareClass: 1,
      binaryDeterminantSquareClasses: Array<1>(k - 1).fill(1),
      additiveSquareClass: 1,
    });
    expect(result.multiplicities).toEqual(expected);
    expect(result.characters[0].negative[0]).toHaveLength(2 * k);
  }
});

it('copies and freezes every public label, partition and convention array', () => {
  const binary: (1 | -1)[] = [1, 1, 1];
  const datum: a.SymplecticGelfandGraevDatum = {
    longSquareClass: 1,
    binaryDeterminantSquareClasses: binary,
    additiveSquareClass: 1,
  };
  const result = a.symplecticGelfandGraevSelector(4, 3, datum);
  for (const object of [
    result,
    result.partition,
    result.datum,
    result.datum.binaryDeterminantSquareClasses,
    result.binaryWittSigns,
    result.characters,
    result.multiplicities,
  ])
    expect(Object.isFrozen(object)).toBe(true);
  for (const row of result.characters) {
    expect(Object.isFrozen(row)).toBe(true);
    expect(Object.isFrozen(row.factors)).toBe(true);
    expect(Object.isFrozen(row.negative)).toBe(true);
    expect(row.negative.every(Object.isFrozen)).toBe(true);
  }
  expect(result.datum).not.toBe(datum);
  expect(result.datum.binaryDeterminantSquareClasses).not.toBe(binary);
  binary[0] = -1;
  expect(result.binaryWittSigns).toEqual([-1, -1, -1]);
  expect(result.datum.binaryDeterminantSquareClasses).toEqual([1, 1, 1]);
});

it('validates rank, fields and every mark, including sparse or wrong-length arrays', () => {
  const datum: a.SymplecticGelfandGraevDatum = {
    longSquareClass: 1,
    binaryDeterminantSquareClasses: [1, 1, 1],
    additiveSquareClass: 1,
  };
  for (const k of [-1, 0, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER]) {
    expect(() => a.symplecticGelfandGraevSelector(k, 3, datum)).toThrow(RangeError);
  }
  for (const q of [0, 1, 2, 4, 8, 15, 3.5, Number.MAX_SAFE_INTEGER + 1, 1n << 64n]) {
    expect(() => a.symplecticGelfandGraevSelector(4, q, datum)).toThrow(RangeError);
  }
  for (const key of ['longSquareClass', 'additiveSquareClass']) {
    for (const value of [0, 2, '1', undefined]) {
      expect(() =>
        Reflect.apply(a.symplecticGelfandGraevSelector, undefined, [
          4,
          3,
          { ...datum, [key]: value },
        ]),
      ).toThrow(RangeError);
    }
  }
  for (const binary of [
    [],
    [1, 1],
    [1, 1, 1, 1],
    [1, 0, 1],
    [1, undefined, 1],
    Array<1 | -1>(3),
    null,
  ]) {
    expect(() => {
      const result: unknown = Reflect.apply(a.symplecticGelfandGraevSelector, undefined, [
        4,
        3,
        { ...datum, binaryDeterminantSquareClasses: binary },
      ]);
      return result;
    }).toThrow(RangeError);
  }
});
