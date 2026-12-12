import assert from 'node:assert/strict';
import { orthogonalPlaneOrder } from './ProjectiveSymplecticJordanOracle.ts';

/** Installed and source API boundary for the mixed adjoint-symplectic catalog. */
export type ProjectiveSymplecticJordanAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'projectiveSymplecticClassTypes' | 'projectiveLinearClassTypes' | 'q'
>;

/** Replay full small-group inventories and the independent rational Witt-decoration control. */
export function verifyProjectiveSymplecticJordan(api: ProjectiveSymplecticJordanAPI): void {
  for (const q of [2, 3, 4, 5, 7, 8, 9]) {
    let characteristic: 0 | 2 = 0;
    if (q % 2 === 0) {
      characteristic = 2;
    }
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2), {
      scope: 'all',
      characteristic,
    });
    const pgl = api.projectiveLinearClassTypes(api.rootdatum('pgl', 2), { scope: 'all' });
    const actual = new Map<string, bigint>(),
      expected = new Map<string, bigint>();
    for (const entry of catalog.specialize(q)) {
      const key = entry.profile.scalarOrder + '|' + entry.centralizerOrder.evaluate(q);
      actual.set(key, (actual.get(key) ?? 0n) + entry.classMultiplicity);
    }
    for (const entry of pgl.specialize(q)) {
      const key = entry.profile.scalarOrder + '|' + entry.centralizerOrder;
      expected.set(key, (expected.get(key) ?? 0n) + entry.classMultiplicity);
    }
    assert.deepEqual(actual, expected);
  }
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const input = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 1 as const,
  };
  const info = catalog.classInfo(input);
  const exchanged = catalog.classInfo({
    ...input,
    selfDual: input.selfDual.map((block) => {
      let root: 'plus' | 'minus' = 'plus';
      if (block.root === 'plus') {
        root = 'minus';
      }
      return { ...block, root };
    }),
  });
  assert.equal(info.name, exchanged.name);
  assert(Object.isFrozen(info));
  assert(Object.isFrozen(info.profile.selfDual));
  assert(Object.isFrozen(info.rationalScalarAction));
  assert.equal(info.rationalScalarAction.selfDualFixed, false);
  assert.equal(info.classMultiplicity.evaluate(3).toBigInt(), 1n);
  assert.equal(
    catalog
      .classInfo({ ...input, scalarOrder: 2 })
      .classMultiplicity.evaluate(3)
      .toBigInt(),
    0n,
  );
  const plus = orthogonalPlaneOrder(3, [1, 2]),
    minus = orthogonalPlaneOrder(3, [1, 1]);
  assert.equal(info.centralizerOrder.evaluate(3).toBigInt(), 3n ** 6n * plus * minus);
  assert(info.centralizerOrder.equals(api.q.pow(6).mul(api.q.pow(2).sub(1)).mul(4)));

  for (const [q, rank] of [
    [3, 2],
    [3, 3],
    [5, 2],
    [2, 2],
    [4, 2],
  ] as const) {
    let characteristic: 0 | 2 = 0;
    if (q % 2 === 0) {
      characteristic = 2;
    }
    const all = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 2 * rank), {
      scope: 'all',
      characteristic,
    });
    const entries = [...all.specialize(q)];
    const order = all.groupOrder.evaluate(q).toBigInt();
    let mass = 0n;
    for (const entry of entries) {
      mass += entry.classMultiplicity * entry.classSize.evaluate(q).toBigInt();
    }
    assert.equal(mass, order);
    assert.equal(all.classCountFormula.evaluate(q).toBigInt(), all.classCount(q));
    assert.equal(new Set(entries.map((entry) => entry.name)).size, entries.length);
  }
}
