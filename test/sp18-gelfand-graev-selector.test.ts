import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import * as u from '../src/unipotent/index.js';

const orders: readonly a.SymbolRows[] = [
  [[0, 1, 2, 3, 4, 5], []],
  [[], [0, 1, 2, 3, 4, 5]],
];
const fields = [
  { q: 3, p: 3, f: 1, epsilon: -1, ratio: 1, index: 0 },
  { q: 5, p: 5, f: 1, epsilon: 1, ratio: 1, index: 0 },
  { q: 7, p: 7, f: 1, epsilon: -1, ratio: 1, index: 1 },
  { q: 9, p: 3, f: 2, epsilon: 1, ratio: 1, index: 1 },
  { q: 25, p: 5, f: 2, epsilon: 1, ratio: -1, index: 0 },
  { q: 27, p: 3, f: 3, epsilon: -1, ratio: -1, index: 1 },
  { q: 49, p: 7, f: 2, epsilon: 1, ratio: 1, index: 1 },
  { q: 81, p: 3, f: 4, epsilon: 1, ratio: -1, index: 0 },
  { q: 125, p: 5, f: 3, epsilon: 1, ratio: 1, index: 0 },
] as const;
const datum: a.Sp18GelfandGraevDatum = {
  lengthSixSquareClass: 1,
  lengthFourDeterminantSquareClass: 1,
  lengthTwoDeterminantSquareClass: 1,
  additiveSquareClass: 1,
};

it('exports the same Sp18 selector through both public entry points', () => {
  expect(a.sp18GelfandGraevSelector).toBeTypeOf('function');
  expect(u.sp18GelfandGraevSelector).toBe(a.sp18GelfandGraevSelector);
});

for (const { q, p, f, epsilon, ratio, index } of fields) {
  it('orders every six-chain and additive mark on all four binary fibres over F' + q, () => {
    for (const two of [1, -1] as const) {
      for (const four of [1, -1] as const) {
        for (const six of [1, -1] as const) {
          for (const scalar of [1, -1] as const) {
            const supplied: a.Sp18GelfandGraevDatum = {
              lengthSixSquareClass: six,
              lengthFourDeterminantSquareClass: four,
              lengthTwoDeterminantSquareClass: two,
              additiveSquareClass: scalar,
            };
            const value = a.sp18GelfandGraevSelector(BigInt(q), supplied);
            expect(value.fieldSize).toBe(BigInt(q));
            expect(value.characteristic).toBe(p);
            expect(value.exponent).toBe(f);
            expect(value.datum).toEqual(supplied);
            expect(value.gaussRootRatio).toBe(ratio);
            expect(value.centralSign).toBe(-epsilon);
            expect(value.lengthTwoWittSign).toBe(epsilon * two);
            expect(value.lengthFourWittSign).toBe(epsilon * four);
            expect(value.characters.map((row) => row.negative)).toEqual(orders);
            expect(value.characters.map((row) => row.factors)).toEqual([[], []]);
            const supported = epsilon * two === -1 && epsilon * four === -1;
            const selected = six * scalar === 1 ? index : 1 - index;
            expect(value.multiplicities).toEqual(
              supported ? (selected === 0 ? [1, 0] : [0, 1]) : [0, 0],
            );
            if (supported) {
              expect(value.selectedCharacter).toBe(value.characters[selected]);
            } else {
              expect(value.selectedCharacter).toBeUndefined();
            }
          }
        }
      }
    }
  });
}

it('compares the absolute-trace Gauss sums exactly on prime, quadratic and cubic fields', () => {
  const E3 = a.CyclotomicNumber.rootOfUnity(3);
  const E5 = a.CyclotomicNumber.rootOfUnity(5);
  const E7 = a.CyclotomicNumber.rootOfUnity(7);
  const roots = [
    E3.mul(2).add(1),
    E5.add(E5.pow(4)).mul(2).add(1),
    E7.add(E7.pow(2)).add(E7.pow(4)).mul(2).add(1),
  ];
  for (const { q, p, f } of fields.filter((row) => row.f < 4)) {
    let sum = a.CyclotomicNumber.of(0);
    for (let x = 0; x < p; x++) {
      for (let y = 0; y < (f > 1 ? p : 1); y++) {
        for (let z = 0; z < (f > 2 ? p : 1); z++) {
          let trace = x * x;
          if (f === 2) {
            // t^2=2 over F3/F5 and t^2=3 over F7.
            trace = 2 * (x * x + (p === 7 ? 3 : 2) * y * y);
          } else if (f === 3 && p === 3) {
            // t^3=t+1. Tr(1)=Tr(t)=0, Tr(t^2)=2.
            trace = 2 * (y * y + 2 * x * z + z * z);
          } else if (f === 3 && p === 5) {
            // t^3=-t-1. Tr(1)=3, Tr(t)=0, Tr(t^2)=-2.
            trace = 3 * (x * x - 2 * y * z) - 2 * (y * y + 2 * x * z - z * z);
          }
          sum = sum.add(a.CyclotomicNumber.rootOfUnity(p, trace));
        }
      }
    }
    const root =
      f === 2 ? a.CyclotomicNumber.of(p) : roots[[3, 5, 7].indexOf(p)].mul(f === 3 ? p : 1);
    const selected = a.sp18GelfandGraevSelector(q, datum);
    expect(sum.equals(root.mul(selected.gaussRootRatio))).toBe(true);
  }
});

it('preserves the Sp8 selector on the same field extensions and additive marks', () => {
  for (const { q, epsilon, index } of fields) {
    const originalIndex = epsilon === 1 ? index : 1 - index;
    for (const alpha of [1, -1] as const) {
      for (const scalar of [1, -1] as const) {
        const value = a.sp8GelfandGraevSelector(q, {
          lengthFourSquareClass: alpha,
          lengthTwoDeterminantSquareClass: epsilon === 1 ? -1 : 1,
          additiveSquareClass: scalar,
        });
        const selected = alpha * scalar === 1 ? originalIndex : 1 - originalIndex;
        expect(value.multiplicities).toEqual(selected === 0 ? [1, 0] : [0, 1]);
      }
    }
  }
});

it('uses the selected labels without changing the ordinary normalization or central descent', () => {
  const parameter: a.SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [
      { length: 9, sign: 1, multiplicity: 1, element: a.symbolicElement('x', { fieldDegree: 9 }) },
    ],
  };
  for (const q of [3, 9]) {
    const binary = q === 3 ? 1 : -1;
    const selected = a.sp18GelfandGraevSelector(q, {
      ...datum,
      lengthTwoDeterminantSquareClass: binary,
      lengthFourDeterminantSquareClass: binary,
    });
    const character = selected.selectedCharacter;
    if (!character) throw new Error('Missing character on the supporting fibre');
    const expression = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 18),
      character,
      parameter,
    );
    expect(expression.character.negative).toEqual(orders[q === 3 ? 0 : 1]);
    expect(expression.branches.map((row) => [row.qMod4, row.coreCentralSign])).toEqual([
      [1, -1],
      [3, 1],
    ]);
    const point = {
      fieldSize: q,
      eigenvalues: { x: new a.Rational(1, BigInt(q) ** 9n - 1n) },
    };
    expect(expression.specialize(point).value.toBigInt()).toBe(0n);
    expect(expression.branches.find((row) => row.qMod4 === q % 4)?.coreCentralSign).toBe(
      selected.centralSign,
    );
    const projective = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 18),
      { ...character, descent: 'psp' },
      parameter,
    );
    if (q === 3) expect(projective.specialize(point).value.toBigInt()).toBe(0n);
    else expect(() => projective.specialize(point)).toThrow(RangeError);
    expect(selected.characters.map((row) => row.negative)).toEqual(orders);
  }
});

it('rejects invalid fields and every missing or invalid datum sign', () => {
  for (const q of [0, 1, 2, 4, 8, 15, 3.5, Number.MAX_SAFE_INTEGER + 1, 1n << 64n]) {
    expect(() => a.sp18GelfandGraevSelector(q, datum)).toThrow(RangeError);
  }
  for (const key of [
    'lengthSixSquareClass',
    'lengthFourDeterminantSquareClass',
    'lengthTwoDeterminantSquareClass',
    'additiveSquareClass',
  ]) {
    for (const value of [0, 2, '1', undefined]) {
      expect(() =>
        Reflect.apply(a.sp18GelfandGraevSelector, undefined, [3, { ...datum, [key]: value }]),
      ).toThrow(RangeError);
    }
  }
});

it('freezes the copied datum, ordered character labels and multiplicities', () => {
  const result = a.sp18GelfandGraevSelector(3, datum);
  expect(result.datum).not.toBe(datum);
  for (const object of [result, result.datum, result.characters, result.multiplicities]) {
    expect(Object.isFrozen(object)).toBe(true);
  }
  for (const character of result.characters) {
    expect(Object.isFrozen(character)).toBe(true);
    expect(Object.isFrozen(character.factors)).toBe(true);
    expect(Object.isFrozen(character.negative)).toBe(true);
    expect(character.negative.every(Object.isFrozen)).toBe(true);
  }
  const absent = a.sp18GelfandGraevSelector(5, datum);
  expect(Object.isFrozen(absent)).toBe(true);
  expect(Object.isFrozen(absent.multiplicities)).toBe(true);
});
