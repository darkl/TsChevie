import * as kernel from '../src/unipotent/classical/ClassicalFamily.js';
import { expect, it, vi } from 'vitest';
import * as a from '../src/index.js';
import fixture from './fixtures/oracles/even-twisted-d-values.json' with { type: 'json' };

it('exposes the exact characteristic-two nonsplit field labels in every even field', () => {
  for (const r of fixture.cases) {
    const U = a.unipotentClasses(a.rootdatum('so-', r.dimension), 2);
    for (const q of [2, 4, 8]) {
      expect(U.rationalClassNamesAt(q)).toEqual(r.columnNames);
      expect(U.rationalClassesAt(q)).toEqual(r.rationalClasses);
      expect(U.springerSeriesAt(q)).toEqual(U.springerSeries);
    }
  }
});

it('keeps all three split SO8 classes on (2,2,2,2), including the two connected orientations', () => {
  const C = a.evenOrthogonalClassTypes(a.rootdatum('so', 8), { characteristic: 2, scope: 'all' });
  const infos = ['2222', '(2222)+', '(2222)-'].map((unipotentLabel) =>
    C.classInfo({ primary: [], plusOne: { rank: 4, form: 'split', unipotentLabel } }),
  );
  expect(infos.map((i) => i.plusOne?.partition)).toEqual([0, 1, 2].map(() => [2, 2, 2, 2]));
  expect(infos.map((i) => i.profile.orientation)).toEqual(['unique', 'even', 'odd']);
  expect(infos.map((i) => i.connectedLabels)).toEqual(
    ['2222', '(2222)+', '(2222)-'].map((plusOne) => [{ plusOne }]),
  );
  expect(infos.map((i) => i.componentGroupOrder)).toEqual([1n, 1n, 1n]);
  expect(infos[1].orthogonalName).toBe(infos[2].orthogonalName);
  expect(infos[0].orthogonalName).not.toBe(infos[1].orthogonalName);
  for (const info of infos) expect(info.classMultiplicity.equals(1)).toBe(true);
  const N = a.evenOrthogonalClassTypes(a.rootdatum('so-', 8), { characteristic: 2, scope: 'all' });
  expect(
    N.classInfo({ primary: [], plusOne: { rank: 4, form: 'nonsplit', unipotentLabel: '2222' } })
      .profile.orientation,
  ).toBe('unique');
  expect(() =>
    N.classInfo({ primary: [], plusOne: { rank: 4, form: 'nonsplit', unipotentLabel: '(2222)+' } }),
  ).toThrow(/label|class/);
});

// SO4+(q)=SL2(q) x SL2(q), SO4-(q)=SL2(q^2) at even q.
// A8, U4(2), O8+(2), O8-(2) in GAP3 supply ranks three and four.
it('counts connected SO classes independently in both Witt forms', () => {
  for (const [n, split, nonsplit] of [
    [2, 9, 5],
    [3, 14, 20],
    [4, 53, 39],
  ]) {
    expect(
      a
        .evenOrthogonalClassTypes(a.rootdatum('so', 2 * n), { characteristic: 2, scope: 'all' })
        .classCount(2),
    ).toBe(BigInt(split));
    expect(
      a
        .evenOrthogonalClassTypes(a.rootdatum('so-', 2 * n), { characteristic: 2, scope: 'all' })
        .classCount(2),
    ).toBe(BigInt(nonsplit));
  }
  for (const q of [4, 8]) {
    expect(
      a
        .evenOrthogonalClassTypes(a.rootdatum('so', 4), { characteristic: 2, scope: 'all' })
        .classCount(q),
    ).toBe(BigInt((q + 1) ** 2));
    expect(
      a
        .evenOrthogonalClassTypes(a.rootdatum('so-', 4), { characteristic: 2, scope: 'all' })
        .classCount(q),
    ).toBe(BigInt(q * q + 1));
  }
});

it('calibrates the split SO4 positive two-cycle on the two connected unipotent classes', () => {
  const C = a.evenOrthogonalClassTypes(a.rootdatum('so', 4), { characteristic: 2, scope: 'all' });
  const profile = (unipotentLabel: string) => ({
    primary: [],
    plusOne: { rank: 2, form: 'split' as const, unipotentLabel },
  });
  // Native second A1 is the pure coordinate swap. Its torus row is
  // (1+St) tensor (1-St). St=0 on the SL2 regular unipotent.
  const first = C.expression([1], profile('11,2'));
  const second = C.expression([1], profile('2,11'));
  expect(first.terms).toHaveLength(1);
  expect(second.terms).toHaveLength(1);
  expect(first.terms[0].coefficient.equals(a.q.add(1))).toBe(true);
  expect(second.terms[0].coefficient.equals(a.q.neg().add(1))).toBe(true);
  expect(C.expression([0], profile('11,2')).terms[0].coefficient).toEqual(
    second.terms[0].coefficient,
  );
  expect(C.expression([0], profile('2,11')).terms[0].coefficient).toEqual(
    first.terms[0].coefficient,
  );
  expect(first.conditions).toContainEqual({ kind: 'characteristic-is', prime: 2 });
});

it('uses the nonsplit SO4 return field and keeps a valid empty intersection distinct', () => {
  const N = a.evenOrthogonalClassTypes(a.rootdatum('so-', 4), { characteristic: 2, scope: 'all' });
  const identity = { primary: [], plusOne: { rank: 2, form: 'nonsplit' as const } };
  const regular = { ...identity, plusOne: { ...identity.plusOne, unipotentLabel: '22' } };
  expect(N.expression([], identity).terms[0].coefficient.equals(a.q.pow(2).add(1))).toBe(true);
  expect(N.expression([1], identity).terms[0].coefficient.equals(a.q.pow(2).neg().add(1))).toBe(
    true,
  );
  for (const w of [[], [1]])
    expect(N.expression(w, regular).terms[0].coefficient.equals(1)).toBe(true);
  const C = a.evenOrthogonalClassTypes(a.rootdatum('so', 8), { characteristic: 2, scope: 'all' });
  const f = C.expression([1, 2, 3], {
    primary: [{ degree: 1, sign: -1, partition: [1, 1, 1] }],
    plusOne: { rank: 1, form: 'nonsplit' },
  });
  expect(f.classExists(2)).toBe(true);
  expect(f.terms).toEqual([]);
});

it('counts classes without constructing Green or ICC factors', () => {
  const spy = vi.spyOn(kernel, 'classicalValueData');
  try {
    expect(
      a
        .evenOrthogonalClassTypes(a.rootdatum('so', 8), { characteristic: 2, scope: 'all' })
        .classCount(2),
    ).toBe(53n);
    expect(spy).not.toHaveBeenCalled();
  } finally {
    spy.mockRestore();
  }
});

// Independent group orders and complete class-size sums check the single
// connected centralizer factor, including both connected SO orientations.
it('accounts for every element exactly once in the connected SO class inventory', () => {
  for (const [rank, plus, minus] of [
    [2, 36, 60],
    [3, 20160, 25920],
    [4, 174182400, 197406720],
  ]) {
    for (const form of ['split', 'nonsplit'] as const) {
      const G = form === 'split' ? a.rootdatum('so', 2 * rank) : a.rootdatum('so-', 2 * rank);
      const C = a.evenOrthogonalClassTypes(G, { characteristic: 2, scope: 'all' });
      const order = BigInt(form === 'split' ? plus : minus);
      let sum = 0n;
      for (const info of C.specialize(2)) {
        const centralizer = info.centralizerOrderPolynomial.evaluate(2).toBigInt();
        expect(order % centralizer).toBe(0n);
        sum += info.classMultiplicity * (order / centralizer);
      }
      expect(sum).toBe(order);
    }
  }
});
