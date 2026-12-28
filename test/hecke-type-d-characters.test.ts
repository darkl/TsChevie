import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as typeB from '../src/hecke/characters/TypeBCharacterValues.js';
import { evenSignedWordClass } from '../src/unipotent/type-d/EvenSignedWords.js';
import { readFixture } from './fixtures/FixtureIO.ts';

const P = api.MultivariateLaurentPolynomial;
type Polynomial = api.MultivariateLaurentPolynomial;

it('retains the native D4 ordinary and split row/column labels', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4)));
  expect(table.family).toBe('D');
  expect(table.rowLabels).toEqual([
    '11+',
    '11-',
    '1.111',
    '.1111',
    '11.2',
    '1.21',
    '.211',
    '2+',
    '2-',
    '.22',
    '1.3',
    '.31',
    '.4',
  ]);
  expect(table.columnLabels).toEqual([
    '1111.',
    '11.11',
    '.1111',
    '211.',
    '1.21',
    '2.11',
    '22+',
    '22-',
    '.22',
    '31.',
    '.31',
    '4+',
    '4-',
  ]);
});

it('distinguishes both split D4 characters on both split class types coefficientwise', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4)));
  const q = P.variable('q');
  for (const [label, onFour] of [
    ['2', q.pow(2).mul(q.add(1))],
    ['11', q.add(1).neg()],
  ] as const) {
    const plus = table.rowLabels.indexOf(label + '+');
    const minus = table.rowLabels.indexOf(label + '-');
    for (const [cycle, difference] of [
      ['4', onFour],
      ['22', q.add(1).pow(2)],
    ] as const) {
      const positive = table.columnLabels.indexOf(cycle + '+');
      const negative = table.columnLabels.indexOf(cycle + '-');
      expect(
        table.value(plus, positive).sub(table.value(minus, positive)).toCanonical(['q']),
      ).toEqual(difference.toCanonical(['q']));
      expect(
        table.value(plus, negative).sub(table.value(minus, negative)).toCanonical(['q']),
      ).toEqual(difference.neg().toCanonical(['q']));
    }
    for (const [column, parameter] of table.columnParameters.entries()) {
      if (parameter.family === 'D' && parameter.degeneracy === undefined) {
        expect(table.value(plus, column).equals(table.value(minus, column))).toBe(true);
      }
    }
  }
});

it('orients the 2+ constituent by the trivial character of the first-end S4 parabolic', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4), 1));
  const words = api.allwords(new api.Coxeter('A', 3));
  for (const end of [0, 1] as const) {
    const frame = [end, 2, 3];
    const multiplicities = ['2+', '2-'].map((label) => {
      const row = table.rowLabels.indexOf(label);
      const total = words.reduce((sum, word) => {
        const cycle = evenSignedWordClass(
          4,
          word.map((s) => frame[s]),
        );
        const column = table.columnParameters.findIndex(
          (p) =>
            p.family === 'D' &&
            p.degeneracy === cycle.degeneracy &&
            JSON.stringify(p.bipartition) === JSON.stringify(cycle.partitions),
        );
        expect(column).toBeGreaterThanOrEqual(0);
        return sum + table.value(row, column).evaluate({}).toBigInt();
      }, 0n);
      expect(total % 24n).toBe(0n);
      return total / 24n;
    });
    if (end === 0) {
      expect(multiplicities).toEqual([1n, 0n]);
    } else {
      expect(multiplicities).toEqual([0n, 1n]);
    }
  }
});

it('retains the integral split correction at q=0', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4), 0));
  expect(
    ['11+', '11-'].map((row) =>
      ['4+', '4-'].map((column) =>
        table.value(table.rowLabels.indexOf(row), table.columnLabels.indexOf(column)).toString(),
      ),
    ),
  ).toEqual([
    ['-1', '0'],
    ['0', '-1'],
  ]);
});

it('specializes the generic two-root oracle at zero and nonmonomial second roots', () => {
  const f = readFixture(
    'hecke-type-d-characters.json',
    new URL('./fixtures/oracles/hecke-type-d-characters.json', import.meta.url),
  );
  const generic = f.cases.find((c) => c.name === 'D4-general');
  if (generic === undefined) {
    throw new Error('Missing generic D4 oracle');
  }

  const q = P.variable('q');
  const pairs: readonly (readonly [Polynomial, Polynomial])[] = [
    [q, P.of(0)],
    [q.add(1), q.sub(1)],
    [P.of(0), P.of(0)],
  ];
  for (const [a, b] of pairs) {
    const H = new api.HeckeAlgebra(
      new api.Coxeter('D', 4),
      Array.from({ length: 4 }, () => [a, b] as const),
    );
    const expected = generic.values.map((row) =>
      row.map((terms) =>
        terms
          .reduce((sum, [powers, coefficient]) => {
            expect(powers.every((power) => power >= 0)).toBe(true);
            const [n, d = '1'] = coefficient.split('/');
            return sum.add(
              a
                .pow(powers[0])
                .mul(b.pow(powers[1]))
                .mul(new api.Rational(BigInt(n), BigInt(d))),
            );
          }, P.of(0))
          .toCanonical(['q']),
      ),
    );
    expect(
      api.heckeCharacterTable(H).values.map((row) => row.map((value) => value.toCanonical(['q']))),
    ).toEqual(expected);
  }
});

it('preserves the caller D6 frame and both general ordered roots', () => {
  const W = new api.Coxeter('D', 6);
  const order = [3, 0, 5, 1, 4, 2];
  const moved = new api.Coxeter(order.map((i) => order.map((j) => W.cartan[i][j])));
  const a = P.variable('a');
  const b = P.variable('b');
  const algebra = (group: api.Coxeter) =>
    new api.HeckeAlgebra(
      group,
      group.rank.map(() => [a, b] as const),
    );
  const base = api.heckeCharacterTable(algebra(W));
  const H = algebra(moved);
  const table = api.heckeCharacterTable(H);
  expect(table.algebra).toBe(H);
  expect(table.rowParameters).toEqual(base.rowParameters);
  expect(table.columnParameters).toEqual(base.columnParameters);
  expect(table.classWords).toEqual(
    base.classWords.map((word) => word.map((s) => moved.cartantype[0][1][s])),
  );
  expect(table.values).toEqual(base.values);
});

it('prepares rank-ten metadata without traces, group enumeration or Green factors', () => {
  const traces = vi.spyOn(typeB, 'typeBCharacterEvaluator');
  const basis = vi.spyOn(api.HeckeAlgebra.prototype, 'basis');
  try {
    const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 10)));
    expect(table.rowLabels).toContain('.(10)');
    expect(table.columnLabels).toContain('(10)+');
    expect(table.columnLabels).toContain('(10)-');
    expect(table.classWords[0]).toEqual([]);
    expect(Object.isFrozen(table.rowParameters)).toBe(true);
    expect(traces).not.toHaveBeenCalled();
    expect(basis).not.toHaveBeenCalled();
  } finally {
    basis.mockRestore();
    traces.mockRestore();
  }
});

it('validates D indices and keeps cached character traces independent of Schur access', () => {
  const table = api.heckeCharacterTable(new api.HeckeAlgebra(new api.Coxeter('D', 4)));
  for (const bad of [-1, 0.5, NaN, Infinity, table.rowLabels.length]) {
    expect(() => table.value(bad, 0)).toThrow(/indices/);
    expect(() => table.value(0, bad)).toThrow(/indices/);
    expect(() => table.schurElement(bad)).toThrow(/indices/);
  }
  const traces = table.values;
  expect(table.schurElement(0)).toBe(table.schurElements[0]);
  expect(table.schurElements).toHaveLength(table.rowLabels.length);
  expect(table.values).toBe(traces);
});
