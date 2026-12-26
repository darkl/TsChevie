import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];
const zero = a.q.mul(0);

function row(characterIndex: number, extension: 1 | -1 = 1): a.GOUnipotentCharacter {
  return { row: 'unipotent', characterIndex, extension, multiplierCharacter: 'omega' };
}

function coefficient(
  expression: a.GONonsquareOuterCharacterExpression<a.GOUnipotentCharacter>,
): a.ValuePolynomial {
  expect(expression.terms.length).toBeLessThanOrEqual(1);
  return expression.terms[0]?.coefficient ?? zero;
}

it('orders the first height-three family on every rational 531 mark in both forms', () => {
  const fixtures = [
    readFixture(
      'unipotent-characters-d.json',
      new URL('./fixtures/oracles/unipotent-characters-d.json', import.meta.url),
    ),
    readFixture(
      'unipotent-characters-twisted-d.json',
      new URL('./fixtures/oracles/unipotent-characters-twisted-d.json', import.meta.url),
    ),
  ];
  const tuples = [
    a.q.pow(4).mul(3).add(a.q.pow(8)),
    a.q.pow(8).sub(a.q.pow(4)),
    a.q.pow(4).sub(a.q.pow(8)),
    a.q.pow(4).sub(a.q.pow(8)),
  ];
  const symbols: readonly a.SymbolRows[] = [
    [
      [1, 3, 5],
      [0, 2, 4],
    ],
    [[0, 1, 2, 3, 4, 5], []],
  ];
  const labels = ['531(11,11)', '531(11,2)', '531(2,11)', '531(2,2)'];
  for (const [i, form] of forms.entries()) {
    const group = goOuterDatum(9, form);
    let family = 'so';
    if (form === 'nonsplit') {
      family = 'so-';
    }
    const table = requiredFixture(
      fixtures[i].cases.find((entry) => entry.family === family && entry.rank === 9),
    );
    const index = [56, 185][i];
    const record = table.characters[index];
    expect(record.parameter.kind).toBe('symbol');
    expect(record.parameter.symbol).toBeDefined();
    const symbol = requiredFixture(record.parameter.symbol);
    expect(
      new a.ClassicalSymbol([symbol[0], symbol[1]]).equals(new a.ClassicalSymbol(symbols[i])),
    ).toBe(true);
    for (const [j, unipotentLabel] of labels.entries()) {
      const parameter: a.GONonsquareOuterClass = {
        multiplier: mu,
        scalarRoot: c,
        cycles: [],
        exchanged: { rank: 4, unipotentLabel },
      };
      for (const extension of [1, -1] as const) {
        const expression = a.goNonsquareOuterCharacterExpression(
          group,
          row(index, extension),
          parameter,
        );
        const expected = new a.RationalLaurentPolynomial(tuples[j].mul(extension * (-1) ** i), 4);
        expect(canonicalPolynomial(coefficient(expression))).toEqual(canonicalPolynomial(expected));
        expect(canonicalPolynomial(expression.degree)).toEqual(record.degree);
        expect(expression.character).toEqual(row(index, extension));
        expect(expression.terms[0].theta.argument).toEqual([mu.expression]);
        const projected = a.projectiveOrthogonalOuterCharacterExpression(
          goOuterDatum(9, form, true),
          row(index, extension),
          parameter,
        );
        expect(canonicalPolynomial(projected.terms[0].coefficient)).toEqual(
          canonicalPolynomial(expected),
        );
        expect(canonicalPolynomial(projected.degree)).toEqual(
          canonicalPolynomial(expression.degree),
        );
        expect(projected.characterConditions).toEqual([
          { kind: 'scalar-trivial', weights: [2], modulus: a.q.sub(1) },
        ]);
      }
    }
  }
});

it('specializes an ordered height-three row at small odd fields and enforces scalar descent', () => {
  const parameter: a.GONonsquareOuterClass = {
    multiplier: mu,
    scalarRoot: c,
    cycles: [],
    exchanged: { rank: 4, unipotentLabel: '531(11,2)' },
  };
  const expression = a.projectiveOrthogonalOuterCharacterExpression(
    goOuterDatum(9, 'split', true),
    row(56),
    parameter,
  );
  for (const q of [3, 5]) {
    const options: a.DeligneLusztigExpressionSpecialization = {
      fieldSize: q,
      character: [(q - 1) / 2],
      eigenvalues: { mu: new a.Rational(1, q - 1), c: new a.Rational(1, 2 * (q - 1)) },
    };
    expect(
      expression.specialize(options).value.equals(-(BigInt(q) ** 8n - BigInt(q) ** 4n) / 4n),
    ).toBe(true);
    if (q === 5) {
      expect(() => expression.specialize({ ...options, character: [1] })).toThrow(/scalar/);
    }
  }
});

function canonicalIndex(
  n: number,
  form: OrthogonalForm,
  name: a.GONonsquareOuterCharacter['row'],
): number {
  const records = a.unipotentCharacters(goOuterDatum(n, form)).characters;
  if (name === 'trivial' || name === 'steinberg') {
    let degree = a.q.pow(0);
    if (name === 'steinberg') {
      degree = a.q.pow(n * (n - 1));
    }
    return records.findIndex((record) => record.degree.equals(degree));
  }
  if (n === 3) {
    let degree = a.q.pow(2).add(a.q.pow(4));
    if (name === 'polar-s' || name === 'polar-s-dual') {
      degree = a.q.add(a.q.pow(2).mul((-1) ** Number(form === 'nonsplit'))).add(a.q.pow(3));
    }
    if (name.endsWith('-dual')) {
      let dual = zero;
      for (const [i, coefficient] of degree.coefficients.entries()) {
        dual = dual.add(a.q.pow(6 - degree.valuation - i).mul(coefficient));
      }
      degree = dual;
    }
    return records.findIndex((record) => record.degree.equals(degree));
  }
  let source: a.SymbolRows = [
    [1, n],
    [0, 1],
  ];
  if (name === 'polar-s' || name === 'polar-s-dual') {
    source = [[n - 1], [1]];
  }
  if (form === 'nonsplit') {
    source = [[0, 1, n], [1]];
    if (name === 'polar-s' || name === 'polar-s-dual') {
      source = [[1, n - 1], []];
    }
  }
  if (name.endsWith('-dual')) {
    const largest = Math.max(...source.flat());
    const complement = (row: readonly number[]): readonly number[] =>
      Array.from({ length: largest + 1 }, (_, i) => i).filter((i) => !row.includes(largest - i));
    source = [complement(source[1]), complement(source[0])];
  }
  const symbol = new a.ClassicalSymbol(source);
  return records.findIndex(
    (record) => record.parameter.kind === 'symbol' && record.parameter.symbol.equals(symbol),
  );
}

it('agrees with all six canonical selectors on semisimple and mixed supplied classes', () => {
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
  const rows: readonly a.GONonsquareOuterCharacter['row'][] = [
    'trivial',
    'steinberg',
    'polar-r',
    'polar-s',
    'polar-r-dual',
    'polar-s-dual',
  ];
  const cases: readonly (readonly [number, a.GONonsquareOuterClass])[] = [
    [3, { multiplier: mu, scalarRoot: c, cycles: [], exchanged: { rank: 1 } }],
    [3, { multiplier: mu, scalarRoot: c, cycles: [], exchanged: { rank: 1, unipotentLabel: '2' } }],
    [5, { multiplier: mu, scalarRoot: c, cycles: [], exchanged: { rank: 2 } }],
    [
      8,
      {
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 1 },
        cycles: [
          { length: 1, sign: 1, element: x, multiplicity: 2, unipotentPartition: [2] },
          { length: 1, sign: -1, element: z, multiplicity: 3, unipotentPartition: [1, 1, 1] },
        ],
      },
    ],
    [
      8,
      {
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 1 },
        cycles: [
          { length: 1, sign: 1, element: x, multiplicity: 2 },
          { length: 1, sign: -1, element: z, multiplicity: 3, unipotentPartition: [2, 1] },
        ],
      },
    ],
  ];
  for (const form of forms) {
    for (const [n, parameter] of cases) {
      const group = goOuterDatum(n, form);
      for (const name of rows) {
        const index = canonicalIndex(n, form, name);
        expect(index).toBeGreaterThanOrEqual(0);
        const fixed = a.goNonsquareOuterCharacterExpression(
          group,
          { row: name, extension: 1, multiplierCharacter: 'omega' },
          parameter,
        );
        const general = a.goNonsquareOuterCharacterExpression(group, row(index), parameter);
        expect(canonicalPolynomial(general.degree)).toEqual(canonicalPolynomial(fixed.degree));
        expect(general.terms).toEqual(fixed.terms);
      }
    }
  }
}, 20_000);

it('validates indices, graph stability, native marks and the computational budget before accepting a zero', () => {
  const group = goOuterDatum(4, 'split');
  const parameter: a.GONonsquareOuterClass = {
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [
      {
        length: 1,
        sign: 1,
        element: a.symbolicConstant(1),
        multiplicity: 3,
        unipotentPartition: [3],
      },
    ],
  };
  for (const index of [-1, 0.5, NaN, 1_000_000]) {
    expect(() => a.goNonsquareOuterCharacterExpression(group, row(index), parameter)).toThrow(
      /index/,
    );
  }
  const degenerate = a
    .unipotentCharacters(group)
    .characters.findIndex(
      (record) =>
        record.parameter.kind === 'symbol' &&
        record.parameter.symbol.rows[0].join(',') === record.parameter.symbol.rows[1].join(','),
    );
  expect(degenerate).toBeGreaterThanOrEqual(0);
  expect(() => a.goNonsquareOuterCharacterExpression(group, row(degenerate), parameter)).toThrow(
    /Clifford/,
  );
  const trivial = canonicalIndex(4, 'split', 'trivial');
  expect(() => a.goNonsquareOuterCharacterExpression(group, row(trivial), parameter, 0)).toThrow(
    /maximumTerms/,
  );
  expect(() => a.goNonsquareOuterCharacterExpression(group, row(trivial), parameter, 1)).toThrow(
    /maximumTerms/,
  );
  expect(() =>
    a.goNonsquareOuterCharacterExpression(group, row(trivial), {
      ...parameter,
      exchanged: { rank: 1, unipotentLabel: 'unknown' },
      cycles: [{ length: 1, sign: 1, element: a.symbolicConstant(1), multiplicity: 1 }],
    }),
  ).toThrow(/native/);
  const st = canonicalIndex(4, 'split', 'steinberg');
  const expression = a.projectiveOrthogonalOuterCharacterExpression(
    goOuterDatum(4, 'split', true),
    row(st),
    parameter,
  );
  expect(expression.terms).toEqual([]);
  expect(() =>
    expression.specialize({
      fieldSize: 5,
      character: [1],
      eigenvalues: {
        mu: new a.Rational(1, 4),
        c: new a.Rational(1, 8),
      },
    }),
  ).toThrow(/scalar/);
  expect(() =>
    expression.specialize({ fieldSize: 2, character: [0], eigenvalues: { mu: 0, c: 0 } }),
  ).toThrow();
  expect(() =>
    expression.specialize({ fieldSize: 5, character: [0], eigenvalues: { mu: 0, c: 0 } }),
  ).toThrow();
});

it('recovers the native rank-two rows on split and norm regular primaries', () => {
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
  for (const form of forms) {
    for (const sign of [1, -1] as const) {
      let element = a.symbolicConstant(1);
      if (sign === -1) {
        element = z;
      }
      const parameter: a.GONonsquareOuterClass = {
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 0 },
        cycles: [{ length: 1, sign, element, multiplicity: 1 }],
      };
      for (const name of ['trivial', 'steinberg'] as const) {
        const index = canonicalIndex(2, form, name);
        expect(index).toBeGreaterThanOrEqual(0);
        const expression = a.goNonsquareOuterCharacterExpression(
          goOuterDatum(2, form),
          row(index),
          parameter,
        );
        let expected = 1;
        if (name === 'steinberg') {
          expected = sign;
        }
        expect(coefficient(expression).equals(expected)).toBe(true);
      }
    }
  }
});

it('keeps the height-three row immutable and invariant under root choice and projective scalar relifts', () => {
  const parameter: a.GONonsquareOuterClass = {
    multiplier: mu,
    scalarRoot: c,
    cycles: [],
    exchanged: { rank: 4, unipotentLabel: '531(11,11)' },
  };
  const character = row(56);
  const original = a.projectiveOrthogonalOuterCharacterExpression(
    goOuterDatum(9, 'split', true),
    character,
    parameter,
  );
  const otherRoot = a.goNonsquareOuterCharacterExpression(goOuterDatum(9, 'split'), character, {
    ...parameter,
    scalarRoot: a.symbolicFrobenius(c),
  });
  expect(otherRoot.terms).toEqual(original.terms);
  const nu = a.symbolicElement('nu', { fieldDegree: 1 });
  const d = a.symbolicElement('d', { fieldDegree: 2 });
  const relift = a.projectiveOrthogonalOuterCharacterExpression(
    goOuterDatum(9, 'split', true),
    character,
    { ...parameter, multiplier: nu, scalarRoot: d },
  );
  const value = original.specialize({
    fieldSize: 7,
    character: [3],
    eigenvalues: { mu: new a.Rational(1, 6), c: new a.Rational(1, 12) },
  }).value;
  for (const root of [new a.Rational(1, 4), new a.Rational(3, 4)]) {
    expect(
      relift
        .specialize({
          fieldSize: 7,
          character: [3],
          eigenvalues: { nu: new a.Rational(1, 2), d: root },
        })
        .value.equals(value),
    ).toBe(true);
  }
  expect(Object.isFrozen(original.character)).toBe(true);
  expect(Object.isFrozen(original.parameter)).toBe(true);
  expect(Object.isFrozen(original.parameter.exchanged)).toBe(true);
  Object.assign(character, { characterIndex: 0, extension: -1 });
  expect(original.character.characterIndex).toBe(56);
  expect(original.character.extension).toBe(1);
});
