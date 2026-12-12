import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';

/**
 * Independent small-field centralizer products and exact original-lattice marks.
 * Sp4(3) has order 51840. For Jordan type (2,2), q^3 O2(B) gives the
 * orders 108 and 216. A full U2(3) has order 96 and its regular unipotent
 * centralizer has order 12. The scalar image is applied once in each case.
 */
export function verifyProjectiveSymplecticMixedRepresentatives(api: FixtureAPI): void {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [],
    selfDual: [
      { root: 'plus' as const, rank: 2, unipotentLabel: '22(11)' },
      { root: 'minus' as const, rank: 2, unipotentLabel: '22(2)' },
    ],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 1 as const,
  };
  const options = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  const info = catalog.classInfo(profile);
  const record = info.rationalRepresentative(options);
  assert.equal(record.classInfo, info);
  assert.equal(record.parameter, info.parameter);
  assert.deepEqual(record.element.coordinates.map(String), ['0', '0', '1/2', '0']);
  assert.equal(record.semisimpleCentralizerOrder, 2n * 51840n ** 2n);
  assert.equal(record.centralizerOrder, 23328n);
  assert.equal(record.scalarStabilizer.rationalOrder, 1);
  assert.equal(record.semisimpleScalarStabilizer.rationalOrder, 2);
  assert.equal(record.connectedCentralizer.W.N, 8);
  assert.equal(record.connectedCentralizer.W.rank, catalog.group.rank);
  assert.equal(record.connectedCentralizer.parent, catalog.coset);
  assert(record.element.pow(record.fieldSize).act(record.frobeniusWord).equals(record.element));
  const formula = api.deligneLusztigExpression(record.group, [], record.parameter);
  assert.equal(
    formula.specialize({ fieldSize: record.fieldSize, eigenvalues: record.eigenvalues })
      .rationalKey,
    record.rationalKey,
  );
  assert.equal(
    record.classSize * record.centralizerOrder,
    catalog.groupOrder.evaluate(3).toBigInt(),
  );
  const stable = catalog
    .classInfo({
      ...profile,
      selfDual: profile.selfDual.map((block) => ({ ...block, unipotentLabel: '22(2)' })),
      scalarOrder: 2,
    })
    .rationalRepresentative(options);
  assert(record.element.equals(stable.element));
  assert.notEqual(record.rationalKey, stable.rationalKey);
  assert.equal(stable.centralizerOrder, 93312n);
  assert.equal(stable.scalarStabilizer.rationalOrder, 2);
  for (const value of [
    record,
    record.eigenvalues,
    record.eigenvaluePhases,
    record.unipotentPartitions,
    record.scalarStabilizer,
  ]) {
    assert(Object.isFrozen(value));
  }

  const negative = catalog
    .classInfo({
      primary: [
        { degree: 1, sign: -1, partition: [1, 1] },
        { degree: 1, sign: -1, partition: [2] },
      ],
      selfDual: [],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 1,
    })
    .rationalRepresentative({
      fieldSize: 3,
      eigenvalues: {
        mu: new api.Rational(1, 2),
        x1: new api.Rational(1, 8),
        x2: new api.Rational(5, 8),
      },
    });
  assert.equal(negative.semisimpleCentralizerOrder, 18432n);
  assert.equal(negative.centralizerOrder, 1152n);
  assert.deepEqual(negative.eigenvaluePhases.map(String), ['1/8', '3/8', '5/8', '7/8']);
  assert.equal(negative.scalarStabilizer.rationalOrder, 1);
  assert.equal(negative.semisimpleScalarStabilizer.rationalOrder, 2);

  const small = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const keys: string[] = [];
  for (const unipotentLabel of ['2(11)', '2(2)']) {
    const marked = small
      .classInfo({
        primary: [],
        selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
        multiplierSquareClass: 'nonsquare',
        scalarOrder: 2,
      })
      .rationalRepresentative({
        fieldSize: 3,
        eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
      });
    assert.deepEqual(marked.element.coordinates.map(String), ['0', '1/2']);
    assert.deepEqual(marked.connectedCentralizer.phi.slice(0, 2), [1, 0]);
    assert.equal(marked.semisimpleCentralizerOrder, 1440n);
    assert.equal(marked.centralizerOrder, 36n);
    keys.push(marked.rationalKey);
  }
  assert.notEqual(keys[0], keys[1]);
}
