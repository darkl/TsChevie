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

it('requires a commuting action that preserves the chosen return factor', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H);
  const classes = api.unipotentClasses(api.spets(W, [2, 3, 0, 1]), 3);
  const field = finiteField(3, 3);
  // The first action reverses just the second copy. The second rotates the orbit.
  expect(familyRationalClassPermutation(classes, [0, 1, 3, 2], field, W)).toBeUndefined();
  expect(familyRationalClassPermutation(classes, [2, 3, 0, 1], field, W)).toBeUndefined();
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
