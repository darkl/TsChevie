import { expect, it, vi } from 'vitest';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { integerInverse, multiply, transpose } from '../src/algebra/Matrix.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import * as api from '../src/index.js';
import {
  deligneLusztigMixedFixture,
  deligneLusztigMixedInput,
  verifyDeligneLusztigMixedCase,
} from './fixtures/verify-deligne-lusztig-mixed.ts';

for (const c of deligneLusztigMixedFixture().cases) {
  it(`exact mixed Deligne--Lusztig value: ${c.name}`, () => {
    verifyDeligneLusztigMixedCase(api, c);
  });
}

it('preserves mixed-class values for either fused connected representative', () => {
  const c = deligneLusztigMixedFixture().cases.find(
    (c) => c.name === 'PGL4-3-split-mixed1-theta1',
  )!;
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  const selected = mixed.classes[1];
  expect(selected.members).toHaveLength(2);
  const results = selected.members.map((representative) =>
    api.deligneLusztigMixedValue(mixed, torus, selected, { representative }),
  );
  expect(results.map((r) => r.value.toBigInt())).toEqual([2n, 2n]);
  expect(results.map((r) => r.terms.map((t) => t.green.toRationalPolynomial().toString()))).toEqual(
    [
      ['-q + 1', 'q + 1'],
      ['q + 1', '-q + 1'],
    ],
  );
});

it('finds a central torus point without enumerating a field-sized group and preserves explicit bounds', () => {
  const G = api.rootdatum('spin', 5);
  const q = 3n ** 15n;
  const kernel = api.ss(G, [new api.Rational(1, 2), 0]);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, kernel, q));
  const torus = api.subspets(G, [], [0]);
  const terms = api.deligneLusztigMixedValue(mixed, torus, 0, {
    character: [-1, 1],
    maximumElements: 1,
  });
  expect(terms.intersection.torusOrder).toBe(q * q - 1n);
  expect(terms.terms[0].greenRow).toBe(1);
  expect(terms.value.toBigInt()).toBe(q ** 4n - 1n);
  expect(() =>
    api.semisimpleTorusIntersection(mixed.semisimple, torus, 0, { maximumPoints: 100 }),
  ).toThrow(/point enumeration limit/);
});

it('retains equal Green values and equal torus matrices as separate weighted contributions', () => {
  const c = deligneLusztigMixedFixture().cases.find(
    (c) => c.name === 'PGL3-4-root-free-C3-theta0',
  )!;
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  const result = api.deligneLusztigMixedValue(mixed, torus);
  expect(result.intersection.points).toHaveLength(2);
  expect(result.terms).toHaveLength(6);
  expect(result.value.toBigInt()).toBe(6n);
  expect(result.terms.every((t) => t.weight.equals(1))).toBe(true);
  expect(
    new Set(
      result.intersection.points[0].transports.map((t) => JSON.stringify(t.centralizerTorus.F)),
    ).size,
  ).toBe(1);
});

it('uses the finite torus character quotient and arbitrary exact integral lifts', () => {
  const c = deligneLusztigMixedFixture().cases.find(
    (c) => c.name === 'PGL4-3-split-mixed1-theta-1',
  )!;
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  const character = [0n, 1n, 0n];
  const relation = torus.F[1].map((v, j) => 3n * BigInt(v) - BigInt(j === 1));
  const shifted = character.map((v, i) => v + 100000000000000000000n * relation[i]);
  const original = api.deligneLusztigMixedValue(mixed, torus, 1, { character });
  const equivalent = api.deligneLusztigMixedValue(mixed, torus, 1, { character: shifted });
  expect(equivalent.value.toCanonical(1)).toEqual(original.value.toCanonical(1));
  expect(equivalent.terms.map((t) => t.theta.toCanonical(1))).toEqual(
    original.terms.map((t) => t.theta.toCanonical(1)),
  );
});

it('agrees with the existing GL full-class function on split and nonsplit spectra', () => {
  const G = api.rootdatum('gl', 3);
  const inputs = [
    {
      point: api.ss(G, [0, 0, 0]),
      types: [
        [{ degree: 1, partition: [1, 1, 1] }],
        [{ degree: 1, partition: [2, 1] }],
        [{ degree: 1, partition: [3] }],
      ],
    },
    {
      point: api.ss(G, [0, new api.Rational(1, 2), new api.Rational(1, 2)]),
      types: [
        [
          { degree: 1, partition: [1] },
          { degree: 1, partition: [1, 1] },
        ],
        [
          { degree: 1, partition: [1] },
          { degree: 1, partition: [2] },
        ],
      ],
    },
    {
      point: api.ss(G, [new api.Rational(1, 8), new api.Rational(3, 8), 0]),
      types: [
        [
          { degree: 2, partition: [1] },
          { degree: 1, partition: [1] },
        ],
      ],
    },
  ];
  for (const input of inputs) {
    const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, input.point, 3));
    expect(mixed.classes).toHaveLength(input.types.length);
    for (const word of [[], [0], [0, 1]]) {
      const previous = api.deligneLusztigCharacter(G, word);
      const torus = api.subspets(G, [], word);
      for (const [i, parameter] of input.types.entries()) {
        expect(api.deligneLusztigMixedValue(mixed, torus, i).value.toBigInt()).toBe(
          previous.value(parameter).evaluate(3).toBigInt(),
        );
      }
    }
  }
});

it('uses ordinary Green rows across disconnected type-A unipotent components', () => {
  const G = api.rootdatum('sl', 2);
  const mixed = api.mixedClasses(
    api.rationalSemisimpleClasses(G, api.ss(G, [new api.Rational(1, 2)]), 3),
  );
  expect(mixed.classes).toHaveLength(3);
  const torus = api.subspets(G, [], [0]);
  const results = mixed.classes.map((cl) =>
    api.deligneLusztigMixedValue(mixed, torus, cl, { character: [1] }),
  );
  expect(results.map((r) => r.value.toBigInt())).toEqual([2n, -1n, -1n]);
  expect(new Set(results.slice(1).map((r) => r.terms[0].greenColumn)).size).toBe(2);
});

it('returns certified empty-intersection zero before requesting any Green matrix', () => {
  const c = deligneLusztigMixedFixture().cases.find((c) => c.name === 'PGL4-3-nonsplit-mixed0')!;
  const { mixed, torus } = deligneLusztigMixedInput(api, c);
  const blocked = vi.spyOn(kernel, 'greenFactorization').mockImplementation((): never => {
    throw new Error('Unexpected Green factorization');
  });
  try {
    expect(api.deligneLusztigMixedValue(mixed, torus).value.toBigInt()).toBe(0n);
    expect(blocked).not.toHaveBeenCalled();
  } finally {
    blocked.mockRestore();
  }
});

it('reads all three unitary rows by the cycle type of w times reversal', () => {
  const G = api.rootdatum('u', 3);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(G, api.ss(G.W), 3));
  const cases = readFixture(
    'unitary-values.json',
    new URL('./fixtures/oracles/unitary-values.json', import.meta.url),
  ).cases;
  const oracle = requiredFixture(
    cases.find((c) => c.family === 'u' && c.dimension === 3 && c.fieldBranch === 3),
  );
  expect(mixed.connectedClasses.map((c) => c.name)).toEqual(oracle.columnNames);
  for (const [word, row] of [
    [[], '21'],
    [[0], '3'],
    [[0, 1, 0], '111'],
  ] as const) {
    const torus = api.subspets(G, [], word);
    const values = mixed.classes.map((c) => {
      const result = api.deligneLusztigMixedValue(mixed, torus, c);
      expect(result.terms).toHaveLength(1);
      return result.terms[0].green.toCanonical(oracle.cyclotomicOrder);
    });
    expect(values).toEqual(oracle.green[oracle.greenRowNames.indexOf(row)]);
  }
});

it('validates full-lattice characters, owned mixed labels, torus embeddings and complete budgets', () => {
  const c = deligneLusztigMixedFixture().cases[1];
  const { mixed, torus, W } = deligneLusztigMixedInput(api, c);
  for (const selected of [-1, 0.5, Infinity, 50]) {
    expect(() => api.deligneLusztigMixedValue(mixed, torus, selected)).toThrow(RangeError);
  }
  expect(() => api.deligneLusztigMixedValue(mixed, torus, { ...mixed.classes[0] })).toThrow(
    /owned rational mixed class/,
  );
  expect(() =>
    api.deligneLusztigMixedValue(mixed, torus, 0, {
      representative: mixed.classes[1].representative,
    }),
  ).toThrow(/connected representative/);
  for (const character of [[0], [0, 0, 0, 0], [0, 0.5, 0], [0, Infinity, 0]]) {
    expect(() => api.deligneLusztigMixedValue(mixed, torus, 0, { character })).toThrow(RangeError);
  }
  expect(() => api.deligneLusztigMixedValue(mixed, torus, 0, { maximumPoints: 15 })).toThrow(
    /point enumeration limit/,
  );
  expect(() => api.deligneLusztigMixedValue(mixed, api.subspets(W, [0]))).toThrow(
    /root.free maximal torus/,
  );
  const other = new api.RootDatum(W.simpleroots, W.simplecoroots);
  expect(() => api.deligneLusztigMixedValue(mixed, api.subspets(other, []))).toThrow(
    /original ambient root.datum owner/,
  );
});

it('preserves exact theta and mixed values under an integral basis change and reordered paired roots', () => {
  const original = api.rootdatum('pgl', 4);
  const basis = [
    [2, 1, 0],
    [1, 1, 0],
    [0, 0, 1],
  ];
  const inverse = integerInverse(basis);
  const order = [2, 0, 1];
  const changed = new api.RootDatum(
    multiply(
      order.map((i) => original.simpleroots[i]),
      basis,
    ),
    multiply(
      order.map((i) => original.simplecoroots[i]),
      transpose(inverse),
    ),
  );
  const originalPoint = api.ss(original, [0, new api.Rational(1, 2), 0]);
  const point = api.ss(changed, originalPoint.pullback(inverse).coordinates);
  const mixed = api.mixedClasses(api.rationalSemisimpleClasses(changed, point, 3));
  const torus = api.subspets(changed, [], [order.indexOf(0)]);
  const character = multiply([[0, 1, 0]], basis)[0];
  const result = api.deligneLusztigMixedValue(mixed, torus, 1, { character });
  expect(result.value.toBigInt()).toBe(-2n);
  expect(result.mixed.semisimple.W).toBe(changed);
  expect(result.torus).toBe(torus);
  expect(result.terms.map((t) => t.theta.toBigInt())).toEqual([-1n, -1n]);
  expect(
    api.deligneLusztigMixedValue(mixed, torus, 1, { character: [0, 1, 0] }).value.toBigInt(),
  ).toBe(2n);
});
