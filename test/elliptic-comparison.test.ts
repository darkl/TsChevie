import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { twistedDValueRestriction } from '../src/unipotent/type-d/TypeDNormalization.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import {
  verifyEllipticComparison,
  verifyLinearComparison,
} from './fixtures/verify-elliptic-comparison.ts';
import { forkRevision, forkUrl } from './fixtures/verify.ts';

const fixture = readFixture(
  'twisted-d-elliptic.json',
  new URL('./fixtures/oracles/twisted-d-elliptic.json', import.meta.url),
);

function equalityCertificate(width: number) {
  return {
    width,
    constraintRank: width - 1,
    equations: Array.from({ length: width - 1 }, (_, i) => {
      const row = Array<string>(width + 1).fill('0');
      row[i] = '1';
      row[width - 1] = '-1';
      return { row };
    }),
    basisIndices: Array.from({ length: width - 1 }, (_, i) => i),
    pivotColumns: Array.from({ length: width - 1 }, (_, i) => i),
    inversePivotMatrix: Array.from({ length: width - 1 }, (_, i) =>
      Array.from({ length: width - 1 }, (_, j) => String(Number(i === j))),
    ),
  };
}

it('verifies every exact elliptic equation and the rank-nine comparison certificate', () => {
  expect(fixture.source).toMatchObject({ revision: forkRevision, url: forkUrl, license: 'MIT' });
  expect(fixture.polynomialSchema).toBe('chevie-exact-half-laurent-v1');
  const result = verifyEllipticComparison(fixture.cases[0]);
  expect(result.rank).toBe(35);
  expect(result.nullity).toBe(1);
  expect(result.equations).toBe(1966);
  expect(result.words).toBe(10);
  expect(result.regressionRank).toBe(23);
  expect(result.normalization).toEqual(Array<number>(36).fill(1));
}, 60000);

it('uses exact rank certificates above index 31 without selecting a global sign', () => {
  const result = verifyLinearComparison(equalityCertificate(40));
  expect(result.rank).toBe(39);
  expect(result.nullity).toBe(1);
  expect(result.coequal).toBe(true);
});

it('preserves an unresolved linear subspace instead of inventing signs', () => {
  const entry = equalityCertificate(4);
  entry.equations = entry.equations.slice(0, 1);
  entry.constraintRank = 1;
  entry.basisIndices = [0];
  entry.pivotColumns = [0];
  entry.inversePivotMatrix = [['1']];
  const result = verifyLinearComparison(entry);
  expect(result.rank).toBe(1);
  expect(result.nullity).toBe(3);
  expect(result.coequal).toBe(false);
});

it('rejects an unreduced absolute word rather than applying the geometric theorem to it', () => {
  const entry = structuredClone(fixture.cases[0]);
  entry.words[0].word.push(0, 0);
  expect(() => verifyEllipticComparison(entry)).toThrow(/word|reduced|length/);
});

it('rejects a changed exact coefficient and a forged inverse minor', () => {
  const entry = structuredClone(fixture.cases[0]);
  const frame = Object.values(entry.frames)[0] as { coefficients: [number, string, string][][] };
  const term = frame.coefficients.find((polynomial) => polynomial.length !== 0)![0];
  let replacement = '17';
  if (term[1] === replacement) {
    replacement = '19';
  }
  term[1] = replacement;
  expect(() => verifyEllipticComparison(entry)).toThrow(/equation|coefficient|row/);
  const minor = equalityCertificate(40);
  minor.inversePivotMatrix[0][0] = '2/3';
  expect(() => verifyLinearComparison(minor)).toThrow(/minor|inverse/);
});

it('checks source rational-column indices and the published boundary through the public class API', () => {
  const entry = fixture.cases[0];
  const classes = api.unipotentClasses(api.rootdatum('pso-', 18), 2);
  expect(classes.rationalClasses).toEqual(entry.rationalClasses);
  expect(classes.classes[entry.regularAnchor.rationalClass[0]].partition).toEqual([16, 2]);
  expect(classes.rationalClassNames[entry.regularAnchor.positiveColumn]).toBe('[16]2(11)');
  const boundary = classes.classes.find(
    (c) => JSON.stringify(c.partition) === '[10,4,2,2]' && c.epsilonZeroParts?.length === 0,
  );
  expect(boundary?.dimBu).toBe(5);
  expect(twistedDValueRestriction(9)).toBeUndefined();
}, 60000);

it('rejects an omitted independent row and an inconsistent constant', () => {
  const entry = equalityCertificate(4);
  entry.constraintRank = 1;
  entry.basisIndices = [0];
  entry.pivotColumns = [0];
  entry.inversePivotMatrix = [['1']];
  expect(() => verifyLinearComparison(entry)).toThrow(/span/);
  entry.equations = entry.equations.slice(0, 1);
  entry.equations.push({ row: ['0', '0', '0', '0', '1'] });
  expect(() => verifyLinearComparison(entry)).toThrow(/span/);
});
