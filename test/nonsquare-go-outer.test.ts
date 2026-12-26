import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const character = { row: 'steinberg', extension: 1, multiplierCharacter: 'omega' } as const;

it('recovers the flip and Frobenius traces of regular GL2 norms at the same nonsquare determinant', () => {
  for (const group of [a.rootdatum('so', 4), a.rootdatum('so-', 4)]) {
    for (const sign of [1, -1] as const) {
      let element = a.symbolicConstant(1);
      if (sign === -1) {
        element = z;
      }
      const f = a.goNonsquareOuterCharacterExpression(group, character, {
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 0 },
        cycles: [{ length: 1, sign, element, multiplicity: 1 }],
      });
      // The split and nonsplit GL2 Steinberg character has value +1 and -1 respectively.
      expect(f.degree.equals(a.q.pow(2))).toBe(true);
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].coefficient.equals(sign)).toBe(true);
      expect(f.terms[0].theta.argument).toEqual([mu.expression]);
      const eigenvalues = {
        mu: new a.Rational(1, 4),
        c: new a.Rational(1, 8),
        ...(sign === -1 && { z: new a.Rational(1, 24) }),
      };
      expect(
        f
          .specialize({ fieldSize: 5, character: [1], eigenvalues })
          .value.equals(a.CyclotomicNumber.rootOfUnity(4).mul(sign)),
      ).toBe(true);
    }
  }
});

it('uses an odd-dimensional return space for the outer component and detects mixed elements', () => {
  const G = a.rootdatum('so-', 12);
  const cycle = { length: 1, sign: -1, element: z, multiplicity: 3 } as const;
  const param = { multiplier: mu, scalarRoot: c, exchanged: { rank: 1 }, cycles: [cycle] };
  // B1(q²) times U3(q) has split rank 2 and p-part q^5.
  const evaluate = a.goNonsquareOuterCharacterExpression;
  expect(evaluate(G, character, param).terms[0].coefficient.equals(a.q.pow(5).neg())).toBe(true);
  expect(
    evaluate(G, { ...character, extension: -1 }, param).terms[0].coefficient.equals(a.q.pow(5)),
  ).toBe(true);
  const mixed = { ...param, cycles: [{ ...cycle, unipotentPartition: [2, 1] }] };
  const zero = evaluate(G, character, mixed);
  expect(zero.terms).toEqual([]);
  expect(() =>
    zero.specialize({ fieldSize: 5, character: [0], eigenvalues: { mu: 0, c: 0, z: 0 } }),
  ).toThrow();
  expect(evaluate(G, { ...character, row: 'trivial' }, mixed).terms[0].coefficient.equals(1)).toBe(
    true,
  );
  expect(() => evaluate(G, character, { ...param, exchanged: { rank: 2 } })).toThrow();
});

it('shares immutable outer class normalization between canonical traces and induced zeros', () => {
  const group = a.rootdatum('so', 8);
  const characterIndex = a
    .unipotentCharacters(group)
    .characters.findIndex(
      (record) =>
        record.parameter.kind === 'symbol' &&
        record.parameter.symbol.equals(new a.ClassicalSymbol([[2], [2]], 0)),
    );
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  const inducedRow: a.GSOCharacter = {
    orthogonal: { factors: [], residual: { rank: 4, characterIndex } },
    multiplierCharacter: 'omega',
    extension: 1,
  };
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const partition = [2];
  const cycles: a.SignedJordanCycle[] = [
    { length: 1, sign: 1, element: x, multiplicity: 2, unipotentPartition: partition },
    { length: 1, sign: 1, element: x, multiplicity: 1 },
  ];
  const parameter: a.GONonsquareOuterClass = {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles,
  };
  const canonical = (point: a.GONonsquareOuterClass): a.GONonsquareOuterCharacterExpression =>
    a.goNonsquareOuterCharacterExpression(
      group,
      {
        row: 'trivial',
        extension: 1,
        multiplierCharacter: 'omega',
      },
      point,
    );
  const induced = (point: a.GONonsquareOuterClass): a.GOInducedCharacterExpression =>
    a.goInducedCharacterExpression(group, inducedRow, { kind: 'nonsquare-outer', ...point });
  const first = canonical(parameter);
  const second = induced(parameter);
  expect(second.parameter).toEqual({ kind: 'nonsquare-outer', ...first.parameter });
  expect(second.conditions).toEqual(first.conditions);
  expect(first.parameter.cycles).toHaveLength(1);
  expect(first.parameter.cycles[0].unipotentPartition).toEqual([2, 1]);
  expect(Object.isFrozen(first.parameter)).toBe(true);
  expect(Object.isFrozen(second.parameter)).toBe(true);
  partition[0] = 9;
  cycles.length = 0;
  expect(first.parameter.cycles[0].unipotentPartition).toEqual([2, 1]);
  expect(second.parameter.kind).toBe('nonsquare-outer');
  const options = {
    fieldSize: 5,
    character: [0],
    eigenvalues: { x: 0, mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
  };
  expect(first.specialize(options).value.equals(1)).toBe(true);
  expect(second.specialize(options).value.equals(0)).toBe(true);
  const invalid: readonly (readonly [a.GONonsquareOuterClass, RegExp])[] = [
    [{ ...first.parameter, scalarRoot: x }, /quadratic/],
    [{ ...first.parameter, exchanged: { rank: -1 } }, /dimension/],
    [
      { ...first.parameter, cycles: [{ ...first.parameter.cycles[0], unipotentPartition: [2] }] },
      /partition/,
    ],
    [
      {
        ...first.parameter,
        exchanged: { rank: 1, unipotentLabel: 'bad-label' },
        cycles: [{ length: 1, sign: 1, element: x, multiplicity: 1 }],
      },
      /native/,
    ],
  ];
  for (const [point, message] of invalid) {
    expect(() => canonical(point)).toThrow(message);
    expect(() => induced(point)).toThrow(message);
  }
});
