import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  mixedPlane,
  verifyMixedCatalogFormulas,
  verifyMixedParameters,
  verifySO9GreenAllocations,
} from './fixtures/verify-odd-orthogonal-formula.ts';

it('pins the exact mixed SO5 and SO7 sums on the existing parameter route', () => {
  verifyMixedParameters(api);
});

it('carries the rational labels and finite trace supply alongside each formal sum', () => {
  verifyMixedCatalogFormulas(api);
});

it('keeps the two SO9 Green products attached to their six distinct torus points', () => {
  verifySO9GreenAllocations(api);
});

it('distinguishes absent classes, empty intersections and cancellation at two points', () => {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 5), { scope: 'all' });
  const hit = catalog.expression([0], mixedPlane);
  const miss = catalog.expression([1], mixedPlane);
  expect(hit.classInfo.classMultiplicity.toJSON()).toEqual({
    valuation: 0,
    coefficients: ['-3/2', '1/2'],
  });
  expect(miss.classInfo.conditions).toEqual(hit.classInfo.conditions);
  expect(miss.conditions).toEqual(hit.conditions);
  for (const formula of [hit, miss]) {
    expect(formula.classExists(3n)).toBe(false);
    expect(formula.classExists(5)).toBe(true);
    expect(() => formula.classExists(15)).toThrow(/prime power/);
    expect(() => formula.classExists(4)).toThrow(/odd/);
    expect(() =>
      formula.specialize({ fieldSize: 3, eigenvalues: { x1: new api.Rational(1, 2) } }),
    ).toThrow(/regularity/);
  }
  const options = { fieldSize: 5, eigenvalues: { x1: new api.Rational(1, 4) } };
  const empty = miss.specialize(options);
  expect(empty.terms).toHaveLength(0);
  expect(empty.value.equals(0)).toBe(true);
  const cancellation = hit.specialize({ ...options, character: [0, 1] });
  expect(cancellation.terms).toHaveLength(2);
  expect(cancellation.terms.map((t) => t.coefficient)).toEqual([1n, 1n]);
  expect(cancellation.value.equals(0)).toBe(true);
  expect(hit.specialize(options).value.equals(2)).toBe(true);
});

it('preserves the coset, scope and point budget', () => {
  const coset = api.spets(api.rootdatum('so', 5));
  const all = api.oddOrthogonalClassTypes(coset, { scope: 'all' });
  const formula = all.expression([0], mixedPlane, 2);
  expect(formula.coset).toBe(coset);
  expect(formula.group).toBe(coset.W);
  expect(formula.weightFrame).toEqual(all.weightFrame);
  expect(Object.isFrozen(formula)).toBe(true);
  expect(() => all.expression([0], mixedPlane, 1)).toThrow(/maximumTerms/);
  const semi = api.oddOrthogonalClassTypes(coset, { scope: 'semisimple' });
  expect(() => semi.expression([1], mixedPlane)).toThrow(/identity unipotence/);
  expect(semi.expression([1], { ...mixedPlane, plusOne: { rank: 1 } }).classInfo.isSemisimple).toBe(
    true,
  );
});

it('retains fused and unfused connected labels even when the coefficients agree', () => {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 7), { scope: 'all' });
  const onFour = (form: 'split' | 'nonsplit', unipotentLabel: string, word: number[]) =>
    catalog.expression(word, {
      primary: mixedPlane.primary,
      plusOne: { rank: 0 },
      minusOne: { rank: 2, form, unipotentLabel },
    });
  const a = onFour('split', '11,2', [1]),
    b = onFour('split', '2,11', [1]);
  expect(a.classInfo.name).toBe(b.classInfo.name);
  expect(a.classInfo.minusOne?.labels).toEqual(['11,2', '2,11']);
  const c = onFour('nonsplit', '2,2(11)', [0, 1]),
    d = onFour('nonsplit', '2,2(2)', [0, 1]);
  expect(c.classInfo.name).not.toBe(d.classInfo.name);
  expect(c.terms).toEqual(d.terms);
  expect(c.terms).toEqual(a.terms);
});

it('checks the supply of distinct traces even when two blocks have different decorations', () => {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 7), { scope: 'all' });
  const formula = catalog.expression([], {
    primary: [
      { degree: 1, sign: 1, partition: [2] },
      { degree: 1, sign: 1, partition: [1] },
    ],
    plusOne: { rank: 0 },
  });
  expect(formula.terms).toHaveLength(24);
  expect(formula.classExists(5)).toBe(false);
  expect(formula.classExists(7)).toBe(true);
  expect(formula.classInfo.classMultiplicity.evaluate(7).toBigInt()).toBe(2n);
});

for (const [sign, order] of [
  [1, 4],
  [-1, 6],
] as const) {
  it(`agrees with rational mixed values on all SO5 and SO7 tori for a plane of sign ${sign}`, () => {
    const x1 = new api.Rational(1, order);
    for (const rank of [2, 3]) {
      const G = api.rootdatum('so', 2 * rank + 1);
      const catalog = api.oddOrthogonalClassTypes(G, { scope: 'all' });
      const torusPoint = api.ss(G, [x1, ...Array<number>(rank - 1).fill(0)]);
      const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, torusPoint, 5), 0);
      // The embedded B2 has reversed C2 coordinates. Its subregular
      // A(u) = C2 labels have the same order on the two supports 311 and 22.
      let columns = [['2', '2']];
      if (rank === 3) {
        columns = [
          ['311(11)', '22(11)'],
          ['311(2)', '22(2)'],
        ];
      }
      for (const torus of api.twistings(G, [])) {
        for (const [unipotentLabel, embedded] of columns) {
          const chosen = mixed.classes.find((c) => c.members[0].name === embedded);
          if (chosen === undefined) {
            throw new Error('Missing embedded unipotent class ' + embedded);
          }
          const formula = catalog.expression(torus.twistWord, {
            primary: [{ degree: 1, sign, partition: [1] }],
            plusOne: { rank: rank - 1, unipotentLabel },
          });
          for (const powers of [
            formula.coordinates.map(() => 0),
            formula.coordinates.map((_, i) => i + 1),
          ]) {
            const actual = formula.specialize({
              fieldSize: 5,
              eigenvalues: { x1 },
              character: powers,
            });
            const character = Array.from({ length: rank }, (_, j) =>
              formula.coordinateWeights.reduce((sum, row, i) => sum + powers[i] * row[j], 0),
            );
            const expected = api.deligneLusztigMixedValue(mixed, torus, chosen.index, {
              character,
            });
            expect(actual.value.equals(expected.value)).toBe(true);
          }
        }
      }
    }
  });
}
