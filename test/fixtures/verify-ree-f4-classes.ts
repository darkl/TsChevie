import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture, requiredFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyReeF4Inventory(fixture: OracleFixtureMap['ree-f4-class-metadata.json']) {
  assert.equal(fixture.schema, 'chevie-ree-f4-class-metadata-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.deepEqual(
    fixture.cases.map((c) => [c.frame, c.permutation]),
    [
      ['adjoint', [0, 1, 2, 3]],
      ['adjoint', [3, 1, 0, 2]],
      ['adjoint', [3, 2, 1, 0]],
      ['simply-connected', [0, 1, 2, 3]],
      ['shear', [2, 0, 3, 1]],
    ],
  );
  for (const c of fixture.cases) {
    assert.equal(c.characteristic, 2);
    assert.equal(c.classes.length, 10);
    assert.equal(c.metadata.rationalClassNames.length, 19);
    assert.deepEqual(c.stableSplitClassIndices, [0, 2, 3, 7, 9, 10, 13, 14, 15, 17]);
    assert.deepEqual(c.metadata.rationalClassCounts, [1, 1, 1, 1, 1, 3, 3, 2, 4, 2]);
    assert.deepEqual(
      c.fields.map((f) => f.fieldSize),
      [2, 8, 32, 128],
    );
    assert.deepEqual(
      c.pullbacks.map((f) => f.m),
      [0, 1, 2, 3, 7, 31, 100],
    );
    for (const field of c.fields) {
      assert.deepEqual(field.metadata, c.metadata);
    }
    assert.equal(c.classes[6].componentGroupOrder, 8);
    assert.deepEqual(c.classes[6].componentFrobenius, {
      classPermutation: [0, 3, 2, 1, 4],
      characterPermutation: [4, 1, 2, 3, 0],
      stableCharacterIndices: [3, 2, 1],
      twistedClassNames: ['', '1', '121'],
      twistedClassSizes: [4, 2, 2],
    });
  }
}

export function reeF4Input(
  api: FixtureAPI,
  entry: Pick<
    OracleFixtureMap['ree-f4-class-metadata.json']['cases'][number],
    'simpleRoots' | 'simpleCoroots'
  >,
) {
  return new api.ReeFrobenius(new api.RootDatum(entry.simpleRoots, entry.simpleCoroots));
}

function multiply(
  a: import('../../src/index.js').ReePullbackMatrix | bigint[][],
  b: import('../../src/index.js').ReePullbackMatrix | bigint[][],
) {
  return a.map((row) => b[0].map((_, j) => row.reduce((sum, x, i) => sum + x * b[i][j], 0n)));
}

export function verifyReeF4Frobenius(
  api: FixtureAPI,
  entry: OracleFixtureMap['ree-f4-class-metadata.json']['cases'][number],
) {
  const f = reeF4Input(api, entry);
  assert.equal(f.characteristic, 2);
  assert.equal(f.twistOrder, 2);
  assert.deepEqual(f.J, entry.basePullback);
  assert.deepEqual(f.simpleRootPermutation, entry.simpleRootPermutation);
  assert(Object.isFrozen(f) && Object.isFrozen(f.J) && f.J.every(Object.isFrozen));
  const base = entry.basePullback.map((row) => row.map(BigInt));
  for (const sample of entry.pullbacks) {
    const Q = BigInt(sample.fieldSize);
    const F = f.pullback(Q);
    assert.deepEqual(
      F.map((row) => row.map(String)),
      sample.matrix,
    );
    assert(Object.isFrozen(F) && F.every(Object.isFrozen));
    const square = multiply(F, F);
    assert.deepEqual(
      square,
      base.map((row, i) =>
        row.map((_, j) => {
          if (i === j) {
            return Q;
          }
          return 0n;
        }),
      ),
    );
    for (const [i, s] of f.W.reflectionMatrices.entries()) {
      const other: import('../../src/index.js').Matrix =
        f.W.reflectionMatrices[f.simpleRootPermutation[i]];
      assert.deepEqual(
        multiply(
          s.map((row) => row.map(BigInt)),
          F,
        ),
        multiply(
          F,
          other.map((row) => row.map(BigInt)),
        ),
      );
    }
  }
  assert.equal(new Set(f.phi).size, 48);
  for (let r = 0; r < 48; r++) {
    const image = multiply([f.W.roots[r].map(BigInt)], base)[0];
    assert.deepEqual(
      image,
      f.W.roots[f.phi[r]].map((x) => BigInt(x) * BigInt(f.rootMultipliers[r])),
    );
    const dual = base[0].map((_, j) => base.map((row) => row[j]));
    const corootImage = multiply([f.W.coroots[r].map(BigInt)], dual)[0];
    assert.deepEqual(
      corootImage,
      f.W.coroots[f.phi[r]].map((x) => BigInt(x) * BigInt(f.rootMultipliers[f.phi[r]])),
    );
    assert.equal(f.phi[f.phi[r]], r);
    assert.equal(f.rootMultipliers[r] * f.rootMultipliers[f.phi[r]], 2);
    assert.equal(api.Frobenius(f)(r), f.phi[r]);
    assert.equal(f.frobeniusRoot(r, 2), r);
    assert.equal(f.frobeniusRoot(r, -1), f.phi[r]);
    for (let i = 0; i < 4; i++) {
      assert.equal(
        f.phi[f.W.generators[i][r]],
        f.W.generators[f.simpleRootPermutation[i]][f.phi[r]],
      );
    }
  }
  for (const sample of entry.fields) {
    assert.equal(String(f.groupOrder(sample.fieldSize)), sample.groupOrder);
  }
  for (const Q of [0, 1, 3, 4, 16, 64, 12, -2, 2.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => f.pullback(Q), RangeError);
    assert.throws(() => f.groupOrder(Q), RangeError);
  }
  for (const r of [-1, 48, 1.5, NaN]) {
    assert.throws(() => f.frobeniusRoot(r), RangeError);
  }
}

export function verifyReeF4Classes(
  api: FixtureAPI,
  entry: OracleFixtureMap['ree-f4-class-metadata.json']['cases'][number],
) {
  const f = reeF4Input(api, entry);
  const uc = api.unipotentClasses(f);
  assert.equal(uc.group, f.W);
  assert.equal(uc.frobeniusIsogeny, f);
  assert.equal(uc.coset, undefined);
  assert.equal(uc.characteristic, 2);
  assert.equal(api.unipotentClasses(f, 2), uc);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.closureCovers, entry.metadata.closureCovers);
  assert.deepEqual(uc.rationalClasses, entry.metadata.rationalClasses);
  assert.deepEqual(uc.rationalClassNames, entry.metadata.rationalClassNames);
  const split = api.unipotentClasses(f.W, 2);
  for (const [i, c] of uc.classes.entries()) {
    const { componentFrobenius, ...geometric } = c;
    assert.deepEqual(geometric, split.classes[entry.stableSplitClassIndices[i]]);
    assert(Object.isFrozen(c));
  }
  for (const field of entry.fields) {
    assert.deepEqual(uc.rationalClassCounts(field.fieldSize), field.metadata.rationalClassCounts);
    assert.deepEqual(uc.rationalClassesAt(field.fieldSize), field.metadata.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(field.fieldSize), field.metadata.rationalClassNames);
  }
  for (const Q of [3, 4, 16, 64]) {
    assert.throws(() => uc.rationalClassNamesAt(Q), RangeError);
  }
  assert.throws(() => api.unipotentClasses(f, 3), RangeError);
  assert.deepEqual(
    uc.springerSeries.map((series) => series.localSystems.length),
    [11, 1, 3, 1, 1, 1, 1],
  );
  assert(Object.isFrozen(uc.springerSeries));
  assert.throws(() => api.greenTable(uc), /Ree F4/);
  assert.throws(() => api.unipotentValues(uc), /exact/);
  return { classes: 10, rationalColumns: 19, fields: entry.fields.length };
}

// Himstedt-Huang, TablesA.3/A.7: three D8 twisted classes and four
// regular classes survive. The displayed parabolic representatives certify
// distinct ambient classes; no parabolic character table is copied here.
export function verifyReeF4Fusion(api: FixtureAPI) {
  const f = api.rootdatum('2F4');
  const uc = api.unipotentClasses(f);
  // Brunat, math/0610476, Section3.6 and Table9, in native geometric order.
  assert.deepEqual(
    uc.classes.map((c) => [c.name, c.dimBu, c.componentGroupOrder]),
    [
      ['1', 24, 1],
      ['~A1', 13, 1],
      ['A1+~A1', 10, 1],
      ['~A2+A1', 6, 1],
      ['C3(a1)', 5, 1],
      ['F4(a3)', 4, 6],
      ['F4(a2)', 2, 8],
      ['F4(a1)', 1, 2],
      ['F4', 0, 4],
      ['(B2)2', 8, 2],
    ],
  );
  const c = uc.classes.findIndex((c) => c.name === 'F4(a2)');
  const regular = uc.classes.findIndex((c) => c.name === 'F4');
  for (const Q of [8, 32, 128]) {
    assert.equal(uc.rationalClassesAt(Q).filter(([i]) => i === c).length, 3);
    assert.equal(uc.rationalClassesAt(Q).filter(([i]) => i === regular).length, 4);
    const A = uc.classes[c];
    assert.equal(A.componentGroupOrder, 8);
    const centralizerFactors = requiredFixture(A.componentFrobenius).twistedClassSizes.map((size) =>
      BigInt(8 / size),
    );
    assert.deepEqual(
      centralizerFactors.map((n) => n * BigInt(Q) ** 4n),
      [2n, 4n, 4n].map((n) => n * BigInt(Q) ** 4n),
    );
    const exponent = BigInt((f.W.rank + 2 * uc.classes[regular].dimBu) / 2);
    assert.equal(
      BigInt(uc.classes[regular].componentGroupOrder) * BigInt(Q) ** exponent,
      4n * BigInt(Q) ** 2n,
    );
  }
  // The full Ree group at Q=2 is the index-two extension of the Tits group.
  assert.equal(f.groupOrder(2), 35942400n);
  assert.notEqual(f.groupOrder(2), 17971200n);
  // GAP CTblLib1.3.11, ctotwis1.tbl: full 2F4(2)'.2, 2-power-order columns.
  // Use centralizer facts without importing the upstream character table.
  const centralizers = [
    16, 16, 16, 16, 16, 16, 32, 64, 64, 128, 128, 192, 256, 384, 1280, 1280, 3072, 20480, 35942400,
  ].map(BigInt);
  assert.equal(uc.rationalClassNamesAt(2).length, centralizers.length);
  let unipotentCount = 0n;
  for (const centralizer of centralizers) {
    assert.equal(f.groupOrder(2) % centralizer, 0n);
    unipotentCount += f.groupOrder(2) / centralizer;
  }
  assert.equal(unipotentCount, 2n ** 24n);
}

export function verifyReeF4Fixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'ree-f4-class-metadata.json',
    new URL('./oracles/ree-f4-class-metadata.json', import.meta.url),
  );
  verifyReeF4Inventory(fixture);
  const counts = { cases: 0, classes: 0, rationalColumns: 0, fields: 0 };
  for (const entry of fixture.cases) {
    verifyReeF4Frobenius(api, entry);
    const r = verifyReeF4Classes(api, entry);
    counts.cases++;
    counts.classes += r.classes;
    counts.rationalColumns += r.rationalColumns;
    counts.fields += r.fields;
  }
  verifyReeF4Fusion(api);
  return counts;
}
