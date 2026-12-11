import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import {
  verifySimultaneousTransport,
  verifySimultaneousReturn,
} from './fixtures/verify-simultaneous-transport.ts';

for (const q of [3, 5]) {
  it(`SO8 F${q}: retains two relative orientations with distinct signed Green sums`, () => {
    verifySimultaneousTransport(api, q);
  });
}

it('composes the same orthogonal action with a degree-two return factor', () => {
  verifySimultaneousReturn(api);
}, 60_000);

it('accepts rotation on PGL3 partitions and rejects a noncommuting action', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H);
  const classes = api.unipotentClasses(api.spets(W, [2, 3, 0, 1]), 3);
  const field = finiteField(3, 3);
  // The first action reverses just the second copy. The second rotates the orbit.
  expect(familyRationalClassPermutation(classes, [0, 1, 3, 2], field, W)).toBeUndefined();
  expect(familyRationalClassPermutation(classes, [2, 3, 0, 1], field, W)).toEqual([0, 1, 2]);
});

it('tests uniqueness on the return field before certifying a root-fixing action', () => {
  const H = api.rootdatum('sl', 3);
  const W = H.product(H);
  const classes = api.unipotentClasses(api.spets(W, [2, 3, 0, 1]), 2);
  // The regular class is unique in SL3(2) but has three rational labels in SL3(4).
  expect(classes.rationalClassesAt(2)).toHaveLength(5);
  expect(
    familyRationalClassPermutation(classes, [0, 1, 2, 3], finiteField(2, 2), W),
  ).toBeUndefined();
});

function involution(dimension: number, negativePairs: number) {
  const group = api.rootdatum('so', dimension);
  const coords = Array.from({ length: dimension / 2 }, (_, i) =>
    i < negativePairs ? new api.Rational(1, 2) : 0,
  );
  const splitting = api.rationalSemisimpleClasses(group, api.ss(group, coords), 3);
  return { group, splitting };
}

// In dimension 2 mod 4 the even Jordan sizes (of even multiplicity) cannot
// fill the space. Minus the identity on an odd summand centralizes u and
// has determinant -1, fixing each SO label. Group labels by support.
const sixSpace = [['1111'], ['211'], ['22(11)', '22(2)'], ['31'], ['4(11)', '4(2)']];
for (const branch of [0, 1]) {
  it(`SO12 branch ${branch}: both six-spaces keep every rational label`, () => {
    const { splitting } = involution(12, 3);
    const mixed = api.mixedClasses(splitting, branch);
    // Product columns order geometric supports first and their rational labels second.
    const labels = sixSpace.flatMap((left) =>
      sixSpace.flatMap((right) => left.flatMap((l) => right.map((r) => l + ',' + r))),
    );
    expect(mixed.classes.map((c) => c.members.map((r) => r.name))).toEqual(
      labels.map((label) => [label]),
    );
    expect(mixed.classes.every((c) => c.componentStabilizerOrder === 2n)).toBe(true);
  });

  it(`SO14 branch ${branch}: the D4 vector action fixes every accompanying six-space label`, () => {
    const { splitting } = involution(14, 3);
    const mixed = api.mixedClasses(splitting, branch);
    for (const label of sixSpace.flat()) {
      const orbits = mixed.classes.filter((c) =>
        c.members.some((r) => r.name.startsWith(label + ',')),
      );
      expect(orbits).toHaveLength(16 - 2 * branch);
      expect(orbits.flatMap((c) => c.members)).toHaveLength(18 - 4 * branch);
      expect(orbits.every((c) => c.members.every((r) => r.name.startsWith(label + ',')))).toBe(
        true,
      );
    }
  });

  it(`SO10 branch ${branch}: simultaneous transport through D2 and the vector lattice in A3`, () => {
    const { group, splitting } = involution(10, 2);
    const mixed = api.mixedClasses(splitting, branch);
    expect(mixed.connectedClasses).toHaveLength(7 * (5 - 2 * branch));
    expect(mixed.classes).toHaveLength(7 * (4 - branch));

    // Positive cycles 2,3 on split spaces, or one negative singleton in
    // each nonsplit space. At the chosen point use epsilon_G epsilon_T |G|_{p'}/|T|.
    const q2p = new api.LaurentPolynomial([1, 0, 1]);
    const q2m = new api.LaurentPolynomial([-1, 0, 1]);
    const q4m = new api.LaurentPolynomial([-1, 0, 0, 0, 1]);
    let word = [1, 3, 4];
    let degree = q2m.neg().mul(q2m).mul(q4m);
    let left = ['11,2', '2,11'];
    if (branch === 1) {
      word = [2, 0, 1, 2];
      degree = q2p
        .mul(q2p)
        .mul(new api.LaurentPolynomial([1, 1]))
        .mul(new api.LaurentPolynomial([1, 0, 0, 1]));
      left = ['2,2(11)'];
    }
    const torus = api.subspets(group, [], word);
    const intersection = api.semisimpleTorusIntersection(splitting, torus, branch);
    const index = intersection.points.findIndex(
      (p) => p.point.toJSON().join(',') === '1/2,1/2,0,0,0',
    );
    expect(index).toBeGreaterThanOrEqual(0);
    const charts = intersection.points.map((point) => ({
      point,
      argument: point.point.toJSON().map((c) => api.symbolicConstant(c === '0' ? 1 : -1)),
    }));
    function sum(name: string) {
      const selected = mixed.connectedClasses.find((row) => row.name === name)!;
      const expression = api.deligneLusztigContributionExpression(
        intersection,
        mixed.unipotentClasses,
        selected,
        charts,
      );
      return expression.terms[index].coefficient;
    }
    expect(sum('11,11,1111').equals(degree.mul(2))).toBe(true);
    for (const regular of ['4(11)', '4(2)']) {
      const orbit = mixed.classes.find((c) =>
        c.members.some((r) => r.name === left[0] + ',' + regular),
      )!;
      expect(orbit.members.map((r) => r.name)).toEqual(left.map((l) => l + ',' + regular));
      for (const r of orbit.members) {
        expect(sum(r.name).equals(2)).toBe(true);
      }
    }
  });
}

it('recognizes a vector lattice in the ambient chain frame as well', () => {
  const { splitting } = involution(6, 2);
  const split = api.mixedClasses(splitting, 0);
  expect(split.classes.map((c) => c.members.map((r) => r.name))).toEqual([
    ['11,11'],
    ['11,2', '2,11'],
    ['2,2(11)'],
    ['2,2(2)'],
  ]);
  expect(api.mixedClasses(splitting, 1).classes).toHaveLength(3);
});

it('requires both the integral vector lattice and an ambient isometry', () => {
  const so = api.rootdatum('so', 10);
  const field = finiteField(3, 3);
  const simplyConnected = api.unipotentClasses(api.rootdatum('sl', 4), 3);
  const vector = api.unipotentClasses(api.rootdatum('slmod', 4, 2), 3);
  expect(familyRationalClassPermutation(simplyConnected, [2, 1, 0], field, so)).toBeUndefined();
  expect(
    familyRationalClassPermutation(vector, [2, 1, 0], field, api.rootdatum('pgl', 4)),
  ).toBeUndefined();
  expect(familyRationalClassPermutation(vector, [1, 0, 2], field, so)).toBeUndefined();
});
