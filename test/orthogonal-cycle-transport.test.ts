import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import { verifyOrthogonalCycleTransport } from './fixtures/verify-orthogonal-cycle-transport.ts';

it('keeps both SO4 labels and all projective transports from either starting triple', () => {
  verifyOrthogonalCycleTransport(api);
}, 60_000);

const field = finiteField(3, 3);
const swap = [2, 3, 0, 1];
const reversed = [3, 2, 1, 0];
for (const [phi, action] of [
  [swap, reversed],
  [reversed, swap],
]) {
  it(`returns the orthogonal normalizer through [${phi}] before reading the fork`, () => {
    const H = api.rootdatum('so', 4);
    const W = H.product(H);
    const classes = api.unipotentClasses(api.spets(W, phi), 3);
    const ambient = api.rootdatum('so', 8);
    // Relative to F, exactly one of the two block exchanges reverses
    // the two rulings of the hyperbolic four-space. The other is pure F.
    expect(classes.rationalClassNamesAt(3)).toEqual([
      '11,11,11,11',
      '11,2,11,2',
      '2,11,2,11',
      '2,2,2,2(11)',
      '2,2,2,2(2)',
    ]);
    expect(familyRationalClassPermutation(classes, phi, field, ambient)).toEqual([0, 1, 2, 3, 4]);
    expect(familyRationalClassPermutation(classes, action, field, ambient)).toEqual([
      0, 2, 1, 3, 4,
    ]);
    // The cuspidal A1 x A1 block distinguishes the regular rational labels,
    // even though every ordinary row has value 1 on both.
    const table = api.greenTable(classes, { fieldSize: 3, exact: true });
    const q2 = new api.LaurentPolynomial([0, 0, 1]);
    expect(table.scalar[4][3].toRationalPolynomial().equals(q2)).toBe(true);
    expect(table.scalar[4][4].toRationalPolynomial().equals(q2.neg())).toBe(true);
    expect(table.scalar[1][1].toRationalPolynomial().equals(q2.add(1))).toBe(true);
    expect(table.scalar[1][2].toRationalPolynomial().equals(q2.neg().add(1))).toBe(true);
  });
}

it('retains both regular labels when the return itself exchanges the two rulings', () => {
  const H = api.rootdatum('so', 4);
  const W = H.product(H);
  const ambient = api.rootdatum('so', 9);
  // Interchanging the starting block moves the single reversal to the other leg.
  for (const phi of [
    [2, 3, 1, 0],
    [3, 2, 0, 1],
  ]) {
    const classes = api.unipotentClasses(api.spets(W, phi), 3);
    expect(classes.rationalClassNamesAt(3)).toEqual(['11,11,11,11', '2,2,2,2(11)', '2,2,2,2(2)']);
    const returned = familyRationalClassPermutation(classes, phi, field, ambient);
    expect(returned).toEqual([0, 1, 2]);
    const table = api.greenTable(classes, { fieldSize: 3, exact: true });
    const q2 = new api.LaurentPolynomial([0, 0, 1]);
    expect(table.scalar[0][0].toRationalPolynomial().equals(q2.mul(q2).add(1))).toBe(true);
    expect(table.scalar[2][returned![1]].toRationalPolynomial().equals(q2)).toBe(true);
    expect(table.scalar[2][returned![2]].toRationalPolynomial().equals(q2.neg())).toBe(true);
  }
});

it('returns a rotation through the full length of a three-copy orbit', () => {
  const H = api.rootdatum('so', 4);
  const W = H.product(H).product(H);
  const classes = api.unipotentClasses(api.spets(W, [2, 3, 4, 5, 0, 1]), 3);
  // A reflection on the perpendicular line balances three fork swaps.
  const ambient = api.rootdatum('so', 13);
  expect(familyRationalClassPermutation(classes, [5, 4, 1, 0, 3, 2], field, ambient)).toEqual([
    0, 2, 1, 3, 4,
  ]);
});

it('exchanges the complete PGL3 cycles and keeps the isogeny guards', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H).product(H).product(H);
  const classes = api.unipotentClasses(api.spets(W, [2, 3, 0, 1, 6, 7, 4, 5]), 3);
  expect(familyRationalClassPermutation(classes, [4, 5, 6, 7, 0, 1, 2, 3], field, W)).toEqual([
    0, 3, 6, 1, 4, 7, 2, 5, 8,
  ]);

  const so = api.rootdatum('so', 4);
  const orthogonal = api.unipotentClasses(api.spets(so.product(so), swap), 3);
  // Moving one A1 of each SO4 breaks both integral lattice blocks.
  expect(
    familyRationalClassPermutation(orthogonal, [2, 1, 0, 3], field, api.rootdatum('so', 8)),
  ).toBeUndefined();
  // A projective ambient lattice cannot certify the natural isometry.
  expect(
    familyRationalClassPermutation(orthogonal, swap, field, api.rootdatum('pso', 8)),
  ).toBeUndefined();

  // An SO factor in the last two coordinates cannot certify the paired
  // roots of the first block, even with the right total ambient rank.
  const unrelated = api.rootdatum('pso', 4).product(api.rootdatum('so', 5));
  expect(familyRationalClassPermutation(orthogonal, swap, field, unrelated)).toBeUndefined();

  const sl = api.rootdatum('sl', 3);
  const pair = sl.product(sl);
  const cyclic = api.unipotentClasses(api.spets(pair, swap), 2);
  // The order-three component labels in SL3(4) need their own field action.
  expect(familyRationalClassPermutation(cyclic, swap, finiteField(2, 2), pair)).toBeUndefined();
});
