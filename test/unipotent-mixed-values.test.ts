import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { repeatedTorusWord } from './fixtures/deligne-lusztig-repeated-cycles.ts';

const parameter = {
  kind: 'symplectic-involution' as const,
  plus: { rank: 2, unipotentLabel: '211(11)' },
  minus: { rank: 1, unipotentLabel: '2(11)' },
};

function coefficients(value: api.ValuePolynomial): readonly string[] {
  return Array.from({ length: Math.max(0, value.degree + 1) }, (_, i) =>
    String(value.coefficient(i)),
  );
}

describe('ordinary unipotent characters on symplectic involution sections', () => {
  it('returns exact coefficients including the nonuniform column in symbol order', () => {
    const result = api.unipotentCharacterValues(api.rootdatum('sp', 6), parameter);
    expect(result.characters.map((c) => c.parameter)).toEqual(
      [
        [[0, 3], [1]],
        [[1, 3], [0]],
        [[0, 1], [3]],
        [[0, 1, 3], []],
      ].map((rows) => ({ kind: 'symbol', symbol: new api.ClassicalSymbol([rows[0], rows[1]]) })),
    );
    expect(result.scalar.map(coefficients)).toEqual([
      ['1/2', '1/2', '1'],
      ['1/2', '1/2'],
      ['-1/2', '1/2', '-1'],
      ['-1/2', '1/2'],
    ]);
    expect(result.almost.map(coefficients)).toEqual([
      ['0', '1'],
      ['1', '0', '1'],
      [],
      ['0', '0', '1'],
    ]);
    expect(result.uniform.map(coefficients)).toEqual([
      ['1/2', '1/2', '1/2'],
      ['1/2', '1/2', '1/2'],
      ['-1/2', '1/2', '-1/2'],
      ['-1/2', '1/2', '-1/2'],
    ]);
    expect(result.specialize(5).scalar).toEqual([28n, 3n, -23n, 2n]);
  });

  it('distinguishes opposite rational labels with identical torus Deligne-Lusztig values', () => {
    const group = api.rootdatum('sp', 6);
    const opposite = { ...parameter, minus: { rank: 1, unipotentLabel: '2(2)' } };
    const first = api.unipotentCharacterValues(group, parameter);
    const second = api.unipotentCharacterValues(group, opposite);
    expect(second.specialize(5).scalar).toEqual([3n, 28n, 2n, -23n]);
    expect(first.uniform).toEqual(second.uniform);
    const torus = repeatedTorusWord([{ length: 3, sign: -1 }]);
    const expression = (label: string) =>
      api.deligneLusztigExpression(group, torus, {
        kind: 'symplectic',
        stratum: 'semisimple-cycles',
        cycles: [],
        selfDualBlocks: [
          {
            rank: 2,
            element: api.symbolicConstant(1),
            unipotentClass: { label: '211(11)', characteristic: 0 },
          },
          {
            rank: 1,
            element: api.symbolicConstant(-1),
            unipotentClass: { label, characteristic: 0 },
          },
        ],
      });
    expect(expression('2(11)').terms).toEqual(expression('2(2)').terms);
    expect(first.classOrbit).not.toEqual(second.classOrbit);
  });

  it('handles the rank-two boundary and regular unipotence in a higher-rank factor', () => {
    for (const n of [2, 4, 7]) {
      const result = api.unipotentCharacterValues(api.rootdatum('sp', 2 * n), {
        kind: 'symplectic-involution',
        plus: {
          rank: n - 1,
          unipotentLabel: ['', '', '2(11)', '', '6(11)', '', '', '(12)(11)'][n],
        },
        minus: { rank: 1, unipotentLabel: '2(11)' },
      });
      expect(result.scalar.map(coefficients)).toEqual([
        ['1/2', '1/2'],
        ['1/2', '-1/2'],
        ['-1/2', '-1/2'],
        ['-1/2', '1/2'],
      ]);
      expect(result.conditions).toEqual([{ kind: 'characteristic-not', prime: 2 }]);
      expect(result.specialize(3).scalar).toEqual([2n, -1n, -2n, 1n]);
    }
  });

  it('uses local E terms on even-rank Jordan strata and both identity factors', () => {
    const even = api.unipotentCharacterValues(api.rootdatum('sp', 6), {
      kind: 'symplectic-involution',
      plus: { rank: 2, unipotentLabel: '22(11)' },
      minus: { rank: 1, unipotentLabel: '11' },
    });
    expect(even.almost.map(coefficients)).toEqual([
      ['0', '2'],
      ['1', '0', '1'],
      ['0', '0', '1'],
      [],
    ]);
    const identity = api.unipotentCharacterValues(api.rootdatum('sp', 6), {
      ...parameter,
      plus: { rank: 2, unipotentLabel: '1111' },
      minus: { rank: 1, unipotentLabel: '11' },
    });
    expect(identity.specialize(3).scalar).toEqual([35n, 8n, 25n, -2n]);
  });

  it('validates rank, exact rational labels and field characteristic', () => {
    const group = api.rootdatum('sp', 6);
    expect(() =>
      api.unipotentCharacterValues(group, {
        ...parameter,
        plus: { rank: 2, unipotentLabel: '211' },
      }),
    ).toThrow(/rational/);
    expect(() =>
      api.unipotentCharacterValues(group, { ...parameter, plus: { rank: 0, unipotentLabel: '' } }),
    ).toThrow(/positive/);
    expect(() =>
      api.unipotentCharacterValues(group, {
        ...parameter,
        plus: { rank: 1, unipotentLabel: '11' },
      }),
    ).toThrow(/rank/);
    const result = api.unipotentCharacterValues(group, parameter);
    expect(() => result.specialize(4)).toThrow(/odd|characteristic/);
    expect(() => result.specialize(15)).toThrow(/prime/);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.scalar)).toBe(true);
    expect(Object.isFrozen(result.classOrbit.representatives[0])).toBe(true);
  });
});
