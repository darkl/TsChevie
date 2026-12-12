import assert from 'node:assert/strict';
import type { SymplecticClassInfo } from '../../src/index.js';

/** Public operations needed to inspect mixed classes before choosing a field. */
export type MixedClassMetadataAPI = Pick<
  typeof import('../../src/index.js'),
  'rootdatum' | 'symplecticClassTypes' | 'deligneLusztigCharacter'
>;

/**
 * One repeated unitary primary and two regular symplectic factors in GSp8.
 * The joint component orbit distinguishes two rational classes with the same
 * eigenvalue multiplicities and Jordan partitions.
 */
export function verifyGSpMixedClassMetadata(
  api: MixedClassMetadataAPI,
): readonly SymplecticClassInfo[] {
  const catalog = api.symplecticClassTypes(api.rootdatum('csp', 8));
  const entries = ['2(11)', '2(2)'].map((label) =>
    catalog.classInfo({
      primary: [{ degree: 1, sign: -1, partition: [2] }],
      selfDual: [
        { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
        { root: 'minus', rank: 1, unipotentLabel: label },
      ],
    }),
  );
  for (const entry of entries) {
    assert.equal('fieldSize' in entry, false);
    assert.deepEqual(entry.profile.primary, [{ degree: 1, sign: -1, partition: [2] }]);
    assert.deepEqual(
      entry.selfDualClasses.map((block) => block.partition),
      [[2], [2]],
    );
    assert.deepEqual(
      entry.selfDualClasses.map((block) => block.root),
      ['plus', 'minus'],
    );
    assert.deepEqual(
      entry.selfDualClasses.map((block) => block.returnDegree),
      [1, 1],
    );
    assert.deepEqual(
      entry.selfDualClasses.map((block) => block.geometricClassIndex),
      [1, 1],
    );

    const parameter = entry.parameter;
    const [primary] = parameter.cycles;
    const x = { kind: 'eigenvalue', name: 'x1', degree: 2 } as const;
    const mu = { kind: 'eigenvalue', name: 'mu', degree: 1 } as const;
    const rho = { kind: 'eigenvalue', name: 'rho', degree: 1 } as const;
    assert.equal(primary.length, 1);
    assert.equal(primary.sign, -1);
    assert.equal(primary.multiplicity, 2);
    assert.deepEqual(primary.unipotentPartition, [2]);
    assert.equal(primary.element.field.degree, 2);
    assert.deepEqual(primary.element.expression, x);
    assert.deepEqual(primary.element.constraints, [
      { kind: 'norm', value: x, fromDegree: 2, toDegree: 1, equals: mu },
    ]);
    assert.deepEqual(entry.traceOrbits, [
      {
        kind: 'trace-orbit',
        degree: 1,
        terms: [x, { kind: 'product', factors: [mu, { kind: 'power', value: x, exponent: -1 }] }],
      },
    ]);
    assert.deepEqual(
      parameter.selfDualBlocks?.map((block) => block.element.expression),
      [rho, { kind: 'product', factors: [{ kind: 'constant', value: -1 }, rho] }],
    );
    assert.deepEqual(
      parameter.selfDualBlocks?.map((block) => block.unipotentClass?.label),
      entry.selfDualClasses.map((block) => block.unipotentLabel),
    );

    const characteristic = entry.conditions.find(
      (condition) => condition.kind === 'characteristic-not',
    );
    assert.deepEqual(characteristic, { kind: 'characteristic-not', prime: 2 });
    const multiplier = entry.conditions.find(
      (condition) => condition.kind === 'multiplier-square-class',
    );
    assert(multiplier?.kind === 'multiplier-square-class');
    assert.equal(multiplier.squareClass, 'square');
    assert.deepEqual(multiplier.multiplier.expression, mu);
    assert.deepEqual(multiplier.squareRoot.expression, rho);
    const capacity = entry.conditions.find((condition) => condition.kind === 'orbit-capacity');
    assert(capacity?.kind === 'orbit-capacity');
    assert.equal(capacity.degree, 1);
    assert.equal(capacity.sign, -1);
    assert.equal(capacity.required, 1);
    assert.deepEqual(capacity.available.toJSON(), { valuation: 0, coefficients: ['-1/2', '1/2'] });
    assert(entry.classMultiplicity.equals(capacity.available));
    assert.equal(entry.selfDualUnipotentOrbit?.characteristic, 0);
    assert(Object.isFrozen(entry.selfDualClasses));
    assert(entry.selfDualClasses.every((block) => Object.isFrozen(block.partition)));
    assert(Object.isFrozen(entry.conditions));
    assert(Object.isFrozen(primary.element.constraints));
  }
  assert.notEqual(entries[0].name, entries[1].name);
  assert.deepEqual(
    entries.map((entry) => entry.selfDualClasses.map((block) => block.componentRepresentative)),
    [
      [0, 0],
      [0, 1],
    ],
  );
  assert.deepEqual(
    entries.map((entry) => entry.selfDualUnipotentOrbit?.representatives),
    [
      [
        ['2(11)', '2(11)'],
        ['2(2)', '2(2)'],
      ],
      [
        ['2(11)', '2(2)'],
        ['2(2)', '2(11)'],
      ],
    ],
  );
  return Object.freeze(entries);
}

/** Distinct GL primary orbits retain their exact degrees, repeated Jordan sizes and availability polynomial. */
export function verifyGLMixedClassMetadata(api: MixedClassMetadataAPI): void {
  const classes = api.deligneLusztigCharacter(api.rootdatum('gl', 6));
  const input = [
    { degree: 1, partition: [2] },
    { degree: 2, partition: [2] },
  ];
  const selected = classes.classInfo(input);
  const fromCatalog = classes.classTypes.find(
    (entry) =>
      entry.parameter.length === 2 &&
      entry.parameter[0].degree === 1 &&
      entry.parameter[1].degree === 2 &&
      entry.parameter.every((block) => block.partition.length === 1 && block.partition[0] === 2),
  );
  assert(fromCatalog !== undefined);
  assert.deepEqual(fromCatalog, selected);
  assert.deepEqual(selected.parameter, input);
  assert.equal('fieldSize' in selected, false);
  // (q-1) distinct degree-one marks times (q²-q)/2 irreducible quadratics.
  assert.deepEqual(selected.classMultiplicity.toJSON(), {
    valuation: 1,
    coefficients: ['1/2', '-1', '1/2'],
  });
  assert(Object.isFrozen(selected.parameter));
  assert(selected.parameter.every((block) => Object.isFrozen(block.partition)));
  input[0].partition[0] = 1;
  assert.deepEqual(selected.parameter[0].partition, [2]);
}
