import assert from 'node:assert/strict';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { ICCClassField } from './ICCReference.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCACase } from './verify-icc-a.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function iccBCCases() {
  const cases = [];
  for (const r of [2, 3, 4]) {
    for (const family of ['pso', 'so', 'spin', 'sp', 'psp', 'csp'] as const) {
      for (const p of [0, 2]) {
        let n = 2 * r;
        if (['pso', 'so', 'spin'].includes(family)) {
          n++;
        }
        cases.push([family, n, p, 'all']);
      }
    }
  }
  for (const r of [5, 6]) {
    for (const family of ['pso', 'so', 'spin', 'sp', 'psp', 'csp'] as const) {
      for (const p of [0, 2]) {
        let n = 2 * r;
        if (['pso', 'so', 'spin'].includes(family)) {
          n++;
        }
        cases.push([family, n, p, 'nonprincipal']);
      }
    }
  }
  return [
    ...cases,
    ['spin', 15, 0, 'nonprincipal'],
    ['sp', 14, 0, 'nonprincipal'],
    ['csp', 14, 2, 'nonprincipal'],
    ['so', 15, 2, 'nonprincipal'],
    ['spin', 9, 3, 'all'],
    ['sp', 6, 5, 'all'],
    ['csp', 6, 3, 'all'],
    ['sp-torus', 6, 0, 'all'],
    ['csp-shear', 6, 2, 'all'],
    ['so-reordered', 9, 0, 'all'],
  ];
}

export function iccBCInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-bc.json']['cases'][number],
) {
  const { family, dimension: n } = entry;
  if (family === 'sp-torus') {
    return api.rootdatum('sp', n).product(api.torus(1));
  }
  if (family === 'csp-shear') {
    const G = api.rootdatum('csp', n);
    return new api.RootDatum(
      G.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
      G.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
    );
  }
  if (family === 'so-reordered') {
    const G = api.rootdatum('so', n);
    const perm = [2, 0, 3, 1];
    return new api.RootDatum(
      perm.map((i) => G.simpleroots[i]),
      perm.map((i) => G.simplecoroots[i]),
    );
  }
  return api.rootdatum(family, n);
}

export function verifyICCBCInventory(fixture: OracleFixtureMap['icc-bc.json']) {
  assert.equal(fixture.schema, 'chevie-icc-bc-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.dimension, c.characteristic, c.selection]),
    iccBCCases(),
  );
  for (const c of fixture.cases) {
    const indices = Array.from({ length: c.seriesCount }, (_, i) => i);
    if (c.selection === 'nonprincipal') {
      indices.shift();
    }
    assert.deepEqual(
      c.series.map((s) => s.series),
      indices,
    );
    for (const s of c.series) {
      const n = s.localSystems.length;
      assert.equal(s.scalar.length, n);
      assert.equal(s.seriesCount, c.seriesCount);
      assert.deepEqual(
        s.dimBu,
        s.localSystems.map(([i]) => c.geometricClasses[i].dimBu),
      );
      assert.deepEqual(
        [...s.blocks.flat()].sort((a, b) => a - b),
        Array.from({ length: n }, (_, i) => i),
      );
      for (const [i, a] of s.localSystems) {
        assert(a >= 0 && a < c.geometricClasses[i].componentCharacterNames.length);
      }
      for (const matrix of [s.scalar, s.L, s.omega]) {
        assert.equal(matrix.length, n);
        assert(matrix.every((row) => row.length === n));
        for (const polynomial of matrix.flat()) {
          assert.deepEqual(polynomial, canonicalPolynomial(polynomial));
        }
      }
    }
  }
}

export function verifyICCBCSeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-bc.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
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
    sourceLocalSystems: Array<Array<number>>;
    sourceRowNames: Array<string>;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  },
) {
  const normalized = { ...entry, ...series, levi: [...series.levi].sort((a, b) => a - b) };
  const fields: ICCClassField[] = [
    'partition',
    'name',
    'dimension',
    'dimBu',
    'componentGroupOrder',
  ];
  if (entry.characteristic === 2) {
    fields.push('epsilonZeroParts');
  }
  const counts = verifyICCACase(api, normalized, iccBCInput(api, entry), {}, fields);
  const t = api.iccTable(
    api.unipotentClasses(iccBCInput(api, entry), entry.characteristic),
    series.series,
  );
  assert.equal(t.seriesCount, series.seriesCount);
  assert.deepEqual(t.centralCharacter, series.centralCharacter);
  assert(Object.isFrozen(t.centralCharacter) && t.centralCharacter.every(Object.isFrozen));
  assert.equal(t.fieldBranch, undefined);
  assert.equal(t.relativeFrobenius, undefined);
  for (const [c, a] of t.localSystems) {
    assert(a >= 0 && a < entry.geometricClasses[c].componentCharacterNames.length);
  }
  // A source ordinary-character table cannot determine a nonabelian group's
  // geometric element orders. Preserve those reference diagnostics separately.
  if (entry.family === 'spin' && entry.characteristic !== 2) {
    const q = 3n;
    const explicit = api.iccTable(t.uc, series.series, { fieldSize: q });
    assert.equal(explicit.fieldBranch, q);
    for (const key of ['scalar', 'L', 'omega', 'localSystems', 'rowNames'] as const) {
      assert.deepEqual(explicit[key], t[key]);
    }
  }
  return counts;
}

export function verifyICCBCFixtures(api: FixtureAPI, representative: boolean = false) {
  const fixture = readFixture('icc-bc.json', new URL('./oracles/icc-bc.json', import.meta.url));
  verifyICCBCInventory(fixture);
  let cases = fixture.cases;
  if (representative) {
    cases = cases.filter((c) => c.dimension <= 7 || c.dimension === 9 || c.family === 'csp-shear');
  }
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCBCSeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
