import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { baseFieldOrdinaryTerms } from './fixtures/BaseFieldOrdinaryTerms.ts';

const reference = readFixture(
  'classical-sp.json',
  new URL('./fixtures/oracles/classical-sp.json', import.meta.url),
);
const source = requiredFixture(
  reference.cases.find((c) => c.family === 'sp' && c.dimension === 12 && c.characteristic === 0),
);
const sourceRow = source.sourceUnipotentNames.indexOf('B6');
const sourceSymbol = [[0, 1, 2, 3, 4], []];
const G0 = a.rootdatum('sp', 12);
const coreIndex = a
  .unipotentCharacters(G0)
  .characters.findIndex(
    (c) =>
      c.parameter.kind === 'symbol' &&
      JSON.stringify(c.parameter.symbol.rows) === JSON.stringify(sourceSymbol),
  );

// Exact q-polynomials transcribed from the pinned, independently generated
// CHEVIE ordinary B6 row. The original sparse fixture uses v with q=v^2.
// This is unipotent input to a separate finite parabolic induction, not output
// of the ordinary evaluator or its Green/Fourier/Levi helpers.
const cases = [
  { label: '4422(11,2)', numerator: [] as readonly number[], denominator: 1 },
  { label: '4422(2,2)', numerator: [1], denominator: 1 },
  { label: '422211(11,11)', numerator: [1, -2, 1], denominator: 4 },
  { label: '422211(11,2)', numerator: [1, -4, 5, -2], denominator: 4 },
] as const;

function coreValue(selected: (typeof cases)[number]): a.RationalLaurentPolynomial {
  return new a.RationalLaurentPolynomial(
    new a.LaurentPolynomial(selected.numerator, 7),
    selected.denominator,
  );
}
function point(partition: readonly number[], label: string): a.SymplecticSemisimpleCycleParameter {
  return {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    multiplier: a.symbolicElement('mu', { fieldDegree: 1 }),
    cycles: [
      {
        length: 1,
        sign: 1,
        multiplicity: partition.reduce((s, d) => s + d, 0),
        element: a.symbolicElement('x', { fieldDegree: 1 }),
        unipotentPartition: partition,
      },
    ],
    selfDualBlocks: [
      {
        rank: 6,
        element: a.symbolicElement('rho', { fieldDegree: 1 }),
        unipotentClass: { characteristic: 0, label },
      },
    ],
  };
}
function row(m: number, steinberg: boolean = false): a.SymplecticJordanCharacter {
  return {
    characteristic: 0,
    multiplierCharacter: 'omega',
    residual: { rank: 6, characterIndex: coreIndex },
    factors: [
      {
        degree: 1,
        sign: 1,
        partition: steinberg ? Array<number>(m).fill(1) : [m],
        character: 'eta',
      },
    ],
  };
}

/** Literal subspace counts for GL1/GL2; GL Steinberg uses its semisimple p-part. */
function expectedCounts(
  m: 1 | 2,
  regular: boolean,
  steinberg: boolean,
): readonly (readonly number[])[] {
  if (m === 1) return [[1], [1]];
  if (!steinberg) return regular ? [[1], [1], [1]] : [[1], [1, 1], [1]];
  return regular
    ? [[], [1], []]
    : [
        [0, 1],
        [1, 1],
        [0, 1],
      ];
}
function compare(
  expression: a.SymplecticCharacterExpressionData,
  sourceValue: a.RationalLaurentPolynomial,
  counts: readonly (readonly number[])[],
  xName: string = 'x',
): void {
  const terms = baseFieldOrdinaryTerms(expression, xName);
  const m = counts.length - 1;
  const keys: string[] = [];
  for (const [k, polynomial] of counts.entries()) {
    if (polynomial.length === 0 || sourceValue.isZero) continue;
    const key = JSON.stringify([2 * k - m, m - k]);
    keys.push(key);
    const expected = new a.RationalLaurentPolynomial(
      sourceValue.numerator.mul(new a.LaurentPolynomial(polynomial)),
      sourceValue.denominator,
    );
    const actual = terms.get(key);
    expect(actual, key).toBeDefined();
    const size = Math.max(actual!.length, expected.degree + 1);
    expect(
      Array.from({ length: size }, (_, d) => String(actual![d] ?? new a.Rational(0))),
      key,
    ).toEqual(Array.from({ length: size }, (_, d) => String(expected.coefficient(d))));
  }
  expect([...terms.keys()].sort()).toEqual(keys.sort());
}

it('pins the independent defect-five unipotent input before testing any ordinary value', () => {
  expect(reference.source.revision).toBe('a0a6890387c924be4e12cf6857c9ede87456be10');
  expect(reference.fieldSizeRelation).toBe('q=v^2');
  expect(sourceRow).toBeGreaterThanOrEqual(0);
  expect(source.unipotentSymbols[sourceRow]).toEqual(sourceSymbol);
  expect(coreIndex).toBeGreaterThanOrEqual(0);
  expect(a.unipotentCharacters(G0).characters[coreIndex].name).toBe('B6');
  for (const selected of cases) {
    const j = source.columnNames.indexOf(selected.label);
    expect(j).toBeGreaterThanOrEqual(0);
    const value = coreValue(selected);
    const expected = value.isZero
      ? []
      : value.coefficients.flatMap((c, d) =>
          c.equals(0) ? [] : [[2 * (value.valuation + d), String(c), '0']],
        );
    expect(source.unipotent[sourceRow][j]).toEqual(expected);
  }
});

it.each([1, 2] as const)(
  'checks actual ordinary induction with allocated GL%i cycles',
  (m) => {
    const G = a.rootdatum('csp', 2 * (m + 6));
    for (const selected of cases) {
      for (const regular of [false, true]) {
        const partition = regular ? [m] : Array<number>(m).fill(1);
        for (const steinberg of [false, true]) {
          const expression = a.symplecticCharacterExpression(
            G,
            row(m, steinberg),
            point(partition, selected.label),
          );
          compare(expression, coreValue(selected), expectedCounts(m, regular, steinberg));
          expect(expression.character.residual).toEqual({ rank: 6, characterIndex: coreIndex });
          expect(expression.parameter.selfDualBlocks?.[0].unipotentClass?.label).toBeDefined();
          expect(expression.selfDualUnipotentOrbit?.representatives).toHaveLength(
            selected.label.startsWith('422211') ? 2 : 1,
          );
        }
      }
    }
  },
  20000,
);

it('keeps class existence separate from the higher-defect value and its zero terms', () => {
  const G = a.rootdatum('csp', 16);
  const catalog = a.symplecticClassTypes(G, { characteristic: 0, multiplierSquareClass: 'square' });
  const profile = {
    primary: [{ degree: 1, sign: 1 as const, partition: [2] }],
    selfDual: [{ root: 'plus' as const, rank: 6, unipotentLabel: '4422(11,2)' }],
  };
  const info = catalog.classInfo(profile);
  const value = a.symplecticCharacterExpression(G, row(2), info.parameter);
  compare(value, coreValue(cases[0]), [[1], [1], [1]], 'x1');
  expect(info.classMultiplicity.evaluate(3).toBigInt()).toBe(0n);
  expect(info.classMultiplicity.evaluate(5).toBigInt()).toBeGreaterThan(0n);
  expect(
    value
      .specialize({
        fieldSize: 5,
        character: [1, -1],
        eigenvalues: { mu: 0, rho: 0, x1: new a.Rational(1, 4) },
      })
      .value.equals(0),
  ).toBe(true);
  expect(() => a.symplecticCharacterExpression(G, row(2), point([2], '4422(unmarked)'))).toThrow();
}, 20000);

it('descends the same higher-defect ordinary rows without summing scalar lifts', () => {
  const P = a.rootdatum('psp', 16);
  const catalog = a.projectiveSymplecticClassTypes(P, { characteristic: 0, scope: 'all' });
  for (const selected of cases) {
    for (const regular of [false, true]) {
      const partition = regular ? [2] : [1, 1];
      const info = catalog.classInfo({
        primary: [{ degree: 1, sign: 1, partition }],
        selfDual: [{ root: 'plus', rank: 6, unipotentLabel: selected.label }],
        multiplierSquareClass: 'square',
        scalarOrder: 1,
      });
      expect(info.classExists(5)).toBe(true);
      for (const steinberg of [false, true]) {
        const expression = a.symplecticCharacterExpression(P, row(2, steinberg), info.parameter);
        compare(expression, coreValue(selected), expectedCounts(2, regular, steinberg), 'x1');
        expect(expression.characterConditions).toContainEqual({
          kind: 'scalar-trivial',
          weights: [2, 2],
          modulus: a.q.sub(1),
        });
        const p = coreValue(selected).evaluate(5);
        const factor = steinberg ? (regular ? 1 : -4) : regular ? -1 : 4;
        const options = {
          fieldSize: 5,
          character: [1, -1],
          eigenvalues: { mu: 0, rho: 0, x1: new a.Rational(1, 4) },
        };
        const expected = a.CyclotomicNumber.of(p.mul(factor));
        expect(expression.specialize(options).value.equals(expected)).toBe(true);
        expect(
          expression
            .specialize({
              ...options,
              eigenvalues: {
                mu: new a.Rational(1, 2),
                rho: new a.Rational(1, 4),
                x1: new a.Rational(1, 2),
              },
            })
            .value.equals(expected),
        ).toBe(true);
        expect(() => expression.specialize({ ...options, character: [1, 0] })).toThrow(/scalar/);
      }
    }
  }
}, 20000);

it('checks exact prime-power character phases only after the symbolic comparison', () => {
  const P = a.rootdatum('psp', 16);
  const catalog = a.projectiveSymplecticClassTypes(P, { characteristic: 0, scope: 'all' });
  const selected = cases[2];
  for (const regular of [false, true]) {
    const partition = regular ? [2] : [1, 1];
    const info = catalog.classInfo({
      primary: [{ degree: 1, sign: 1, partition }],
      selfDual: [{ root: 'plus', rank: 6, unipotentLabel: selected.label }],
      multiplierSquareClass: 'square',
      scalarOrder: 1,
    });
    for (const steinberg of [false, true]) {
      const expression = a.symplecticCharacterExpression(P, row(2, steinberg), info.parameter);
      for (const q of [7, 9, 25]) {
        expect(info.classExists(q)).toBe(true);
        const zeta = a.CyclotomicNumber.rootOfUnity(q - 1);
        const ends = zeta.pow(2).add(zeta.pow(-2));
        let factor = ends.add(q + 1);
        if (regular) factor = ends.add(1);
        if (steinberg) factor = regular ? a.CyclotomicNumber.of(1) : ends.mul(q).add(q + 1);
        const expected = factor.mul(coreValue(selected).evaluate(q));
        const actual = expression.specialize({
          fieldSize: q,
          character: [1, -1],
          eigenvalues: { mu: 0, rho: 0, x1: new a.Rational(1, q - 1) },
        });
        expect(actual.value.equals(expected)).toBe(true);
      }
    }
  }
}, 20000);
