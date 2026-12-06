import assert from 'node:assert/strict';
import type { ICCTableOptions, RootDatum, RootDatumCoset } from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { ICCClassField, ICCReference, NamedDatumSpec } from './ICCReference.ts';
import { projectClass } from './ICCReference.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
type ACaseSpec = readonly [string, readonly number[], number];

export function iccACases(): ACaseSpec[] {
  const cases: ACaseSpec[] = [
    ['gl', [4], 0],
    ['pgl', [4], 0],
  ];
  for (const n of [2, 3, 5, 6, 8, 9]) {
    for (const family of ['gl', 'pgl'] as const) {
      cases.push([family, [n], 0]);
    }
  }
  for (const p of [2, 3]) {
    for (const family of ['gl', 'pgl'] as const) {
      cases.push([family, [4], p]);
    }
  }
  return [
    ...cases,
    ['tgl', [4, 3], 0],
    ['tgl', [5, 2], 0],
    ['slmod', [4, 1], 0],
    ['gl-torus', [4, 1], 0],
    ['pgl-torus', [4, 2], 0],
    ['pgl-torus-inverse', [4, 2], 0],
    ['pgl-torus-inverse', [2, 1], 0],
    ['gl-shear', [4], 0],
    ['gl', [1], 0],
    ['torus', [0], 0],
    ['torus', [2], 0],
    ['torus-inverse', [2], 0],
  ];
}

const identity = (n: number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
export function iccAInput(api: FixtureAPI, entry: NamedDatumSpec): RootDatum | RootDatumCoset {
  const [n, extra] = entry.parameters;
  if (entry.family === 'torus') {
    return api.torus(n);
  }
  if (entry.family === 'torus-inverse') {
    return api.spets(
      api.torus(n),
      identity(n).map((row) => row.map((x) => -x)),
    );
  }
  if (['gl-torus', 'pgl-torus', 'pgl-torus-inverse'].includes(entry.family)) {
    let base: 'pgl' | 'gl' = 'pgl';
    if (entry.family === 'gl-torus') {
      base = 'gl';
    }
    const original = api.rootdatum(base, n);
    const group = original.product(api.torus(extra));
    if (entry.family === 'pgl-torus-inverse') {
      const F = identity(group.rank);
      for (let i = original.rank; i < group.rank; i++) {
        F[i][i] = -1;
      }
      return api.spets(group, F);
    }
    return group;
  }
  if (entry.family === 'gl-shear') {
    const group = api.rootdatum('gl', n);
    return new api.RootDatum(
      group.simpleroots.map((row) =>
        row.map((x, i) => {
          if (i === 1) {
            return x + row[0];
          }
          return x;
        }),
      ),
      group.simplecoroots.map((row) =>
        row.map((x, i) => {
          if (i === 0) {
            return x - row[1];
          }
          return x;
        }),
      ),
    );
  }
  const result = api.rootdatum(entry.family, ...entry.parameters);
  assert(!(result instanceof api.ReeFrobenius));
  return result;
}

export function verifyICCAInventory(fixture: OracleFixtureMap['icc-a.json']) {
  assert.equal(fixture.schema, 'chevie-icc-a-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.characteristic]),
    iccACases(),
  );
  for (const c of fixture.cases) {
    assert.equal(c.series, 0);
    assert.equal(c.scalar.length, c.localSystems.length);
    assert.equal(c.L.length, c.scalar.length);
    assert.equal(c.omega.length, c.scalar.length);
    for (const matrix of [c.scalar, c.L, c.omega]) {
      assert(matrix.every((row) => row.length === c.scalar.length));
      for (const p of matrix.flat()) {
        assert.deepEqual(p, canonicalPolynomial(p));
      }
    }
  }
}

export function verifyICCACase(
  api: FixtureAPI,
  entry: ICCReference,
  input: RootDatum | RootDatumCoset = iccAInput(api, {
    family: entry.family,
    parameters: requiredFixture(entry.parameters),
  }),
  options: ICCTableOptions = {},
  classFields: readonly ICCClassField[] | undefined = undefined,
) {
  assert.equal(typeof api.iccTable, 'function', 'ICC entry point is unavailable');
  const uc = api.unipotentClasses(input, entry.characteristic);
  const t = api.iccTable(uc, entry.series, options);
  assert(t instanceof api.ICCTable);
  assert.equal(t.uc, uc);
  assert.equal(t.group, uc.group);
  assert.equal(t.coset, uc.coset);
  assert.equal(t, api.iccTable(uc, entry.series, options));
  assert.equal(t.series, entry.series);
  assert.equal(t.characteristic, entry.characteristic);
  assert.equal(t.group.rank, entry.rootRank);
  assert.deepEqual(t.group.simpleroots, entry.simpleRoots);
  assert.deepEqual(t.group.simplecoroots, entry.simpleCoroots);
  assert.deepEqual(t.coset?.F ?? identity(t.group.rank), entry.F);
  assert.equal(t.uc.classes.length, entry.geometricClasses.length);
  if (classFields === undefined) {
    // Earlier ICC inventories record the geometric fields available at export.
    // Compare every recorded field; later component labels have their own
    // complete class-metadata oracle inventory.
    const recorded = t.uc.classes.map((c, i) =>
      projectClass(c, Object.keys(entry.geometricClasses[i]) as ICCClassField[]),
    );
    assert.deepEqual(recorded, entry.geometricClasses);
  } else {
    const project = (c: import('./ICCReference.ts').ICCClassRecord) => projectClass(c, classFields);
    assert.deepEqual(t.uc.classes.map(project), entry.geometricClasses.map(project));
  }
  for (const key of [
    'classPartitions',
    'relativeRank',
    'relativeCartan',
    'levi',
    'localSystems',
    'dimBu',
    'blocks',
    'rowNames',
    'columnNames',
  ] as const) {
    assert.deepEqual(t[key], entry[key], key);
  }
  assert(Object.isFrozen(t));
  for (const key of [
    'localSystems',
    'dimBu',
    'blocks',
    'rowNames',
    'columnNames',
    'classPartitions',
    'levi',
    'relativeCartan',
  ] as const) {
    assert(Object.isFrozen(t[key]), key);
  }
  let polynomials = 0,
    coefficients = 0,
    numericEntries = 0;
  for (const key of ['scalar', 'L', 'omega'] as const) {
    assert(Object.isFrozen(t[key]) && t[key].every(Object.isFrozen));
    assert.deepEqual(
      t[key].map((row) => row.map(canonicalPolynomial)),
      entry[key],
      key,
    );
    polynomials += entry[key].flat().length;
    coefficients += entry[key].flat().reduce((sum, p) => sum + p.length, 0);
  }
  for (const sample of entry.specializations) {
    const numeric = t.specialize(sample.fieldSize);
    assert.equal(numeric.fieldSize, BigInt(sample.fieldSize));
    assert.equal(numeric.uc, t.uc);
    assert.equal(numeric.group, t.group);
    assert.equal(numeric.coset, t.coset);
    assert(Object.isFrozen(numeric));
    for (const key of ['scalar', 'L', 'omega'] as const) {
      assert.deepEqual(
        numeric[key].map((row) => row.map(String)),
        sample[key],
      );
      assert(Object.isFrozen(numeric[key]) && numeric[key].every(Object.isFrozen));
      numericEntries += numeric[key].flat().length;
    }
  }
  return { polynomials, coefficients, numericEntries };
}

export function verifyICCAFixtures(api: FixtureAPI) {
  const fixture = readFixture('icc-a.json', new URL('./oracles/icc-a.json', import.meta.url));
  verifyICCAInventory(fixture);
  const counts = { cases: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of fixture.cases) {
    const values = verifyICCACase(api, c);
    counts.cases++;
    for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
      counts[key] += values[key];
    }
  }
  return counts;
}
