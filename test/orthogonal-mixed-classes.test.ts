import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import * as icc from '../src/unipotent/green/ICCTable.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import { orthogonalContributionFixtures } from './fixtures/orthogonal-mixed-classes.ts';
import {
  orthogonalMixedInput,
  verifyOrthogonalMixedClasses,
  verifyOrthogonalContribution,
} from './fixtures/verify-orthogonal-mixed-classes.ts';

for (const q of [3, 5, 9]) {
  it(`SO5 F${q}: complete rational orthogonal fusion`, () => {
    verifyOrthogonalMixedClasses(api, q);
  });
  for (const [i, fixture] of orthogonalContributionFixtures.entries()) {
    it(`SO5 F${q}: exact symbolic contribution ${i}`, () => {
      verifyOrthogonalContribution(api, fixture, q);
    });
  }
}

it('keeps equal-order tori distinct by their rational intersection', () => {
  const { group, splitting } = orthogonalMixedInput(api, 3);
  const positive = api.subspets(group, [], [1]);
  const signed = api.subspets(group, [], [0]);
  const orders = [positive, signed].map(
    (T) => api.semisimpleTorusIntersection(splitting, T, 0).torusOrder,
  );
  expect(orders[0]).toEqual(orders[1]);
  expect(
    [0, 1].map((i) => api.semisimpleTorusIntersection(splitting, positive, i).points.length),
  ).toEqual([1, 0]);
  expect(
    [0, 1].map((i) => api.semisimpleTorusIntersection(splitting, signed, i).points.length),
  ).toEqual([0, 1]);
});

it('transports the component fusion under reordered paired roots', () => {
  const { splitting } = orthogonalMixedInput(api, 5, [1, 0]);
  const mixed = api.mixedClasses(splitting, 0);
  expect(mixed.classes.map((cl) => cl.members.length)).toEqual([1, 2, 1, 1]);
  expect(mixed.componentActions[1].permutation).toEqual([0, 2, 1, 3, 4]);
});

it('uses the same odd orthogonal rule in higher-rank connected SO12', () => {
  const group = api.rootdatum('so', 13);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(
      group,
      Array.from({ length: 6 }, () => new api.Rational(1, 2)),
    ),
    3,
  );
  const split = api.mixedClasses(splitting, 0);
  expect(split.connectedClasses).toHaveLength(57);
  expect(split.classes).toHaveLength(54);
  const fused = split.classes.filter((cl) => cl.members.length === 2);
  expect(fused.map((cl) => cl.members.map((row) => row.name))).toEqual([
    ['222222+', '222222-'],
    ['4422+', '4422-'],
    ['66+', '66-'],
  ]);
  expect(split.classes.filter((cl) => cl.members.length === 1)).toHaveLength(51);
  const nonsplit = api.mixedClasses(splitting, 1);
  expect(nonsplit.classes).toHaveLength(51);
  expect(nonsplit.classes.every((cl) => cl.members.length === 1)).toBe(true);
});

it('composes the one actual component across two orthogonal factors', () => {
  const group = api.rootdatum('so', 8);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(group, [new api.Rational(1, 2), new api.Rational(1, 2), 0, 0]),
    3,
  );
  const split = api.mixedClasses(splitting, 0);
  expect(split.connectedClasses).toHaveLength(25);
  expect(split.classes).toHaveLength(17);
  const veryEven = split.classes.filter((cl) =>
    cl.members.every((row) =>
      ['11,2,11,2', '2,11,2,11', '11,2,2,11', '2,11,11,2'].includes(row.name),
    ),
  );
  expect(veryEven.map((cl) => cl.members.map((row) => row.name))).toEqual([
    ['11,2,11,2', '2,11,2,11'],
    ['11,2,2,11', '2,11,11,2'],
  ]);
  const nonsplit = api.mixedClasses(splitting, 1);
  expect(nonsplit.classes).toHaveLength(9);
  expect(nonsplit.classes.every((cl) => cl.members.length === 1)).toBe(true);
});

it('enumerates orthogonal labels independently of Green and ICC factorization', () => {
  const blocked = (): never => {
    throw new Error('Constructed value factors for class metadata');
  };
  const green = vi.spyOn(kernel, 'greenFactorization').mockImplementation(blocked);
  const factors = vi.spyOn(icc, 'exactICCSeriesData').mockImplementation(blocked);
  try {
    verifyOrthogonalMixedClasses(api, 5);
    expect(green).not.toHaveBeenCalled();
    expect(factors).not.toHaveBeenCalled();
  } finally {
    green.mockRestore();
    factors.mockRestore();
  }
});

it('keeps uncertified diagonal actions outside the orthogonal rule', () => {
  const classes = api.unipotentClasses(api.rootdatum('sl', 2), 3);
  expect(
    familyRationalClassPermutation(classes, [0], finiteField(3, 3), api.rootdatum('pgl', 2)),
  ).toBeUndefined();
});

it('certifies the embedded D4 natural action in its half-spin-oriented frame', () => {
  const group = api.rootdatum('so', 9);
  const splitting = api.rationalSemisimpleClasses(
    group,
    api.ss(
      group,
      Array.from({ length: 4 }, () => new api.Rational(1, 2)),
    ),
    3,
  );
  for (const selected of [0, 1]) {
    const mixed = api.mixedClasses(splitting, selected);
    expect(mixed.connectedClasses).toHaveLength(18 - 4 * selected);
    expect(mixed.classes).toHaveLength(16 - 2 * selected);
    expect(mixed.unipotentClasses.group).toBe(splitting.classes[selected].connectedFrobenius.W);
  }
});

it('requires an orthogonal isometry certificate rather than guessing a similitude action', () => {
  const classes = api.unipotentClasses(api.rootdatum('so', 4), 3);
  expect(
    familyRationalClassPermutation(classes, [1, 0], finiteField(3, 3), api.rootdatum('pgl', 4)),
  ).toBeUndefined();
});
