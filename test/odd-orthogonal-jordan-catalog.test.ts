import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as fields from '../src/unipotent/FiniteField.js';
import * as family from '../src/unipotent/classical/ClassicalFamily.js';
import {
  verifyOddJordanTotals,
  verifyOddJordanLabels,
  verifyOddJordanExpressions,
  oddJordanTotals,
} from './fixtures/verify-odd-orthogonal-jordan.ts';

for (const row of oddJordanTotals) {
  const rank = row.length - 1;
  it('matches the independent semisimple and total count polynomials in rank ' + rank, () =>
    verifyOddJordanTotals(api, rank),
  );
}
for (const rank of [2, 3] as const) {
  it('matches each rational label above both Witt forms in rank ' + rank, () =>
    verifyOddJordanLabels(api, rank),
  );
  for (const q of [3, 5]) {
    it(
      'exhausts the SO' +
        (2 * rank + 1) +
        '(' +
        q +
        ') class equation with exact centralizer orders',
      () => {
        const g = api.rootdatum('so', 2 * rank + 1);
        const all = api.oddOrthogonalClassTypes(g, { scope: 'all' });
        const semi = api.oddOrthogonalClassTypes(g, { scope: 'semisimple' });
        const catalog = [...all.specialize(q)];
        let mass = new api.Rational(0);
        let total = 0n;
        for (const info of catalog) {
          const order = info.centralizerOrderPolynomial.evaluate(q).toBigInt();
          expect(order > 0n).toBe(true);
          total += info.classMultiplicity;
          mass = mass.add(new api.Rational(info.classMultiplicity, order));
        }
        expect(mass.equals(1)).toBe(true);
        expect(total).toBe(all.classCount(q));
        expect(total).toBe(
          new api.LaurentPolynomial(oddJordanTotals[rank - 1]).evaluate(q).toBigInt(),
        );
        expect(semi.classCount(q)).toBe(BigInt(q ** rank + q ** (rank - 1)));
        expect(
          catalog
            .filter((c) => c.isSemisimple)
            .map((c) => c.name)
            .sort(),
        ).toEqual([...semi.specialize(q)].map((c) => c.name).sort());
      },
    );
  }
}
it('checks each semisimple centralizer against independent rational-torus enumeration in SO7(3)', () => {
  const g = api.rootdatum('so', 7);
  const entries = api.oddOrthogonalClassTypes(g, { scope: 'semisimple' }).specialize(3);
  const actual = [...entries].flatMap((c) =>
    Array<string>(Number(c.classMultiplicity)).fill(c.centralizerOrderPolynomial.toString()),
  );
  const expected = api
    .semisimpleClasses(g, 3)
    .classes.map((c) => c.rationalClass.centralizerOrderPolynomial.toString());
  expect(actual.sort()).toEqual(expected.sort());
});
it('sums both signed SO4 transports and keeps empty intersections separate', () =>
  verifyOddJordanExpressions(api));

it('compensates both orientations on the +1 block without changing its unipotent class', () => {
  const g = api.rootdatum('so', 7);
  const catalog = api.oddOrthogonalClassTypes(g, { scope: 'all' });
  for (const label of ['11,2', '2,11']) {
    for (const [unipotentLabel, partition, expected] of [
      ['11', [1, 1, 1], [2, -2]],
      ['2', [3], [2]],
    ] as const) {
      const info = catalog.classInfo({
        primary: [],
        plusOne: { rank: 1, unipotentLabel },
        minusOne: { rank: 2, form: 'split', unipotentLabel: label },
      });
      expect(info.minusOne?.partition).toEqual([2, 2]);
      expect(info.minusOne?.labels).toEqual(['11,2', '2,11']);
      expect(info.plusOne.partition).toEqual(partition);
      const f = api.deligneLusztigExpression(g, [0, 2], info.parameter);
      expect(f.terms).toHaveLength(1);
      expect(f.terms[0].theta.argument).toEqual([
        { kind: 'constant', value: 1 },
        { kind: 'constant', value: -1 },
      ]);
      expect(f.terms[0].coefficient.equals(new api.LaurentPolynomial(expected))).toBe(true);
    }
  }
});

it('computes the +1 discriminant from all unitary multiplicities and the even Witt type', () => {
  const catalog = api.oddOrthogonalClassTypes(api.rootdatum('so', 9), { scope: 'all' });
  for (const form of ['split', 'nonsplit'] as const) {
    for (const partition of [[1], [2], [1, 1]]) {
      const info = catalog.classInfo({
        primary: [{ degree: 1, sign: -1, partition }],
        plusOne: { rank: 3 - partition.reduce((s, x) => s + x, 0) },
        minusOne: { rank: 1, form },
      });
      let sign = 1;
      if (form === 'nonsplit') {
        sign = -sign;
      }
      if (partition.reduce((s, x) => s + x, 0) % 2 === 1) {
        sign = -sign;
      }
      expect(info.plusOne.discriminantSign).toBe(sign);
    }
  }
});

it('keeps distinct trace choices, decorations and q-free existence conditions in repeated GL/U blocks', () => {
  const g = api.rootdatum('so', 7);
  const catalog = api.oddOrthogonalClassTypes(g, { scope: 'all' });
  const entry = catalog.classInfo({
    primary: [
      { degree: 1, sign: 1, partition: [2] },
      { degree: 1, sign: 1, partition: [1] },
    ],
    plusOne: { rank: 0 },
  });
  expect(entry.classMultiplicity.toJSON()).toEqual({
    valuation: 0,
    coefficients: ['15/4', '-2', '1/4'],
  });
  expect(entry.conditions[1]).toEqual({
    kind: 'orbit-capacity',
    degree: 1,
    sign: 1,
    required: 2,
    available: catalog.orbitCount(1, 1),
  });
  expect(entry.classMultiplicity.evaluate(5).toBigInt()).toBe(0n);
  expect(entry.classMultiplicity.evaluate(7).toBigInt()).toBe(2n);
  expect(entry.traceOrbits).toHaveLength(2);
  const f = api.deligneLusztigExpression(g, [], entry.parameter);
  expect(f.terms).toHaveLength(24);
  expect(f.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  expect(() =>
    f.specialize({
      fieldSize: 5,
      eigenvalues: { x1: new api.Rational(1, 4), x2: new api.Rational(3, 4) },
    }),
  ).toThrow(/regularity/);
  for (const sign of [1, -1] as const) {
    const info = catalog.classInfo({
      primary: [{ degree: 1, sign, partition: [2] }],
      plusOne: { rank: 1, unipotentLabel: '2' },
    });
    const formula = api.deligneLusztigExpression(g, [2], info.parameter);
    expect(formula.terms).toHaveLength(2);
    expect(formula.terms.every((t) => t.coefficient.equals(1))).toBe(true);
  }
});
it('lazily retains rational orientation pairs in arbitrary rank and leaves the regular API unchanged', () => {
  const spies = [vi.spyOn(fields, 'finiteField'), vi.spyOn(family, 'classicalValueData')];
  try {
    const g = api.rootdatum('so', 17);
    const catalog = api.oddOrthogonalClassTypes(api.spets(g), { scope: 'all' });
    expect(catalog.classTypes[Symbol.iterator]().next().done).toBe(false);
    const info = catalog.classInfo({
      primary: [],
      plusOne: { rank: 2, unipotentLabel: '311(2)' },
      minusOne: { rank: 6, form: 'split', unipotentLabel: '4422-' },
    });
    expect(info.minusOne?.labels).toEqual(['4422+', '4422-']);
    expect(info.plusOne.labels).toEqual(['311(2)']);
    expect(info.componentStabilizerOrder).toBe(1n);
    expect(Object.isFrozen(info.parameter)).toBe(true);
    expect(spies.every((s) => s.mock.calls.length === 0)).toBe(true);
  } finally {
    for (const s of spies) {
      s.mockRestore();
    }
  }
  expect(api.oddOrthogonalClassTypes(api.rootdatum('so', 5)).classCount(5)).toBe(19n);
});

it('rejects unsupported fields, incoherent profiles, nonidentity decorations in semisimple scope and absent nonsplit labels', () => {
  const g = api.rootdatum('so', 5);
  const all = api.oddOrthogonalClassTypes(g, { scope: 'all' });
  const semi = api.oddOrthogonalClassTypes(g, { scope: 'semisimple' });
  expect(() => all.specialize(4)).toThrow(/odd/);
  expect(() => all.classInfo({ primary: [], plusOne: { rank: 1 } })).toThrow(/rank/);
  expect(() =>
    all.classInfo({
      primary: [],
      plusOne: { rank: 0 },
      minusOne: { rank: 2, form: 'nonsplit', unipotentLabel: '11,2' },
    }),
  ).toThrow(/label/);
  expect(() => semi.classInfo({ primary: [], plusOne: { rank: 2, unipotentLabel: '5' } })).toThrow(
    /semisimple/,
  );
  expect(() =>
    semi.classInfo({ primary: [{ degree: 1, sign: -1, partition: [2] }], plusOne: { rank: 0 } }),
  ).toThrow(/semisimple/);
  const info = semi.classInfo({ primary: [], plusOne: { rank: 2 } });
  expect(() =>
    api
      .deligneLusztigExpression(g, [], info.parameter)
      .specialize({ fieldSize: 4, eigenvalues: {} }),
  ).toThrow(/characteristic/);
});
