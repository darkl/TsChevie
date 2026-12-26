import { expect, it } from 'vitest';
import * as a from '../src/index.js';
import { goOuterDatum, type OrthogonalForm } from './fixtures/OrthogonalSimilitudes.ts';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const one = a.symbolicConstant(1);
const forms: readonly OrthogonalForm[] = ['split', 'nonsplit'];

function spinor(form: OrthogonalForm): a.GSOCharacter {
  const records = a.unipotentCharacters(goOuterDatum(2, form)).characters;
  const characterIndex = records.findIndex((record) => record.degree.equals(1));
  expect(characterIndex).toBeGreaterThanOrEqual(0);
  return {
    orthogonal: { residual: { rank: 2, form, characterIndex }, spinorTwist: true, factors: [] },
    extension: 1,
    multiplierCharacter: 'omega',
  };
}

it('induces the two multiplier lifts even when their SO restrictions agree', () => {
  for (const form of forms) {
    const G = goOuterDatum(2, form);
    const row = spinor(form);
    const identity = a
      .evenOrthogonalClassTypes(G, { scope: 'all' })
      .classInfo({ primary: [], plusOne: { rank: 2, form } }).parameter;
    const f = a.goInducedCharacterExpression(G, row, {
      kind: 'connected',
      class: { kind: 'square', multiplier: one, scalarRoot: one, orthogonal: identity },
    });
    expect(f.degree.equals(2)).toBe(true);
    expect(f.sources.map((s) => s.character.extension)).toEqual([1, -1]);
    expect(f.terms).toHaveLength(1);
    expect(f.terms[0].coefficient.equals(2)).toBe(true);
    const g = a.goInducedCharacterExpression(
      G,
      { ...row, extension: -1 },
      {
        kind: 'connected',
        class: {
          kind: 'nonsquare',
          multiplier: mu,
          scalarRoot: c,
          orientation: 'even',
          cycles: [],
          exchanged: { rank: 1, form },
        },
      },
    );
    expect(g.terms).toEqual([]);
    expect(g.sources.map((s) => s.character.extension)).toEqual([-1, 1]);
    expect(g.sources[0].terms).toHaveLength(1);
    expect(g.sources[0].parameter).toEqual(g.sources[1].parameter);
  }
});

it('annuls both improper components, validating the square scalar and projective twist', () => {
  const row = spinor('split');
  const G = goOuterDatum(2, 'split', true);
  const square = a.projectiveOrthogonalInducedCharacterExpression(G, row, {
    kind: 'square-outer',
    multiplier: mu,
    scalarRoot: one,
    orthogonal: {
      kind: 'odd-field',
      cycles: [],
      plusOne: { rank: 1 },
      minusOne: { rank: 0 },
      minusDiscriminant: 1,
    },
  });
  expect(square.terms).toEqual([]);
  expect(
    square.specialize({ fieldSize: 5, character: [0], eigenvalues: { mu: 0 } }).value.equals(0),
  ).toBe(true);
  expect(() =>
    square.specialize({ fieldSize: 5, character: [0], eigenvalues: { mu: new a.Rational(1, 2) } }),
  ).toThrow();
  const outer = {
    kind: 'nonsquare-outer',
    multiplier: mu,
    scalarRoot: c,
    exchanged: { rank: 0 },
    cycles: [{ length: 1, sign: 1, multiplicity: 1, element: one }],
  } as const;
  const nonsquare = a.projectiveOrthogonalInducedCharacterExpression(G, row, outer);
  const options = {
    fieldSize: 5,
    eigenvalues: { mu: new a.Rational(1, 4), c: new a.Rational(1, 8) },
  };
  expect(nonsquare.specialize({ ...options, character: [2] }).value.equals(0)).toBe(true);
  expect(() => nonsquare.specialize({ ...options, character: [1] })).toThrow(/scalar/);
});
