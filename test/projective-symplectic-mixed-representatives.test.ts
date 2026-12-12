import { verifyProjectiveSymplecticMixedRepresentatives } from './fixtures/verify-projective-symplectic-mixed-representatives.ts';
import { ClassicalUnipotentFamily } from '../src/unipotent/classical/ClassicalFamily.js';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import { multiply, transpose, integerInverse } from '../src/algebra/Matrix.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';

it('separates semisimple scalar symmetry from a rational Witt decoration', () => {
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
  const broken = catalog.classInfo(profile).rationalRepresentative(options);
  const stable = catalog
    .classInfo({
      ...profile,
      selfDual: profile.selfDual.map((block) => ({ ...block, unipotentLabel: '22(2)' })),
      scalarOrder: 2,
    })
    .rationalRepresentative(options);
  expect(broken.element.equals(stable.element)).toBe(true);
  expect(broken.rationalKey).not.toBe(stable.rationalKey);
  expect([
    broken.semisimpleScalarStabilizer.rationalOrder,
    stable.semisimpleScalarStabilizer.rationalOrder,
  ]).toEqual([2, 2]);
  expect([broken.scalarStabilizer.rationalOrder, stable.scalarStabilizer.rationalOrder]).toEqual([
    1, 2,
  ]);
  expect(broken.semisimpleCentralizerOrder).toBe(2n * 51840n ** 2n);
  expect(stable.semisimpleCentralizerOrder).toBe(broken.semisimpleCentralizerOrder);
  // u_B has q^3 symmetric upper blocks and O_2(B) as reductive quotient.
  // Over F3 the split and anisotropic factors have orders 27*4 and 27*8.
  expect(broken.centralizerOrder).toBe(108n * 216n);
  expect(stable.centralizerOrder).toBe(2n * 216n ** 2n);
  expect(broken.classSize * broken.centralizerOrder).toBe(
    catalog.groupOrder.evaluate(3).toBigInt(),
  );
  expect(broken.connectedCentralizer.W.semisimpleRank).toBe(4);
  expect(broken.connectedCentralizer.parent).toBe(catalog.coset);
  expect(broken.element.pow(3).act(broken.frobeniusWord).equals(broken.element)).toBe(true);
  expect(broken.classInfo.lift.selfDualClasses.map((block) => block.partition)).toEqual([
    [2, 2],
    [2, 2],
  ]);
  expect(catalog.expression([], profile).specialize(options).rationalKey).toBe(broken.rationalKey);
});

it('retains two relative rational labels even when orders and uniform values coincide', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const options = { fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } };
  const records = ['2(11)', '2(2)'].map((label) =>
    catalog
      .classInfo({
        primary: [],
        selfDual: [
          { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
          { root: 'minus', rank: 1, unipotentLabel: label },
        ],
        multiplierSquareClass: 'square',
        scalarOrder: 2,
      })
      .rationalRepresentative(options),
  );
  expect(records[0].element.equals(records[1].element)).toBe(true);
  expect(records[0].rationalKey).not.toBe(records[1].rationalKey);
  for (const record of records) {
    expect(record.centralizerOrder).toBe(36n);
    expect(record.semisimpleCentralizerOrder).toBe(1152n);
    expect(record.scalarStabilizer.rationalOrder).toBe(2);
    expect(record.classInfo.lift.selfDualUnipotentOrbit?.representatives).toHaveLength(2);
    const formula = api.deligneLusztigExpression(record.group, [], record.parameter);
    const value = formula.specialize({
      fieldSize: record.fieldSize,
      eigenvalues: record.eigenvalues,
    });
    expect(value.value.equals(2)).toBe(true);
    expect(value.rationalKey).toBe(record.rationalKey);
  }
});

it('retains the exchanged self-dual Frobenius and rational labels over its return field', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const options = {
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(1, 2), rho: new api.Rational(1, 4) },
  };
  const records = ['2(11)', '2(2)'].map((unipotentLabel) =>
    catalog
      .classInfo({
        primary: [],
        selfDual: [{ root: 'exchanged', rank: 1, unipotentLabel }],
        multiplierSquareClass: 'nonsquare',
        scalarOrder: 2,
      })
      .rationalRepresentative(options),
  );
  for (const record of records) {
    expect(record.element.pow(3).act(record.frobeniusWord).equals(record.element)).toBe(true);
    expect(record.connectedCentralizer.W.semisimpleRank).toBe(2);
    expect(record.connectedCentralizer.phi.slice(0, 2)).toEqual([1, 0]);
    expect(record.classInfo.lift.selfDualClasses[0].returnDegree).toBe(2);
    expect(record.semisimpleCentralizerOrder).toBe(2n * 9n * 80n);
    expect(record.centralizerOrder).toBe(36n);
  }
  expect(records[0].rationalKey).not.toBe(records[1].rationalKey);
  const fixed = catalog
    .classInfo({
      primary: [],
      selfDual: [
        { root: 'plus', rank: 1, unipotentLabel: '2(11)' },
        { root: 'minus', rank: 1, unipotentLabel: '2(11)' },
      ],
      multiplierSquareClass: 'square',
      scalarOrder: 2,
    })
    .rationalRepresentative({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } });
  expect(fixed.element.equals(records[0].element)).toBe(true);
  expect(fixed.rationalKey).not.toBe(records[0].rationalKey);
  expect(fixed.semisimpleCentralizerOrder).toBe(1152n);
});

it('uses partitions when scalar symmetry exchanges two non-self-dual factors', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, sign: -1 as const, partition: [1, 1] },
      { degree: 1, sign: -1 as const, partition: [2] },
    ],
    selfDual: [],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const options = {
    fieldSize: 3,
    eigenvalues: {
      mu: new api.Rational(1, 2),
      x1: new api.Rational(1, 8),
      x2: new api.Rational(5, 8),
    },
  };
  const record = catalog.classInfo(profile).rationalRepresentative(options);
  const stable = catalog
    .classInfo({
      ...profile,
      primary: profile.primary.map((p) => ({ ...p, partition: [2] })),
      scalarOrder: 2,
    })
    .rationalRepresentative(options);
  expect(record.semisimpleScalarStabilizer.rationalOrder).toBe(2);
  expect(record.scalarStabilizer.rationalOrder).toBe(1);
  expect(stable.scalarStabilizer.rationalOrder).toBe(2);
  // |U2(3)|=96 and C_U2(regular)=3*(3+1)=12.
  expect(record.semisimpleCentralizerOrder).toBe(2n * 96n ** 2n);
  expect(record.centralizerOrder).toBe(96n * 12n);
  expect(stable.centralizerOrder).toBe(2n * 12n ** 2n);
  expect(record.unipotentPartitions.map((p) => p.join(',')).sort()).toEqual([
    '1,1',
    '1,1',
    '2',
    '2',
  ]);
  expect(record.eigenvaluePhases.map(String)).toEqual(['1/8', '3/8', '5/8', '7/8']);
  expect(record.scalarStabilizer.generatorPermutation).toEqual([0, 1, 2, 3]);
  const rescaled = catalog.classInfo(profile).rationalRepresentative({
    fieldSize: 3,
    eigenvalues: { ...options.eigenvalues, x1: options.eigenvalues.x2, x2: options.eigenvalues.x1 },
  });
  expect(record.rationalKey).toBe(rescaled.rationalKey);
  expect(record.element.equals(rescaled.element)).toBe(true);
});

it('preserves a noninvolutive unitary return on repeated degree-two eigenvalues', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const record = catalog
    .classInfo({
      primary: [{ degree: 2, sign: -1, partition: [2] }],
      selfDual: [],
      multiplierSquareClass: 'nonsquare',
      scalarOrder: 1,
    })
    .rationalRepresentative({
      fieldSize: 3,
      eigenvalues: { mu: new api.Rational(1, 2), x1: new api.Rational(1, 20) },
    });
  expect(record.element.pow(3).act(record.frobeniusWord).equals(record.element)).toBe(true);
  expect(record.connectedCentralizer.W.components.map((c) => c.indices.length)).toEqual([1, 1]);
  expect(record.semisimpleCentralizerOrder).toBe(9n * 10n * 80n);
  expect(record.centralizerOrder).toBe(9n * 10n);
});

it('marks exact class data without constructing Green or ICC factors', () => {
  const spy = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Green construction');
  });
  const sizes = vi
    .spyOn(ClassicalUnipotentFamily.prototype, 'classSizes', 'get')
    .mockImplementation(() => {
      throw new Error('Class sizes requested');
    });
  try {
    const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
    const record = catalog
      .classInfo({
        primary: [],
        selfDual: [
          { root: 'plus', rank: 2, unipotentLabel: '22(11)' },
          { root: 'minus', rank: 2, unipotentLabel: '22(2)' },
        ],
        multiplierSquareClass: 'square',
        scalarOrder: 1,
      })
      .rationalRepresentative({ fieldSize: 3, eigenvalues: { mu: 0, rho: 0 } });
    expect(record.scalarStabilizer.rationalOrder).toBe(1);
    expect(record.connectedCentralizer.W.rank).toBe(4);
    expect(record.semisimpleCentralizerOrder).toBe(2n * 51840n ** 2n);
    expect(record.classInfo.lift.selfDualClasses).toHaveLength(2);
    for (const value of [
      record,
      record.eigenvalues,
      record.eigenvaluePhases,
      record.unipotentPartitions,
      record.scalarStabilizer,
    ]) {
      expect(Object.isFrozen(value)).toBe(true);
    }
    expect(spy).not.toHaveBeenCalled();
    expect(sizes).not.toHaveBeenCalled();
  } finally {
    sizes.mockRestore();
    spy.mockRestore();
  }
});

it('preserves the supplied root frame and original integral lattice', () => {
  const original = api.rootdatum('psp', 8);
  const change = [
    [1, 1, 0, 0],
    [0, 1, -1, 0],
    [0, 0, 1, 1],
    [0, 0, 0, 1],
  ];
  const order = [3, 1, 0, 2];
  const group = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      change,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(integerInverse(change)),
    ),
  );
  const coset = api.spets(group);
  const profile = {
    primary: [{ degree: 2, sign: -1 as const, partition: [2] }],
    selfDual: [],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const options = {
    fieldSize: 3,
    eigenvalues: { mu: new api.Rational(1, 2), x1: new api.Rational(1, 20) },
  };
  const a = api
    .projectiveSymplecticClassTypes(original, { scope: 'all' })
    .classInfo(profile)
    .rationalRepresentative(options);
  const b = api
    .projectiveSymplecticClassTypes(coset, { scope: 'all' })
    .classInfo(profile)
    .rationalRepresentative(options);
  expect(b.group).toBe(group);
  expect(b.connectedCentralizer.parent).toBe(coset);
  expect(b.element.pullback(change).coordinates).toEqual(a.element.coordinates);
  expect(b.element.pow(3).act(b.frobeniusWord).equals(b.element)).toBe(true);
  expect(b.rationalKey).toBe(a.rationalKey);
  expect(b.semisimpleCentralizerOrder).toBe(a.semisimpleCentralizerOrder);
});

it('keeps regular marking and characteristic-two self-dual marking compatible with their catalogs', () => {
  const group = api.rootdatum('psp', 6);
  const profile = {
    primary: [{ degree: 3, sign: -1 as const }],
    multiplierSquareClass: 'square' as const,
    scalarOrder: 1 as const,
  };
  const options = { fieldSize: 3, eigenvalues: { mu: 0, x1: new api.Rational(1, 28) } };
  const regular = api
    .projectiveSymplecticClassTypes(group)
    .classInfo(profile)
    .rationalRepresentative(options);
  const mixed = api
    .projectiveSymplecticClassTypes(group, { scope: 'all' })
    .classInfo({
      ...profile,
      primary: [{ degree: 3, sign: -1, partition: [1] }],
      selfDual: [],
    })
    .rationalRepresentative(options);
  expect(mixed.element.equals(regular.element)).toBe(true);
  expect(mixed.frobeniusWord).toEqual(regular.frobeniusWord);
  expect(mixed.rationalKey).toBe(regular.rationalKey);
  expect(mixed.centralizerOrder).toBe(regular.centralizerOrder);
  const even = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), {
    scope: 'all',
    characteristic: 2,
  });
  const entry = [...even.specialize(2)].find(
    (info) => info.profile.selfDual[0]?.unipotentLabel === '22',
  );
  expect(entry).toBeDefined();
  if (entry === undefined) {
    throw new Error('Missing characteristic-two label');
  }
  const record = entry.rationalRepresentative({ fieldSize: 2, eigenvalues: { mu: 0, rho: 0 } });
  expect(record.element.order).toBe(1n);
  expect(record.semisimpleCentralizerOrder).toBe(720n);
  expect(record.scalarStabilizer.rationalOrder).toBe(1);
  expect(record.parameter.characteristic).toBe(2);
});

it('preserves higher-rank exchanged symplectic blocks and can reuse a marker at another field', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const info = catalog.classInfo({
    primary: [],
    selfDual: [{ root: 'exchanged', rank: 2, unipotentLabel: '4(11)' }],
    multiplierSquareClass: 'nonsquare',
    scalarOrder: 2,
  });
  for (const fieldSize of [3, 9]) {
    const q = BigInt(fieldSize);
    const record = info.rationalRepresentative({
      fieldSize,
      eigenvalues: { mu: new api.Rational(1, q - 1n), rho: new api.Rational(1, 2n * (q - 1n)) },
    });
    expect(record.connectedCentralizer.W.components.map((c) => c.indices.length)).toEqual([2, 2]);
    expect(record.semisimpleCentralizerOrder).toBe(2n * q ** 8n * (q ** 4n - 1n) * (q ** 8n - 1n));
    expect(record.centralizerOrder).toBe(4n * q ** 4n);
    expect(record.element.pow(q).act(record.frobeniusWord).equals(record.element)).toBe(true);
  }
});

it('checks exact marks before returning a class and snapshots the normalized variable values', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 8), { scope: 'all' });
  const profile = {
    primary: [
      { degree: 1, sign: -1 as const, partition: [1, 1] },
      { degree: 1, sign: -1 as const, partition: [2] },
    ],
    selfDual: [],
    multiplierSquareClass: 'nonsquare' as const,
    scalarOrder: 1 as const,
  };
  const info = catalog.classInfo(profile);
  const options = {
    fieldSize: 3,
    eigenvalues: {
      mu: new api.Rational(1, 2),
      x1: new api.Rational(1, 8),
      x2: new api.Rational(5, 8),
    },
  };
  const marked = info.rationalRepresentative(options);
  options.eigenvalues.x1 = new api.Rational(3, 8);
  expect(marked.eigenvalues.x1.equals(new api.Rational(1, 8))).toBe(true);
  expect(info.rationalRepresentative(options).rationalKey).toBe(marked.rationalKey);
  expect(() =>
    info.rationalRepresentative({
      ...options,
      eigenvalues: { ...options.eigenvalues, x2: options.eigenvalues.x1 },
    }),
  ).toThrow(RangeError);
  expect(() => info.rationalRepresentative({ ...options, fieldSize: 2 })).toThrow(RangeError);
  expect(() =>
    info.rationalRepresentative({
      ...options,
      eigenvalues: { ...options.eigenvalues, mu: new api.Rational(0) },
    }),
  ).toThrow(RangeError);
  expect(() =>
    catalog.classInfo({ ...profile, scalarOrder: 2 }).rationalRepresentative(options),
  ).toThrow(/absent/);
});

it('replays the fresh-package rational label, order and transport controls', () => {
  verifyProjectiveSymplecticMixedRepresentatives(api);
});
