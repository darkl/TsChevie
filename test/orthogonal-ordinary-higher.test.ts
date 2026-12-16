import { expect, it, vi } from 'vitest';
import * as a from '../src/index.js';
import * as tables from '../src/unipotent/green/ValueTables.js';
import * as icc from '../src/unipotent/green/ICCTable.js';

function sourceValue(rank: number, label: string, source: number, relative: number) {
  const G = a.rootdatum('so-', 2 * rank);
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  const parameter = C.classInfo({
    primary: [],
    plusOne: { rank, form: 'nonsplit', unipotentLabel: label },
  }).parameter;
  const catalog = a.unipotentCharacters(G);
  const index = catalog.almostHarishChandraSeries[source].characterIndices[relative];
  const family = catalog.families.find((f) => f.characterIndices.includes(index))!;
  const weights = family.fourier[family.characterIndices.indexOf(index)];
  let value = new a.RationalLaurentPolynomial(0);
  for (const [i, characterIndex] of family.characterIndices.entries()) {
    const f = a.orthogonalCharacterExpression(
      G,
      { characteristic: 2, factors: [], residual: { rank, form: 'nonsplit', characterIndex } },
      parameter,
    );
    expect(f.group).toBe(G.W);
    expect(f.coset).toBe(G);
    expect(f.terms.every((t) => t.theta.argument.length === 0)).toBe(true);
    const atTwo = f.terms.reduce((v, t) => v.add(t.coefficient.evaluate(2)), new a.Rational(0));
    expect(f.specialize({ fieldSize: 2, eigenvalues: {} }).value.equals(atTwo)).toBe(true);
    for (const term of f.terms) {
      const p =
        'denominator' in term.coefficient
          ? term.coefficient
          : new a.RationalLaurentPolynomial(term.coefficient);
      value = new a.RationalLaurentPolynomial(
        value.numerator
          .mul(p.denominator * weights[i].denominator)
          .add(p.numerator.mul(value.denominator * weights[i].numerator)),
        value.denominator * p.denominator * weights[i].denominator,
      );
    }
  }
  return value;
}

it.each([
  [4, '62(11)', 1, 0, 1, 2],
  [16, '[14][10]62(11,11,11)', 2, 0, -1, 20],
  [17, '[16][10]62(11,11,11)', 2, 1, -1, 20],
] as const)(
  'evaluates the ordered D%i source through the public SO entry point',
  (rank, label, source, relative, sign, degree) => {
    const fullTable = vi.spyOn(tables, 'unipotentValues').mockImplementation(() => {
      throw new Error('A supplied-class formula must not allocate the full unipotent table');
    });
    const ICC = vi.spyOn(icc, 'iccTable').mockImplementation(() => {
      throw new Error('An ordinary value does not require an ICC table');
    });
    try {
      expect(sourceValue(rank, label, source, relative).equals(a.q.pow(degree).mul(sign))).toBe(
        true,
      );
      expect(fullTable).not.toHaveBeenCalled();
      expect(ICC).not.toHaveBeenCalled();
    } finally {
      fullTable.mockRestore();
      ICC.mockRestore();
    }
  },
  240000,
);

// Asai's negative one-cohook restriction sends (012345|68) to
// (0123457|6) with coefficient +1. In the latter family the ordered
// D16 cuspidal Fourier entry is -1/8. Its marked value is -q^20.
// Averaging with the cuspidal component character annihilates the other
// seven local systems, so the unaveraged signed sum is +q^20.
it('carries the new source into a mixed SO34 ordinary value on all eight rational marks', () => {
  const G = a.rootdatum('so', 34);
  const catalog = a.unipotentCharacters(G);
  const symbol = new a.ClassicalSymbol([
    [0, 1, 2, 3, 4, 5],
    [6, 8],
  ]);
  const characterIndex = catalog.characters.findIndex(
    (c) => c.parameter.kind === 'symbol' && c.parameter.symbol.equals(symbol),
  );
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
  let sum = new a.RationalLaurentPolynomial(0);
  for (const [i, mark] of [
    '11,11,11',
    '11,11,2',
    '11,2,11',
    '11,2,2',
    '2,11,11',
    '2,11,2',
    '2,2,11',
    '2,2,2',
  ].entries()) {
    const parameter = C.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [1] }],
      plusOne: { rank: 16, form: 'nonsplit', unipotentLabel: '[14][10]62(' + mark + ')' },
    }).parameter;
    const f = a.orthogonalCharacterExpression(
      G,
      {
        characteristic: 2,
        factors: [],
        residual: { rank: 17, characterIndex },
      },
      parameter,
    );
    expect(f.characterConditions).toEqual([]);
    expect(f.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
    const sign = [1, -1, 1, -1, -1, 1, -1, 1][i];
    for (const term of f.terms) {
      expect(term.theta.argument).toEqual([]);
      const p =
        'denominator' in term.coefficient
          ? term.coefficient
          : new a.RationalLaurentPolynomial(term.coefficient);
      sum = new a.RationalLaurentPolynomial(
        sum.numerator.mul(p.denominator).add(p.numerator.mul(sum.denominator * BigInt(sign))),
        sum.denominator * p.denominator,
      );
    }
  }
  expect(sum.equals(a.q.pow(20))).toBe(true);
}, 240000);

// On the split 7531 return column the special row has Fourier denominator 8.
// The lower heights at formal q=1 (delta=1) contribute 3-4. Integrality
// forces +1 at height four. Only that height distinguishes the top local sign.
it('orders the GSO32 exchange at the first higher cuspidal source', () => {
  const G = a.rootdatum('so', 32);
  const symbol = new a.ClassicalSymbol([
    [1, 3, 5, 7],
    [0, 2, 4, 6],
  ]);
  const characterIndex = a
    .unipotentCharacters(G)
    .characters.findIndex(
      (c) => c.parameter.kind === 'symbol' && c.parameter.symbol.equals(symbol),
    );
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  const f = a.gsoCharacterExpression(
    G,
    {
      orthogonal: { factors: [], residual: { rank: 16, form: 'split', characterIndex } },
      multiplierCharacter: 'omega',
      extension: 1,
    },
    {
      kind: 'nonsquare',
      orientation: 'even',
      multiplier: a.symbolicElement('mu', { fieldDegree: 1 }),
      scalarRoot: a.symbolicElement('c', { fieldDegree: 2 }),
      cycles: [],
      exchanged: { rank: 8, form: 'split', unipotentLabel: '7531(11,11,11)' },
    },
    500000,
  );
  expect(f.terms).toHaveLength(2);
  const plain = f.terms.find((t) => !t.quadraticMinusOne)!.coefficient;
  const delta = f.terms.find((t) => t.quadraticMinusOne)!.coefficient;
  expect(String(plain.coefficient(20))).toBe('1/8');
  expect(String(delta.coefficient(14))).toBe('-1/2');
  expect(String(plain.evaluate(1))).toBe('1/2');
  expect(String(delta.evaluate(1))).toBe('-1/2');
}, 240000);
