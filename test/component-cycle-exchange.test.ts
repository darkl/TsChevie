import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';
import { verifyComponentCycleExchange } from './fixtures/verify-component-cycle-exchange.ts';

const field = finiteField(3, 3);
const phi = [2, 3, 0, 1, 6, 7, 4, 5];
const exchange = [4, 5, 6, 7, 0, 1, 2, 3];

it('transports the split and anisotropic GL2 Green factors from all four choices of starting roots', () => {
  verifyComponentCycleExchange(api);
}, 60_000);

it('reads a three-cycle in pullback order on labeled GL3 returns', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H).product(H).product(H).product(H).product(H);
  const F = api.spets(W, [...phi, 10, 11, 8, 9]);
  const classes = api.unipotentClasses(F, 3);
  // The output on cycle zero reads the second leg of cycle one.
  // Output one reads cycle two and output two reads cycle zero.
  const sigma = [6, 7, 4, 5, 8, 9, 10, 11, 2, 3, 0, 1];
  const map = familyRationalClassPermutation(classes, sigma, field, W);
  const names = classes.rationalClassNamesAt(3);
  expect(map).toHaveLength(27);
  for (const [index, name] of names.entries()) {
    const [a, , b, , c] = name.split(',');
    expect(names[map![index]]).toEqual([b, b, c, c, a, a].join(','));
  }
});

it('intertwines the nontrivial diagram return on both unitary chains', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H).product(H).product(H);
  const F = api.spets(W, [2, 3, 1, 0, 6, 7, 5, 4]);
  const classes = api.unipotentClasses(F, 3);
  const map = familyRationalClassPermutation(
    classes,
    exchange.map((i) => F.phi[i]),
    field,
    W,
  );
  expect(map).toEqual([0, 3, 6, 1, 4, 7, 2, 5, 8]);
});

for (const reorder of [false, true]) {
  it(`returns SO4 orientations before exchanging columns, reversed paired basis = ${reorder}`, () => {
    const H = api.rootdatum('so', 4);
    let K = H;
    if (reorder) {
      K = new api.RootDatum([...H.simpleroots].reverse(), [...H.simplecoroots].reverse());
    }
    const W = H.product(H).product(K).product(K);
    const classes = api.unipotentClasses(api.spets(W, [3, 2, 1, 0, 6, 7, 4, 5]), 3);
    const sigma = [7, 6, 4, 5, 2, 3, 1, 0];
    const map = familyRationalClassPermutation(classes, sigma, field, api.rootdatum('so', 16));
    const labels = ['11,11,11,11', '11,2,11,2', '2,11,2,11', '2,2,2,2(11)', '2,2,2,2(2)'];
    const reverse = [0, 2, 1, 3, 4];
    const names = classes.rationalClassNamesAt(3);
    expect(map).toHaveLength(25);
    for (const [i, a] of labels.entries()) {
      for (const [j, b] of labels.entries()) {
        const index = names.indexOf(a + ',' + b);
        expect(index).toBeGreaterThanOrEqual(0);
        expect(names[map![index]]).toBe(labels[reverse[j]] + ',' + labels[reverse[i]]);
      }
    }
  });
}

it('requires matching returns, whole factors, and a certified action on rational labels', () => {
  const H = api.rootdatum('pgl', 3);
  const W = H.product(H).product(H).product(H);
  const unequal = api.unipotentClasses(api.spets(W, [2, 3, 1, 0, 6, 7, 4, 5]), 3);
  expect(familyRationalClassPermutation(unequal, exchange, field, W)).toBeUndefined();
  const split = api.unipotentClasses(api.spets(W, phi), 3);
  expect(familyRationalClassPermutation(split, [4, 1, 6, 3, 0, 5, 2, 7], field, W)).toBeUndefined();

  const sl = api.rootdatum('sl', 3);
  const coupled = sl.product(sl).product(sl).product(sl);
  const cyclic = api.unipotentClasses(api.spets(coupled, phi), 2);
  expect(
    familyRationalClassPermutation(cyclic, exchange, finiteField(2, 2), coupled),
  ).toBeUndefined();
  const so = api.rootdatum('so', 4);
  const vector = so.product(so).product(so).product(so);
  const orthogonal = api.unipotentClasses(api.spets(vector, phi), 3);
  expect(
    familyRationalClassPermutation(orthogonal, exchange, field, api.rootdatum('pso', 16)),
  ).toBeUndefined();
});
