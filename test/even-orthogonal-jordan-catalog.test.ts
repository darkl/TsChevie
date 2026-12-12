import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as family from '../src/unipotent/classical/ClassicalFamily.js';
import * as fields from '../src/unipotent/FiniteField.js';
import {
  evenJordanTotals,
  evenVectorDatum,
  verifyEvenJordanLabels,
  verifyEvenJordanStrata,
  verifyEvenJordanTotals,
} from './fixtures/verify-even-orthogonal-jordan.ts';

for (const [i] of evenJordanTotals.entries()) {
  it('matches both exact SO count polynomials in rank ' + (i + 1), () =>
    verifyEvenJordanTotals(api, i + 1),
  );
}

it('counts the free spectrum and all four 4+4 Witt strata independently', () =>
  verifyEvenJordanStrata(api));
it('identifies only simultaneous flips of the two SO4 labels', () => verifyEvenJordanLabels(api));

for (const split of [true, false]) {
  it('splits exactly the full orthogonal orbits with no odd ±1 part, split=' + split, () => {
    const catalog = api.evenOrthogonalClassTypes(evenVectorDatum(api, 5, split), { scope: 'all' });
    const families = new Map<string, string[]>();
    for (const info of catalog.classTypes) {
      const bothEven = [info.plusOne, info.minusOne].every(
        (block) => block === undefined || block.partition.every((part) => part % 2 === 0),
      );
      let expected = ['unique'];
      if (bothEven) {
        expected = ['even', 'odd'];
      }
      const seen = families.get(info.orthogonalName) ?? [];
      expect(info.profile.orientation).toBe(expected[seen.length]);
      seen.push(info.profile.orientation);
      families.set(info.orthogonalName, seen);
      expect(catalog.classInfo(info.profile).name).toBe(info.name);
      expect(BigInt(info.connectedLabels.length) * info.componentStabilizerOrder).toBe(
        info.componentGroupOrder,
      );
      expect(Object.isFrozen(info.connectedLabels)).toBe(true);
    }
    for (const seen of families.values()) {
      if (seen[0] === 'unique') {
        expect(seen).toEqual(['unique']);
      } else {
        expect(seen).toEqual(['even', 'odd']);
      }
    }
  });

  for (const rank of [2, 3, 4]) {
    it('exhausts the rational class equation, rank ' + rank + ' split=' + split, () => {
      const input = evenVectorDatum(api, rank, split);
      const catalog = api.evenOrthogonalClassTypes(input, { scope: 'all' });
      const semi = api.evenOrthogonalClassTypes(input, { scope: 'semisimple' });
      for (const q of [3, 5]) {
        let mass = new api.Rational(0);
        const names: string[] = [];
        for (const entry of catalog.specialize(q)) {
          const order = entry.centralizerOrderPolynomial.evaluate(q).toBigInt();
          expect(order > 0n).toBe(true);
          mass = mass.add(new api.Rational(entry.classMultiplicity, order));
          if (entry.isSemisimple) {
            names.push(entry.name);
          }
        }
        expect(mass.equals(1)).toBe(true);
        expect(names.sort()).toEqual([...semi.specialize(q)].map((e) => e.name).sort());
        expect(catalog.classCount(q)).toBe(
          new api.LaurentPolynomial(evenJordanTotals[rank - 1][Number(!split)])
            .evaluate(q)
            .toBigInt(),
        );
      }
    });
  }

  it('agrees with independent rational torus splitting in both SO6 forms, split=' + split, () => {
    const input = evenVectorDatum(api, 3, split);
    const semi = api.evenOrthogonalClassTypes(input, { scope: 'semisimple' });
    const actual = [...semi.specialize(3)].flatMap((c) =>
      Array<string>(Number(c.classMultiplicity)).fill(c.centralizerOrderPolynomial.toString()),
    );
    const expected = api
      .semisimpleClasses(input, 3)
      .classes.map((c) => c.rationalClass.centralizerOrderPolynomial.toString());
    expect(actual.sort()).toEqual(expected.sort());
  });
}

it('retains both labels on one very-even block and fuses them in the presence of an odd part', () => {
  const a = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  const b = { ...a, unipotentLabel: '2,11' };
  const single = api.evenOrthogonalClassTypes(api.rootdatum('so', 4), { scope: 'all' });
  const first = single.classInfo({ primary: [], plusOne: a });
  const second = single.classInfo({ primary: [], plusOne: b });
  expect(first.name).not.toEqual(second.name);
  expect(first.orthogonalName).toEqual(second.orthogonalName);
  expect(first.connectedLabels).toEqual([{ plusOne: '11,2' }]);
  expect(second.connectedLabels).toEqual([{ plusOne: '2,11' }]);
  expect(second.componentGroupOrder).toBe(1n);
  const pair = api.evenOrthogonalClassTypes(api.rootdatum('so-', 8), { scope: 'all' });
  const distinct = ['2,2(11)', '2,2(2)'].map((unipotentLabel) => {
    const minusOne = { rank: 2, form: 'nonsplit', unipotentLabel } as const;
    const info = pair.classInfo({ primary: [], plusOne: a, minusOne });
    expect(info.profile.orientation).toBe('unique');
    expect(info.connectedLabels).toEqual([
      { plusOne: '11,2', minusOne: unipotentLabel },
      { plusOne: '2,11', minusOne: unipotentLabel },
    ]);
    expect(pair.classInfo({ primary: [], plusOne: b, minusOne }).name).toBe(info.name);
    return info.name;
  });
  expect(new Set(distinct).size).toBe(2);
});

it('uses multiplicity to select the Witt form of a repeated unitary primary', () => {
  const plus = api.evenOrthogonalClassTypes(api.rootdatum('so', 4), { scope: 'all' });
  const minus = api.evenOrthogonalClassTypes(api.rootdatum('so-', 4), { scope: 'all' });
  const profile = {
    primary: [{ degree: 1, sign: -1, partition: [2] }],
    orientation: 'odd',
  } as const;
  const info = plus.classInfo(profile);
  expect(info.classMultiplicity.toJSON()).toEqual({ valuation: 0, coefficients: ['-1/2', '1/2'] });
  expect(info.conditions[1]).toMatchObject({
    kind: 'orbit-capacity',
    degree: 1,
    sign: -1,
    required: 1,
  });
  expect(info.traceOrbits[0].degree).toBe(1);
  expect(info.parameter.cycles[0]).toMatchObject({
    multiplicity: 2,
    unipotentPartition: [2],
    element: { field: { degree: 2 } },
  });
  expect(info.centralizerOrderPolynomial.equals(new api.LaurentPolynomial([0, 1, 1]))).toBe(true);
  expect(info.connectedOrderPolynomial.equals(new api.LaurentPolynomial([0, -1, -1, 1, 1]))).toBe(
    true,
  );
  expect(() => minus.classInfo(profile)).toThrow(/Witt/);
  expect(() => plus.classInfo({ ...profile, orientation: 'unique' })).toThrow(/orientation/);
  expect(() => plus.classInfo({ primary: profile.primary })).toThrow(/orientation/);
  expect(() =>
    api.evenOrthogonalClassTypes(plus.group, { scope: 'semisimple' }).classInfo(profile),
  ).toThrow(/identity/);
});

it('checks labels, orientation, dimensions and field before accepting a profile', () => {
  const group = api.rootdatum('so', 4);
  const catalog = api.evenOrthogonalClassTypes(group, { scope: 'all' });
  const plusOne = { rank: 2, form: 'split', unipotentLabel: '11,2' } as const;
  expect(() => catalog.classInfo({ primary: [], plusOne, orientation: 'odd' })).toThrow(
    /orientation/,
  );
  expect(() =>
    catalog.classInfo({ primary: [], plusOne: { ...plusOne, form: 'nonsplit' } }),
  ).toThrow(/label/);
  expect(() => catalog.classInfo({ primary: [], plusOne: { ...plusOne, rank: 0 } })).toThrow(
    /rank/,
  );
  expect(() => catalog.classInfo({ primary: [], plusOne, minusOne: plusOne })).toThrow(/rank/);
  expect(() => catalog.classInfo({ primary: [] })).toThrow(/rank/);
  expect(() =>
    catalog.classInfo({ primary: [], minusOne: { rank: 2, form: 'split' }, orientation: 'even' }),
  ).toThrow(/orientation/);
  for (const size of [2, 4, 6, 15]) {
    expect(() => catalog.specialize(size)).toThrow(RangeError);
  }
  expect(() => api.evenOrthogonalClassTypes(api.rootdatum('spin', 8), { scope: 'all' })).toThrow(
    RangeError,
  );
  expect(api.evenOrthogonalClassTypes(group, { scope: 'regular' })).toBeInstanceOf(
    api.EvenOrthogonalClassCatalog,
  );
});

it('keeps trace requirements, labels and Frobenius data lazy without a field or Green tables', () => {
  const field = vi.spyOn(fields, 'finiteField').mockImplementation(() => {
    throw new Error('selected a field');
  });
  const values = vi.spyOn(family, 'classicalValueData').mockImplementation(() => {
    throw new Error('built values');
  });
  try {
    const input = api.rootdatum('so-', 40);
    const catalog = api.evenOrthogonalClassTypes(input, { scope: 'all' });
    expect(catalog.coset).toBe(input);
    const first = catalog.classTypes[Symbol.iterator]().next();
    expect(first.done).toBe(false);
    if (first.done === true) {
      throw new Error('The catalog is empty');
    }
    expect(first.value.profile.primary).toHaveLength(20);
    expect(first.value.isSemisimple).toBe(true);
    expect(first.value.parameter.cycles).toHaveLength(20);
    expect(first.value.conditions).toHaveLength(3);
    expect(values).not.toHaveBeenCalled();
    expect(field).not.toHaveBeenCalled();
  } finally {
    field.mockRestore();
    values.mockRestore();
  }
});
