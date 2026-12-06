import { expect, it } from 'vitest';
import { RootDatum, rootdatum, unipotentClasses } from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { forkRevision, forkUrl } from './fixtures/verify.ts';

it('distinguishes SO from half-spin using the integral weight-lattice image', () => {
  const so = rootdatum('so', 12),
    halfspin = rootdatum('halfspin', 12);
  expect(so.rootLattice.quotient.torsion).toEqual([2n]);
  expect(halfspin.rootLattice.quotient.torsion).toEqual([2n]);
  expect(unipotentClasses(so, 3).classes).toHaveLength(31);
  expect(unipotentClasses(halfspin, 3).classes).toHaveLength(31);
  expect(unipotentClasses(halfspin, 3).springerSeries).toHaveLength(2);
  // Apply the unimodular shear x1 <- x1+x0 and its inverse dual to Y.
  const changed = new RootDatum(
    so.simpleroots.map((r) => r.map((x, i) => (i === 1 ? x + r[0] : x))),
    so.simplecoroots.map((r) => r.map((x, i) => (i === 0 ? x - r[1] : x))),
  );
  const a = unipotentClasses(so, 3),
    b = unipotentClasses(changed, 3);
  expect(b.group).toBe(changed);
  expect(b.classes).toEqual(a.classes);
  expect(b.springerSeries).toEqual(a.springerSeries);
  expect(b.rationalClassNames).toEqual(a.rationalClassNames);
});

it('keeps the complete twisted ambient datum and only the stable geometric classes', () => {
  const coset = rootdatum('so-', 8),
    twisted = unipotentClasses(coset, 3);
  expect(unipotentClasses(coset, 3)).toBe(twisted);
  expect(twisted.coset).toBe(coset);
  expect(twisted.group).toBe(coset.W);
  expect(twisted.classes.map((c) => c.name)).toEqual(
    unipotentClasses(rootdatum('so', 8), 3)
      .classes.filter((c) => !/[+-]$/.test(c.name))
      .map((c) => c.name),
  );
  expect(twisted.springerSeries[0].relativeFrobenius).toEqual([1, 0, 2, 3]);
  expect(Object.isFrozen(twisted.rationalClasses[0])).toBe(true);
  expect(Object.isFrozen(twisted.classes[0].componentGroupInvariantFactors)).toBe(true);
  expect(unipotentClasses(rootdatum('gpin-', 10), 3).group.rank).toBe(7);
  expect(unipotentClasses(rootdatum('pso-', 10), 3).group.rank).toBe(5);
});

it('leaves unchecked twists and component metadata explicit', () => {
  expect(unipotentClasses(rootdatum('so-', 8), 2).classes).toHaveLength(8);
  expect(unipotentClasses(rootdatum('3D4'), 3).classes).toHaveLength(6);
  expect(unipotentClasses(rootdatum('su', 4), 3).classes).toHaveLength(5);
  const splitA = unipotentClasses(rootdatum('gl', 3), 3);
  expect(splitA.rationalClasses).toEqual([
    [0, 0],
    [1, 0],
    [2, 0],
  ]);
  expect(splitA.rationalClassNames).toEqual(['111', '21', '3']);
  const unitary = unipotentClasses(rootdatum('su', 4), 3);
  expect(unitary.rationalClasses).toHaveLength(7);
  expect(unitary.rationalClassNames.slice(-2)).toEqual(['4(11)', '4(2)']);
  for (const group of [rootdatum('G2')]) {
    const uc = unipotentClasses(group, 3);
    expect(() => uc.rationalClasses).toThrow(/Rational-class metadata/);
    expect(() => uc.rationalClassNames).toThrow(/Rational-class metadata/);
  }
});

const inventory = readFixture(
  'odd-isogeny-inventory.json',
  new URL('./fixtures/oracles/odd-isogeny-inventory.json', import.meta.url),
);
it('keeps the full odd Spin and half-spin inventory separate from implementation parity', () => {
  expect(inventory.status).toBe('reference-only');
  expect(inventory.source).toMatchObject({ revision: forkRevision, url: forkUrl, license: 'MIT' });
  expect(
    inventory.cases.map((c) => [c.family, c.dimension, c.characteristic, c.fieldSize]),
  ).toEqual(
    [
      ['spin', 7],
      ['spin', 9],
      ['spin', 13],
      ['spin', 8],
      ['spin', 10],
      ['spin', 12],
      ['spin', 16],
      ['halfspin', 8],
      ['halfspin', 12],
      ['halfspin', 16],
    ].map(([f, n]) => [f, n, 3, 1]),
  );
  for (const c of inventory.cases) {
    expect('error' in c ? c.error : undefined).toBeUndefined();
    expect(
      c.classes.every(
        (x) => x.componentElementOrders.reduce((s, [, n]) => s + n, 0) === x.componentGroupOrder,
      ),
    ).toBe(true);
    const uc = unipotentClasses(rootdatum(c.family, c.dimension), 3);
    // Raw source component models remain diagnostic; normalized labels have
    // their own exact Spin B/D oracle and independent Clifford regressions.
    expect(uc.springerSeries.length).toBeGreaterThan(1);
    expect(uc.rationalClassesAt(3).length).toBe(
      uc.rationalClassCounts(3).reduce((a, b) => a + b, 0),
    );
  }
});

// Springer, IHES 30 (1966), Theorem 4.11: in good characteristic the
// regular centralizer is the center times a connected unipotent group.
// This independent Clifford computation checks its Spin10 cyclic structure.
type Blade = readonly [sign: number, support: number];
function cliffordProduct([signA, a]: Blade, [signB, b]: Blade): Blade {
  let sign = signA * signB;
  for (let i = 0; i < 10; i++) {
    if (a & (1 << i)) {
      for (let j = 0; j < i; j++) {
        if (b & (1 << j)) {
          sign = -sign;
        }
      }
    }
  }
  return [sign, a ^ b]; // Orthogonal generators square to +1; distinct ones anticommute.
}
it('independently identifies the regular Spin10 component as C4, not the oracle C2 x C2', () => {
  const volume: Blade = [1, (1 << 10) - 1];
  const square = cliffordProduct(volume, volume);
  expect(square).toEqual([-1, 0]);
  expect(cliffordProduct(square, square)).toEqual([1, 0]);
  for (let i = 0; i < 10; i++) {
    for (let j = i + 1; j < 10; j++) {
      const even: Blade = [1, (1 << i) | (1 << j)];
      expect(cliffordProduct(volume, even)).toEqual(cliffordProduct(even, volume));
    }
  }
  const spin = rootdatum('spin', 10);
  expect(spin.rootLattice.quotient.torsion).toEqual([4n]);
  expect(spin.corootLattice.quotient.torsion).toEqual([]);
  const source = requiredFixture(
    requiredFixture(
      inventory.cases.find((c) => c.family === 'spin' && c.dimension === 10),
    ).classes.find((c) => c.dimBu === 0),
  );
  expect(source.componentGroupInvariantFactors).toEqual([2, 2]);
  expect(source.componentElementOrders).toEqual([
    [1, 1],
    [2, 3],
  ]);
  expect(requiredFixture(source.componentGroupInvariantFactors).map(BigInt)).not.toEqual(
    spin.rootLattice.quotient.torsion,
  );
});

it('derives the Spin-minus regular rational-class counts from the full integral Frobenius', () => {
  const coset = rootdatum('spin-', 10),
    Q = coset.W.rootLattice;
  expect(Q.quotient.torsion).toEqual([4n]);
  const generator = [1, 0, 0, 0, 0];
  expect(Q.contains(generator.map((x) => 2 * x))).toBe(false);
  expect(Q.contains(generator.map((x) => 4 * x))).toBe(true);
  // The graph twist is -1 on X/Q, not the identity on C4.
  for (let j = 0; j < 5; j++) {
    const e = Array.from({ length: 5 }, (_, i) => Number(i === j));
    expect(Q.contains(coset.actCharacter(e).map((x, i) => x + e[i]))).toBe(true);
  }
  const fixture = readFixture(
    'twisted-spin-classes.json',
    new URL('./fixtures/oracles/twisted-spin-classes.json', import.meta.url),
  );
  for (const c of fixture.cases) {
    // H^1(F,C4)=C4/(F-1)C4 with F=-q; enumerate the image exactly.
    const image = new Set([0, 1, 2, 3].map((x) => ((((-c.fieldSize - 1) * x) % 4) + 4) % 4));
    const regular = c.classes.findIndex((x) => x.dimBu === 0);
    expect(c.rationalClasses.filter((x) => x.geometricClass === regular)).toHaveLength(
      4 / image.size,
    );
  }
});
