import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const one = a.symbolicConstant(1);
const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const plane = { rank: 1, characterIndex: 0 };

function trivial(form: OrthogonalForm): a.OrthogonalJordanCharacter {
  const G = goOuterDatum(2, form);
  const characterIndex = a
    .unipotentCharacters(G)
    .characters.findIndex((record) => record.degree.equals(1));
  return { factors: [], residual: { rank: 2, form, characterIndex } };
}

it('constructs the four characters of the quotient over the trivial SO row at every odd q', () => {
  for (const form of forms) {
    const family = a.goCharacterParameters(goOuterDatum(2, form), trivial(form), 'omega');
    expect(family.graphAction).toBe('invariant');
    expect(family.connected.map((row) => row.extension)).toEqual([1, -1]);
    expect(family.characters.map((row) => [row.connected.extension, row.extension])).toEqual([
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]);
    expect(family.degree.equals(1)).toBe(true);
    expect(family.projectiveCondition.weights).toEqual([2]);
    expect(family.projectiveCondition.modulus.equals(a.q.sub(1))).toBe(true);

    // One descending multiplier representative gives four distinct pairs
    // of values on the nonsquare and determinant generators of the quotient.
    const labels = family.projectiveCharacters(3);
    const tuples = labels.map(({ character, exponents }) => {
      expect(exponents).toEqual([0n]);
      const P = goOuterDatum(2, form, true);
      const det = a.pgoCharacterExpression(P, character, {
        kind: 'square-outer',
        multiplier: one,
        scalarRoot: one,
        orthogonal: {
          kind: 'odd-field',
          cycles: [],
          plusOne: { rank: 1 },
          minusOne: { rank: 0 },
          minusDiscriminant: 1,
        },
      });
      const twist = a.pgoCharacterExpression(P, character, {
        kind: 'connected',
        class: {
          kind: 'nonsquare',
          multiplier: mu,
          scalarRoot: c,
          cycles: [],
          exchanged: { rank: 1, form },
          orientation: 'even',
        },
      });
      const u = det.specialize({ fieldSize: 3, character: exponents, eigenvalues: {} }).value;
      const v = twist.specialize({
        fieldSize: 3,
        character: exponents,
        eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4) },
      }).value;
      return [String(u), String(v)];
    });
    expect(tuples).toEqual([
      ['1', '1'],
      ['-1', '1'],
      ['1', '-1'],
      ['-1', '-1'],
    ]);
  }
});

it('identifies a multiplier graph pair and excludes a nontrivial action of minus identity', () => {
  for (const form of forms) {
    const family = a.goCharacterParameters(
      goOuterDatum(2, form),
      { ...trivial(form), spinorTwist: true },
      'eta',
    );
    expect(family.graphAction).toBe('multiplier');
    expect(family.connected.map((row) => row.extension)).toEqual([1, -1]);
    expect(family.characters.map((row) => [row.connected.extension, row.extension])).toEqual([
      [1, 'induced'],
    ]);
    expect(family.degree.equals(2)).toBe(true);
    const exponent = a.q.sub(1).add(Number(form === 'nonsplit'));
    expect(family.projectiveCondition.offset?.equals(exponent)).toBe(true);
    expect(family.projectiveCharacters(5)).toHaveLength(Number(form === 'split'));
  }
});

it('keeps both lifts of a pair interchanged already on SO', () => {
  const family = a.goCharacterParameters(
    goOuterDatum(2, 'split'),
    { factors: [], residual: { rank: 2, characterIndex: 1 } },
    'omega',
  );
  expect(family.graphAction).toBe('orientation');
  expect(family.characters.map((row) => [row.connected.extension, row.extension])).toEqual([
    [1, 'induced'],
    [-1, 'induced'],
  ]);
  expect(family.degree.equals(a.q.mul(2))).toBe(true);
  expect(family.projectiveCharacters(3)).toHaveLength(2);
  expect(Object.isFrozen(family.characters)).toBe(true);
  expect(Object.isFrozen(family.characters[0].connected.orthogonal)).toBe(true);
});

it('constructs both ordered extensions over an induced GSO row with a single projective exponent', () => {
  for (const form of forms) {
    for (const constituent of ['+', '-'] as const) {
      const family = a.goCharacterParameters(
        goOuterDatum(2, form),
        {
          residual: { ...plane, form },
          negative: plane,
          constituent,
          factors: [],
        },
        'omega',
      );
      expect(family.connected.map((row) => row.extension)).toEqual(['induced']);
      expect(family.characters.map((row) => row.extension)).toEqual([1, -1]);
      expect(family.projectiveCharacters(3)).toEqual([]);
      const lifts = family.projectiveCharacters(5n);
      expect(lifts.map((t) => t.exponents)).toEqual([[1n], [1n]]);
      for (const { character, exponents } of lifts) {
        const f = a.pgoCharacterExpression(goOuterDatum(2, form, true), character, {
          kind: 'square-outer',
          multiplier: one,
          scalarRoot: one,
          orthogonal: {
            kind: 'odd-field',
            cycles: [],
            plusOne: { rank: 1 },
            minusOne: { rank: 0 },
            minusDiscriminant: 1,
          },
        });
        expect(canonicalPolynomial(f.degree)).toEqual(canonicalPolynomial(family.degree));
        expect(
          f
            .specialize({ fieldSize: 5, character: exponents, eigenvalues: {} })
            .value.equals(6 * Number(character.extension)),
        ).toBe(true);
      }
    }
  }
});

it('solves descent on the original free residues and rejects invalid orbits before evaluating a class', () => {
  const family = a.goCharacterParameters(
    goOuterDatum(5, 'nonsplit'),
    {
      factors: [
        { degree: 1, sign: -1, partition: [3], character: 'u' },
        { degree: 1, sign: 1, partition: [1], character: 'v' },
      ],
      residual: plane,
    },
    'omega',
  );
  expect(family.characterCoordinates.map((c) => c.name)).toEqual(['u', 'v', 'omega']);
  expect(family.projectiveCondition.weights).toEqual([3, 1, 2]);
  // At q=13, 3k_u+k_v+2l=0 mod 12. Moving u by q+1 shifts l by -3 mod 6.
  expect(family.projectiveCharacters(13, [1, 1]).map((t) => t.exponents)).toEqual(
    Array.from({ length: 4 }, () => [1n, 1n, 4n]),
  );
  expect(family.projectiveCharacters(13, [15, 1])[0].exponents).toEqual([15n, 1n, 1n]);
  expect(family.projectiveCharacters(13, [-13, 1])[0].exponents).toEqual([-13n, 1n, 1n]);
  expect(family.projectiveCharacters(13, [1, 2])).toEqual([]);
  expect(() => family.projectiveCharacters(13, [1])).toThrow(/exponent|coordinate/);
  expect(() => family.projectiveCharacters(13, [7, 1])).toThrow(/orbit/);
  expect(() => family.projectiveCharacters(4, [1, 1])).toThrow(/odd/);
  expect(() => family.projectiveCharacters(15, [1, 1])).toThrow();
  const duplicate = a.goCharacterParameters(
    goOuterDatum(3, 'split'),
    {
      residual: plane,
      factors: [
        { degree: 1, sign: 1, partition: [1], character: 'v' },
        { degree: 1, sign: 1, partition: [1], character: 'w' },
      ],
    },
    'omega',
  );
  expect(() => duplicate.projectiveCharacters(7, [1, 5])).toThrow(/disjoint/);
});
