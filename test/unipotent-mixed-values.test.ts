import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture } from './fixtures/FixtureIO.ts';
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
    const torus = repeatedTorusWord([
      { length: 2, sign: -1 },
      { length: 1, sign: 1 },
    ]);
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
    expect(expression('2(11)').terms).toHaveLength(1);
    expect(expression('2(11)').terms[0].coefficient.equals(api.q.pow(2).neg().add(1))).toBe(true);
    expect(expression('2(11)').terms).toEqual(expression('2(2)').terms);
    expect(first.classOrbit).not.toEqual(second.classOrbit);
  });

  it('handles the rank-two boundary and regular unipotence in a higher-rank factor', () => {
    for (const [n, label] of [
      [2, '2(11)'],
      [4, '6(11)'],
      [7, '(12)(11)'],
    ] as const) {
      const result = api.unipotentCharacterValues(api.rootdatum('sp', 2 * n), {
        kind: 'symplectic-involution',
        plus: {
          rank: n - 1,
          unipotentLabel: label,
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
      expect(result.specialize(9).scalar).toEqual([5n, -4n, -5n, 4n]);
    }
  });

  it('uses local E terms on even-rank Jordan strata and both identity factors', () => {
    const even = api.unipotentCharacterValues(api.rootdatum('sp', 6), {
      kind: 'symplectic-involution',
      plus: { rank: 2, unipotentLabel: '22(11)' },
      minus: { rank: 1, unipotentLabel: '11' },
    });
    expect(even.almost.map(coefficients)).toEqual([['0', '2'], ['1'], ['0', '0', '1'], []]);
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

it('matches local E and O coefficients against every stored Sp4 and Sp6 rational Green column', () => {
  const fixture = readFixture(
    'classical-sp.json',
    new URL('./fixtures/oracles/classical-sp.json', import.meta.url),
  );
  expect(fixture.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  for (const rank of [2, 3]) {
    const entry = fixture.cases.find(
      (e) => e.family === 'sp' && e.dimension === 2 * rank && e.characteristic === 0,
    );
    expect(entry).toBeDefined();
    if (entry === undefined) {
      throw new Error('Missing exact symplectic oracle');
    }
    // For a signed cycle pair, |C_W(w)| is the product of (2d)^m m!
    // over positive and negative cycle lengths separately.
    const center = (pair: readonly (readonly number[])[]): bigint => {
      let value = 1n;
      for (const parts of pair) {
        for (const length of new Set(parts)) {
          const count = parts.filter((p) => p === length).length;
          for (let i = 1; i <= count; i++) {
            value *= BigInt(2 * length * i);
          }
        }
      }
      return value;
    };
    const expected = (
      column: number,
      relative: number,
      sign: boolean,
      vShift: number,
    ): ReadonlyMap<number, api.Rational> => {
      const coefficients = new Map<number, api.Rational>();
      for (const [row, name] of entry.greenRowNames.entries()) {
        if (!name.startsWith('C' + relative + ':')) {
          continue;
        }
        const pair = entry.rowBipartitions[row];
        let factor = 1n;
        if (sign && pair[1].length % 2 !== 0) {
          factor = -1n;
        }
        for (const [exponent, real, imaginary] of entry.green[row][column]) {
          expect(imaginary).toBe('0');
          expect((exponent - vShift) % 2).toBe(0);
          const power = (exponent - vShift) / 2 + 1;
          const [numerator, denominator = '1'] = real.split('/');
          const coefficient = new api.Rational(
            factor * BigInt(numerator),
            center(pair) * BigInt(denominator),
          );
          coefficients.set(
            power,
            (coefficients.get(power) ?? new api.Rational(0)).add(coefficient),
          );
        }
      }
      return new Map([...coefficients].filter(([, coefficient]) => !coefficient.equals(0)));
    };
    for (const [column, label] of entry.columnNames.entries()) {
      for (const [index, negativeLabel, relative, sign, shift] of [
        [2, '11', rank, true, 0],
        [3, '2(11)', rank - 1, false, 1],
      ] as const) {
        const actual = api.unipotentCharacterValues(api.rootdatum('sp', 2 * rank + 2), {
          kind: 'symplectic-involution',
          plus: { rank, unipotentLabel: label },
          minus: { rank: 1, unipotentLabel: negativeLabel },
        }).almost[index];
        const oracle = expected(column, relative, sign, shift);
        expect(actual.degree).toBe(Math.max(...oracle.keys()));
        for (let power = 0; power <= actual.degree; power++) {
          expect(String(actual.coefficient(power))).toBe(String(oracle.get(power) ?? 0));
        }
      }
    }
  }
});
