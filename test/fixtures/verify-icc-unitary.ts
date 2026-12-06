import assert from 'node:assert/strict';
import type { ICCTableOptions, RootDatum, RootDatumCoset } from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { NamedDatumSpec } from './ICCReference.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCACase } from './verify-icc-a.ts';
import { forkRevision, forkUrl } from './verify.ts';
type UnitaryCaseSpec = readonly [string, readonly number[], number, number, string];

export function iccUnitaryCases(): UnitaryCaseSpec[] {
  const cases: UnitaryCaseSpec[] = [
    ['u', [3], 0, 1, 'all'],
    ['su', [3], 0, 2, 'all'],
    ['su', [4], 0, 5, 'all'],
    ['su', [6], 0, 3, 'all'],
    ['su', [6], 2, 2, 'all'],
  ];
  const add = (
    family: string,
    args: readonly number[],
    p: number,
    Q: number,
    selection: string = 'all',
  ) => {
    const entry: UnitaryCaseSpec = [family, args, p, Q, selection];
    if (!cases.some((c) => JSON.stringify(c) === JSON.stringify(entry))) {
      cases.push(entry);
    }
  };
  for (const n of [2, 3, 4, 6, 8]) {
    for (const family of ['u', 'su', 'psu'] as const) {
      add(family, [n], 0, 1);
    }
  }
  for (const [n, p, Q] of [
    [3, 2, 2],
    [3, 3, 3],
    [3, 2, 4],
    [3, 0, 5],
    [4, 0, 3],
    [4, 3, 3],
    [4, 2, 2],
    [6, 0, 2],
    [6, 0, 4],
    [6, 0, 5],
    [6, 3, 3],
    [6, 2, 4],
    [6, 5, 5],
    [8, 0, 3],
    [8, 0, 7],
    [8, 2, 2],
    [8, 3, 3],
  ] as const) {
    add('su', [n], p, Q);
  }
  for (const family of ['u', 'psu'] as const) {
    for (const [n, p, Q] of [
      [3, 2, 2],
      [4, 3, 3],
      [6, 5, 5],
      [8, 7, 7],
    ] as const) {
      add(family, [n], p, Q);
    }
  }
  for (const [args, p, Q] of [
    [[4, 2], 0, 3],
    [[4, 2], 2, 2],
    [[6, 2], 0, 5],
    [[6, 2], 2, 2],
    [[6, 3], 0, 2],
    [[6, 3], 3, 3],
    [[8, 4], 0, 3],
    [[8, 4], 0, 7],
    [[9, 3], 2, 8],
    [[9, 3], 3, 3],
  ] as const) {
    add('sumod', args, p, Q);
  }
  return [
    ...cases,
    ['su', [9], 2, 8, 'all'],
    ['su', [9], 2, 2, 'nonprincipal'],
    ['su', [10], 0, 9, 'nonprincipal'],
    ['su', [12], 0, 11, 'nonprincipal'],
    ['sumod', [12, 4], 0, 3, 'nonprincipal'],
    ['su-shear', [6], 3, 3, 'all'],
    ['sumod-shear', [6, 3], 2, 2, 'all'],
    ['su-torus', [4, 1], 0, 3, 'all'],
    ['su-torus-central-inverse', [4, 1], 0, 3, 'all'],
    ['sumod-torus', [4, 2, 1], 3, 3, 'all'],
    ['su-roots-reordered', [4], 0, 3, 'all'],
    ['su-roots-reordered', [6], 0, 5, 'all'],
    ['u', [1], 0, 1, 'all'],
  ];
}

const identity = (n: number): number[][] =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Number(i === j)));
const multiply = (
  A: readonly (readonly number[])[],
  B: readonly (readonly number[])[],
): number[][] => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)));
export function iccUnitaryInput(
  api: FixtureAPI,
  entry: NamedDatumSpec,
): RootDatum | RootDatumCoset {
  const { family, parameters: args } = entry;
  if (family === 'sumod') {
    const G = api.rootdatum('slmod', ...args);
    return api.spets(
      G,
      identity(G.rank).map((r) => r.map((x) => -x)),
    );
  }
  if (family === 'su-shear' || family === 'sumod-shear') {
    let original;
    if (family === 'sumod-shear') {
      original = iccUnitaryInput(api, { family: 'sumod', parameters: args });
    } else {
      original = api.rootdatum('su', ...args);
    }
    assert(original instanceof api.RootDatumCoset);
    const G = original.W;
    const U = identity(G.rank);
    const V = identity(G.rank);
    U[0][1] = 1;
    V[0][1] = -1;
    const H = new api.RootDatum(
      G.simpleroots.map((row) => row.map((x, i) => (i === 1 ? x + row[0] : x))),
      G.simplecoroots.map((row) => row.map((x, i) => (i === 0 ? x - row[1] : x))),
    );
    return api.spets(H, multiply(multiply(V, original.F), U));
  }
  if (['su-torus', 'su-torus-central-inverse', 'sumod-torus'].includes(family)) {
    let original;
    let extra;
    if (family === 'sumod-torus') {
      original = iccUnitaryInput(api, { family: 'sumod', parameters: args.slice(0, 2) });
      extra = args[2];
    } else {
      original = api.rootdatum('su', args[0]);
      extra = args[1];
    }
    assert(original instanceof api.RootDatumCoset);
    const H = original.W.product(api.torus(extra));
    const F = identity(H.rank);
    for (let i = 0; i < original.W.rank; i++) {
      for (let j = 0; j < original.W.rank; j++) {
        F[i][j] = original.F[i][j];
      }
    }
    if (family === 'su-torus-central-inverse') {
      for (let i = original.W.rank; i < H.rank; i++) {
        F[i][i] = -1;
      }
    }
    return api.spets(H, F);
  }
  if (family === 'su-roots-reordered') {
    const original = api.rootdatum('su', ...args);
    let perm = [2, 0, 4, 1, 3];
    if (args[0] === 4) {
      perm = [1, 2, 0];
    }
    const G = original.W;
    const H = new api.RootDatum(
      perm.map((i) => G.simpleroots[i]),
      perm.map((i) => G.simplecoroots[i]),
    );
    return api.spets(H, original.F);
  }
  const result = api.rootdatum(family, ...args);
  assert(!(result instanceof api.ReeFrobenius));
  return result;
}

export function verifyICCUnitaryInventory(fixture: OracleFixtureMap['icc-unitary-a.json']) {
  assert.equal(fixture.schema, 'chevie-icc-unitary-a-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [
      c.family,
      c.parameters,
      c.characteristic,
      c.constructorField,
      c.selection,
    ]),
    iccUnitaryCases(),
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
    assert.equal(c.seriesCount, c.effectiveComponentOrders.at(-1));
    for (const s of c.series) {
      assert.equal(s.seriesCount, c.seriesCount);
      if (c.parameters[0] > 1) {
        assert.equal(s.centralCharacter[0].order, s.centralCharacterOrder);
      }
      assert.equal(s.scalar.length, s.localSystems.length);
      assert.equal(s.effectiveLocalSystems.length, s.localSystems.length);
      const permutation = s.relativeSimpleRootOrder;
      assert.deepEqual(
        s.relativeCartan,
        permutation.map((i) => permutation.map((j) => s.sourceRelativeCartan[i][j])),
      );
      assert.deepEqual(
        s.relativeFrobenius,
        permutation.map((i) => permutation.indexOf(s.sourceRelativeFrobenius[i])),
      );
      for (const matrix of [s.scalar, s.L, s.omega]) {
        assert.equal(matrix.length, s.scalar.length);
        assert(matrix.every((r) => r.length === s.scalar.length));
        for (const polynomial of matrix.flat()) {
          assert.deepEqual(polynomial, canonicalPolynomial(polynomial));
        }
      }
      for (const sample of s.specializations) {
        assert.equal((sample.fieldSize + 1) % s.centralCharacterOrder, 0);
        if (c.characteristic !== 0) {
          let rest = sample.fieldSize;
          while (rest % c.characteristic === 0) {
            rest /= c.characteristic;
          }
          assert.equal(rest, 1);
        }
      }
    }
  }
}

export function verifyICCUnitarySeries(
  api: FixtureAPI,
  entry: OracleFixtureMap['icc-unitary-a.json']['cases'][number],
  series: {
    L: Array<Array<Array<[number, string, string]>>>;
    blocks: Array<Array<number>>;
    centralCharacter: Array<{ exponent: number; order: number }>;
    centralCharacterOrder: number;
    columnNames: Array<string>;
    dimBu: Array<number>;
    effectiveLocalSystems: Array<Array<number>>;
    effectiveRowNames: Array<string>;
    levi: Array<number>;
    localSystems: Array<[number, number]>;
    omega: Array<Array<Array<[number, string, string]>>>;
    relativeCartan: Array<Array<number>>;
    relativeFrobenius: Array<number>;
    relativeRank: number;
    relativeSimpleRootOrder: Array<number>;
    rowNames: Array<string>;
    scalar: Array<Array<Array<[number, string, string]>>>;
    series: number;
    seriesCount: number;
    sourceRelativeCartan: Array<Array<number>>;
    sourceRelativeFrobenius: Array<number>;
    specializations: Array<{
      L: Array<Array<string>>;
      fieldSize: number;
      omega: Array<Array<string>>;
      scalar: Array<Array<string>>;
    }>;
  },
) {
  const input = iccUnitaryInput(api, entry);
  let options: ICCTableOptions = {};
  if (entry.fieldBranch !== null) {
    options = { fieldSize: entry.fieldBranch };
  }
  const normalized = { ...entry, ...series, levi: [...series.levi].sort((a, b) => a - b) };
  const counts = verifyICCACase(api, normalized, input, options);
  const uc = api.unipotentClasses(input, entry.characteristic);
  const t = api.iccTable(uc, series.series, options);
  assert.equal(t.seriesCount, series.seriesCount);
  assert.deepEqual(t.centralCharacter, series.centralCharacter);
  assert(Object.isFrozen(t.centralCharacter) && t.centralCharacter.every(Object.isFrozen));
  assert.deepEqual(
    t.relativeFrobenius ?? Array.from({ length: t.relativeRank }, (_, i) => i),
    series.relativeFrobenius,
  );
  if (t.relativeFrobenius !== undefined) {
    assert(Object.isFrozen(t.relativeFrobenius));
  }
  assert.equal(
    t.fieldBranch,
    options.fieldSize === undefined ? undefined : BigInt(options.fieldSize),
  );
  assert.deepEqual(
    t.coset?.phi.slice(0, t.group.semisimpleRank) ??
      Array.from({ length: t.group.semisimpleRank }, (_, i) => i),
    entry.rootFrobenius,
  );
  for (const [c, a] of t.localSystems) {
    assert(a >= 0 && a < entry.geometricComponentCharacterNames[c].length);
  }
  for (const sample of series.specializations) {
    const numeric = t.specialize(sample.fieldSize);
    assert.equal(numeric.relativeFrobenius, t.relativeFrobenius);
    assert.equal(numeric.fieldBranch, t.fieldBranch);
    assert.equal(numeric.seriesCount, t.seriesCount);
    assert.equal(numeric.centralCharacter, t.centralCharacter);
    assert(!Object.hasOwn(numeric, 'validateField'), 'Family validation stays private');
  }
  return counts;
}

export function verifyICCUnitaryFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'icc-unitary-a.json',
    new URL('./oracles/icc-unitary-a.json', import.meta.url),
  );
  verifyICCUnitaryInventory(fixture);
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const entry of fixture.cases) {
    counts.cases++;
    for (const series of entry.series) {
      const result = verifyICCUnitarySeries(api, entry, series);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries'] as const) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
