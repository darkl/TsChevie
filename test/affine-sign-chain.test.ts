import { readFixture } from './fixtures/FixtureIO.ts';
import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { verifyHigherCertificate } from './fixtures/verify-even-twisted-d-higher.ts';
import { verifyAffineSignChain } from './fixtures/verify-affine-sign-chain.ts';
import { strictlyNegativeShifted } from './fixtures/affine-traces.ts';

type Polynomial = [number, string, string][];

function constant(value: number): Polynomial {
  if (value === 0) {
    return [];
  }
  return [[0, String(value), '0']];
}

// The opposite traces are +(epsilon_0-epsilon_i) and its negative.
// Fixing epsilon_0=1 makes each rejected epsilon_i=-1 have upper bound -2.
function example(width: number) {
  const heckeCharacters = Array.from({ length: width }, (_, row) =>
    Array.from({ length: width - 1 }, (_, column) => {
      if (row === 0) {
        return constant(1);
      }
      if (row === column + 1) {
        return constant(-1);
      }
      return constant(0);
    }),
  );
  return {
    nonuniform: Array.from({ length: width }, () => [constant(1), constant(-1)]),
    uniformUnipotent: Array.from({ length: width }, () => [constant(0), constant(0)]),
    freeCoefficients: Array.from({ length: width }, (_, i) =>
      Array.from({ length: width }, (_, j) => String(Number(i === j))),
    ),
    heckeCharacters,
    columnNames: ['positive', 'negative'],
    rationalClasses: [
      [0, 0],
      [0, 1],
    ],
    comparisonCertificate: {
      kind: 'chevie-affine-sign-chain-v1',
      width,
      anchor: 0,
      tracePairs: Array.from({ length: width - 1 }, (_, i) => ({ heckeClass: i, columns: [0, 1] })),
      steps: Array.from({ length: width - 1 }, (_, i) => ({
        index: i + 1,
        tracePair: i,
        orientation: -1,
        shiftedBound: constant(-2),
      })),
    },
  };
}

it('checks a compact exact certificate with forty signs and no machine-word mask', () => {
  const result = verifyAffineSignChain(example(40));
  expect(result.normalization).toEqual(Array(40).fill(1));
  expect(result.steps).toBe(39);
  expect(result.excluded).toBe('1099511627774');
});

it('keeps indices beyond 31 distinct and rejects forcing a sign twice', () => {
  const entry = example(40);
  entry.comparisonCertificate.steps[38].index = 7;
  expect(() => verifyAffineSignChain(entry)).toThrow(/already forced/);
});

it('requires exact opposite trace coefficients before using global sign symmetry', () => {
  const entry = example(40);
  entry.nonuniform[33][1] = constant(1);
  expect(() => verifyAffineSignChain(entry)).toThrow();
});

it('rejects a negative sample whose bound becomes positive for larger q', () => {
  const entry = example(2);
  entry.heckeCharacters[0][0] = [
    [0, '4', '0'],
    [2, '-1', '0'],
  ];
  entry.heckeCharacters[1][0] = [
    [0, '-4', '0'],
    [2, '1', '0'],
  ];
  entry.comparisonCertificate.steps[0].shiftedBound = [
    [0, '-4', '0'],
    [2, '2', '0'],
  ];
  expect(() => verifyAffineSignChain(entry)).toThrow(/negative for every/);
  expect(
    strictlyNegativeShifted([
      [0, '-4', '0'],
      [2, '2', '0'],
    ]),
  ).toBe(false);
});

it('requires every sign to be forced after the anchor', () => {
  const entry = example(40);
  entry.comparisonCertificate.steps.pop();
  expect(() => verifyAffineSignChain(entry)).toThrow();
});

it('checks the committed compact rank-eight certificate without a mask sweep', () => {
  const fixture = readFixture('even-twisted-d-rank-eight.json', new URL('./fixtures/oracles/even-twisted-d-rank-eight.json', import.meta.url));
  const result = verifyHigherCertificate(fixture.cases[0]);
  expect(result.normalization).toEqual(Array(20).fill(1));
  expect(result.steps).toBe(19);
  expect(result.tracePairs).toBe(10);
}, 120000);

// A separate unconstrained sign must remain unresolved. Evidence for the first
// pair proves its implication, without proving this generated system complete.
function partialExample() {
  const entry = example(3);
  entry.heckeCharacters = [[constant(1)], [constant(-1)], [constant(0)]];

  return {
    ...entry,
    comparisonCertificate: {
      kind: 'chevie-affine-sign-search-v2',
      width: 3,
      anchor: 0,
      status: 'incomplete',
      unresolved: [2],
      tracePairs: [{ heckeClass: 0, columns: [0, 1] }],
      steps: [
        { index: 1, rejectedSign: -1, tracePair: 0, orientation: -1, shiftedBound: constant(-2) },
      ],
    },
  };
}

it('preserves unresolved signs instead of calling a partial forcing chain a normalization', () => {
  const result = verifyAffineSignChain(partialExample());
  expect(result.status).toBe('incomplete');
  expect(result.normalization).toEqual([1, 1, 0]);
  expect(result.unresolved).toEqual([2]);
});

it('can certify a negative relative sign without assuming every forced sign is positive', () => {
  const entry = example(2);
  entry.nonuniform[1] = [constant(-1), constant(1)];
  const result = verifyAffineSignChain({
    ...entry,
    comparisonCertificate: {
      ...entry.comparisonCertificate,
      kind: 'chevie-affine-sign-search-v2',
      status: 'complete',
      unresolved: [],
      steps: [{ ...entry.comparisonCertificate.steps[0], rejectedSign: 1 }],
    },
  });
  expect(result.status).toBe('complete');
  expect(result.normalization).toEqual([1, -1]);
});

it('rejects a completeness claim while a sign remains unresolved', () => {
  const entry = partialExample();
  entry.comparisonCertificate.status = 'complete';
  expect(() => verifyAffineSignChain(entry)).toThrow(/incomplete/);
});

it('checks the exact unresolved indices and the rejected sign of a partial chain', () => {
  const entry = partialExample();
  entry.comparisonCertificate.unresolved = [1];
  expect(() => verifyAffineSignChain(entry)).toThrow();
  entry.comparisonCertificate.unresolved = [2];
  entry.comparisonCertificate.steps[0].rejectedSign = 1;
  expect(() => verifyAffineSignChain(entry)).toThrow();
});
