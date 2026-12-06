import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCACase } from './verify-icc-a.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function iccCenterCases() {
  const cases: [string, readonly number[], number, string][] = [
    ['sl', [3], 0, 'all'],
    ['slmod', [4, 2], 0, 'all'],
    ['sl', [3], 3, 'all'],
    ['slmod', [4, 2], 2, 'all'],
  ];
  for (const n of [2, 3, 4, 6, 8]) {
    for (const p of [0, 2, 3]) {
      if (!cases.some(([f, args, q]) => f === 'sl' && args[0] === n && q === p)) {
        cases.push(['sl', [n], p, 'all']);
      }
    }
  }
  cases.push(
    ['sl', [5], 0, 'all'],
    ['sl', [5], 5, 'all'],
    ['sl', [9], 0, 'all'],
    ['sl', [9], 3, 'all'],
  );
  for (const args of [
    [6, 2],
    [6, 3],
    [8, 2],
    [8, 4],
    [9, 3],
  ] as const) {
    for (const p of [0, 2, 3]) {
      cases.push(['slmod', args, p, 'all']);
    }
  }
  return [
    ...cases,
    ['sl', [10], 0, 'nonprincipal'],
    ['sl', [12], 0, 'nonprincipal'],
    ['slmod', [12, 3], 0, 'nonprincipal'],
    ['slmod', [12, 4], 0, 'nonprincipal'],
    ['slmod', [12, 6], 0, 'nonprincipal'],
    ['gl', [4], 0, 'all'],
    ['pgl', [4], 0, 'all'],
    ['sl-torus', [3, 1], 0, 'all'],
    ['slmod-torus', [4, 2, 1], 3, 'all'],
    ['sl-torus-inverse', [4, 1], 3, 'all'],
    ['sl-shear', [6], 3, 'all'],
    ['slmod-shear', [6, 3], 2, 'all'],
    ['sl-roots-reordered', [4], 3, 'all'],
    ['sl-roots-reordered', [6], 0, 'all'],
  ];
}

const identity = (n: number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
export function iccCenterInput(
  api: FixtureAPI,
  entry: {
    readonly family: string;
    readonly parameters: readonly number[];
    readonly F: import('../../src/index.js').Matrix;
  },
) {
  const { family, parameters: args } = entry;
  if (['sl-torus', 'slmod-torus', 'sl-torus-inverse'].includes(family)) {
    let original;
    let extra;
    if (family === 'slmod-torus') {
      original = api.rootdatum('slmod', args[0], args[1]);
      extra = args[2];
    } else {
      original = api.rootdatum('sl', args[0]);
      extra = args[1];
    }
    const group = original.product(api.torus(extra));
    if (family === 'sl-torus-inverse') {
      const F = identity(group.rank);
      for (let i = original.rank; i < group.rank; i++) {
        F[i][i] = -1;
      }
      return api.spets(group, F);
    }
    return group;
  }
  if (['sl-shear', 'slmod-shear'].includes(family)) {
    let G;
    if (family === 'slmod-shear') {
      G = api.rootdatum('slmod', ...args);
    } else {
      G = api.rootdatum('sl', ...args);
    }
    return new api.RootDatum(
      G.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
      G.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
    );
  }
  if (family === 'sl-roots-reordered') {
    const G = api.rootdatum('sl', ...args);
    let perm = [2, 0, 4, 1, 3];
    if (args[0] === 4) {
      perm = [1, 2, 0];
    }
    return new api.RootDatum(
      perm.map((i) => G.simpleroots[i]),
      perm.map((i) => G.simplecoroots[i]),
    );
  }
  const result = api.rootdatum(family, ...args);
  assert(!(result instanceof api.ReeFrobenius));
  return result;
}

export function verifyICCCenterInventory(fixture: OracleFixtureMap['icc-split-a-center.json']) {
  assert.equal(fixture.schema, 'chevie-icc-split-a-center-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.parameters, c.characteristic, c.selection]),
    iccCenterCases(),
  );
  for (const c of fixture.cases) {
    const center = requiredFixture(c.geometricClasses.at(-1)).componentGroupOrder;
    assert.equal(c.seriesCount, center);
    const indices = Array.from({ length: center }, (_, i) => i);
    if (c.selection === 'nonprincipal') {
      indices.shift();
    }
    assert.deepEqual(
      c.series.map((s) => s.series),
      indices,
    );
    for (const s of c.series) {
      assert.equal(s.seriesCount, center);
      assert.equal(s.centralCharacter[0].order, s.centralCharacterOrder);
      assert.equal(s.scalar.length, s.localSystems.length);
      assert.equal(s.L.length, s.scalar.length);
      assert.equal(s.omega.length, s.scalar.length);
      for (const matrix of [s.scalar, s.L, s.omega]) {
        assert(matrix.every((row) => row.length === s.scalar.length));
        for (const polynomial of matrix.flat()) {
          assert.deepEqual(polynomial, canonicalPolynomial(polynomial));
        }
      }
      for (const sample of s.specializations) {
        assert.equal((sample.fieldSize - 1) % s.centralCharacterOrder, 0);
        if (c.characteristic !== 0) {
          let rest = sample.fieldSize;
          while (rest % c.characteristic === 0) {
            rest /= c.characteristic;
          }
          assert.equal(rest, 1, 'Sample must have the requested defining prime');
        }
      }
    }
  }
}

export function verifyICCCenterSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-split-a-center.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
    centralCharacterOrder: number;
    columnNames: Array<string>;
    dimBu: Array<number>;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, string, string]>>>;
    relativeCartan: Array<Array<number>>;
    relativeRank: number;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, string, string]>>>;
    series: number;
    seriesCount: number;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  },
) {
  const input = iccCenterInput(api, entry);
  const normalized = { ...entry, ...series, levi: [...series.levi].sort((a, b) => a - b) };
  const counts = verifyICCACase(api, normalized, input);
  const t = api.iccTable(api.unipotentClasses(input, entry.characteristic), series.series);
  assert.equal(t.seriesCount, series.seriesCount);
  assert.deepEqual(t.centralCharacter, series.centralCharacter);
  assert(Object.isFrozen(t.centralCharacter) && t.centralCharacter.every(Object.isFrozen));
  for (const sample of series.specializations) {
    const numeric = t.specialize(sample.fieldSize);
    assert.equal(numeric.seriesCount, t.seriesCount);
    assert.equal(numeric.centralCharacter, t.centralCharacter);
  }
  return counts;
}

export function verifyICCCenterFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'icc-split-a-center.json',
    new URL('./oracles/icc-split-a-center.json', import.meta.url),
  );
  verifyICCCenterInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const entry of fixture.cases) {
    counts.cases++;
    for (const series of entry.series) {
      const result = verifyICCCenterSeries(api, entry, series);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
