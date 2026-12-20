import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import * as u from '../src/unipotent/index.js';

const orders: readonly a.SymbolRows[] = [
  [[0, 1, 2, 3], []],
  [[], [0, 1, 2, 3]],
];
const fields = [
  { q: 3, p: 3, f: 1, epsilon: -1, ratio: 1, index: 1 },
  { q: 5, p: 5, f: 1, epsilon: 1, ratio: 1, index: 0 },
  { q: 9, p: 3, f: 2, epsilon: 1, ratio: 1, index: 1 },
  { q: 25, p: 5, f: 2, epsilon: 1, ratio: -1, index: 0 },
] as const;
const datum: a.Sp8GelfandGraevDatum = {
  lengthFourSquareClass: 1,
  lengthTwoDeterminantSquareClass: 1,
  additiveSquareClass: 1,
};

it('exports the same selector through the root and unipotent entry points', () => {
  expect(a.sp8GelfandGraevSelector).toBeTypeOf('function');
  expect(u.sp8GelfandGraevSelector).toBe(a.sp8GelfandGraevSelector);
});

for (const { q, p, f, epsilon, ratio, index } of fields) {
  it('selects the ordered pair on both length-two forms over F' + q, () => {
    for (const delta of [1, -1] as const) {
      const selected = a.sp8GelfandGraevSelector(q, {
        ...datum,
        lengthTwoDeterminantSquareClass: delta,
      });
      expect(selected.fieldSize).toBe(BigInt(q));
      expect(selected.characteristic).toBe(p);
      expect(selected.exponent).toBe(f);
      expect(selected.gaussRootRatio).toBe(ratio);
      expect(selected.lengthTwoWittSign).toBe(epsilon * delta);
      expect(selected.characters.map((row) => row.negative)).toEqual(orders);
      expect(selected.characters.map((row) => row.factors)).toEqual([[], []]);
      const expected = index === 0 ? [1, 0] : [0, 1];
      expect(selected.multiplicities).toEqual(epsilon * delta === -1 ? expected : [0, 0]);
      if (epsilon * delta === -1) {
        expect(selected.selectedCharacter).toBe(selected.characters[index]);
      } else {
        expect(selected.selectedCharacter).toBeUndefined();
      }
    }
  });

  it('transports the four-chain and additive marks independently over F' + q, () => {
    for (const alpha of [1, -1] as const) {
      for (const scalar of [1, -1] as const) {
        const selected = a.sp8GelfandGraevSelector(BigInt(q), {
          lengthFourSquareClass: alpha,
          lengthTwoDeterminantSquareClass: epsilon === 1 ? -1 : 1,
          additiveSquareClass: scalar,
        });
        const j = alpha * scalar === 1 ? index : 1 - index;
        expect(selected.multiplicities).toEqual(j === 0 ? [1, 0] : [0, 1]);
        expect(selected.selectedCharacter?.negative).toEqual(orders[j]);
        // The ratio always refers to the unscaled absolute-trace character.
        expect(selected.gaussRootRatio).toBe(ratio);
      }
    }
  });
}

it('checks the extension-field Gauss ratios by exact absolute-trace sums', () => {
  const E3 = a.CyclotomicNumber.rootOfUnity(3);
  const E5 = a.CyclotomicNumber.rootOfUnity(5);
  const G0 = [
    E3.mul(2).add(1),
    E5.add(E5.pow(4)).mul(2).add(1),
    a.CyclotomicNumber.of(3),
    a.CyclotomicNumber.of(5),
  ];
  for (const [j, { q, p, f }] of fields.entries()) {
    let sum = a.CyclotomicNumber.of(0);
    for (let x = 0; x < p; x++) {
      for (let y = 0; y < (f === 1 ? 1 : p); y++) {
        // For f=2 use t^2=2, irreducible over F3 and F5.
        const trace = f === 1 ? x * x : 2 * (x * x + 2 * y * y);
        sum = sum.add(a.CyclotomicNumber.rootOfUnity(p, trace));
      }
    }
    const selected = a.sp8GelfandGraevSelector(q, datum);
    expect(sum.equals(G0[j].mul(selected.gaussRootRatio))).toBe(true);
  }
});

const mixed: a.SymplecticSemisimpleCycleParameter = {
  kind: 'symplectic',
  stratum: 'semisimple-cycles',
  cycles: [],
  selfDualBlocks: [
    {
      rank: 3,
      element: a.symbolicConstant(1),
      unipotentClass: { characteristic: 0, label: '42(11,11)' },
    },
    {
      rank: 1,
      element: a.symbolicConstant(-1),
      unipotentClass: { characteristic: 0, label: '2(2)' },
    },
  ],
};

it('uses each selected label in the existing symbolic evaluator and PSp descent', () => {
  const imaginary = a.CyclotomicNumber.rootOfUnity(4);
  for (const { q, epsilon, index } of fields) {
    const selection = a.sp8GelfandGraevSelector(q, {
      ...datum,
      lengthTwoDeterminantSquareClass: epsilon === 1 ? -1 : 1,
    });
    const character = selection.selectedCharacter;
    if (!character) {
      throw new Error('Missing character on the supporting fibre');
    }
    const expression = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 8),
      character,
      mixed,
    );
    const radical = index === 0 ? '-1/2' : '1/2';
    expect(
      expression.branches.map(({ qMod4, terms }) => {
        expect(terms).toHaveLength(1);
        expect(terms[0].theta.argument).toEqual([]);
        return [qMod4, terms[0].coefficient.toCanonical(4)];
      }),
    ).toEqual([
      [
        1,
        [
          [2, ['-1/4', '0']],
          [3, [radical, '0']],
          [6, ['-1/4', '0']],
        ],
      ],
      [
        3,
        [
          [2, ['1/4', '0']],
          [3, ['0', radical]],
          [6, ['1/4', '0']],
        ],
      ],
    ]);
    const value = expression.specialize({ fieldSize: q, eigenvalues: {} }).value;
    if (q === 9 || q === 25) {
      expect(value.toBigInt()).toBe(q === 9 ? -171n : -3975n);
    } else {
      expect(value.a.equals(q === 3 ? new a.Rational(15, 2) : new a.Rational(-65, 2))).toBe(true);
      expect(
        value.b.equals(q === 3 ? imaginary.mul(new a.Rational(3, 2)) : new a.Rational(-5, 2)),
      ).toBe(true);
      expect(value.radicand).toBe(BigInt(q));
    }
    const projective = a.symplecticInvolutionSeriesExpression(
      a.rootdatum('sp', 8),
      { ...character, descent: 'psp' },
      mixed,
    );
    expect(projective.specialize({ fieldSize: q, eigenvalues: {} }).value).toEqual(value);
    // A direct ordered-symbol request still has its original meaning.
    expect(expression.character.negative).toEqual(orders[index]);
  }
});

it('rejects even or invalid fields and missing or invalid convention signs', () => {
  for (const q of [0, 1, 2, 4, 8, 15, 3.5, Number.MAX_SAFE_INTEGER + 1]) {
    expect(() => a.sp8GelfandGraevSelector(q, datum)).toThrow(RangeError);
  }
  for (const key of [
    'lengthFourSquareClass',
    'lengthTwoDeterminantSquareClass',
    'additiveSquareClass',
  ]) {
    for (const value of [0, 2, '1', undefined]) {
      expect(() =>
        Reflect.apply(a.sp8GelfandGraevSelector, undefined, [3, { ...datum, [key]: value }]),
      ).toThrow(RangeError);
    }
  }
});

it('keeps the returned convention and character labels immutable', () => {
  const input: a.Sp8GelfandGraevDatum = { ...datum, lengthTwoDeterminantSquareClass: 1 };
  const result = a.sp8GelfandGraevSelector(3, input);
  expect(Object.isFrozen(result)).toBe(true);
  expect(Object.isFrozen(result.datum)).toBe(true);
  expect(result.datum).toEqual(input);
  expect(result.datum).not.toBe(input);
  expect(Object.isFrozen(result.multiplicities)).toBe(true);
  expect(Object.isFrozen(result.characters)).toBe(true);
  for (const character of result.characters) {
    expect(Object.isFrozen(character)).toBe(true);
    expect(Object.isFrozen(character.factors)).toBe(true);
    expect(Object.isFrozen(character.negative)).toBe(true);
    expect(character.negative.every(Object.isFrozen)).toBe(true);
  }
});
