import type {MergedOracleRecord} from './FixtureTypes.ts';
export type BaselineFile = keyof typeof fixtureManifest;
export type BaselineFixture = MergedOracleRecord<OracleFixtureMap[BaselineFile]>;
export type BaselineCase = MergedOracleRecord<OracleFixtureMap[BaselineFile]['cases'][number]>;
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import assert from 'node:assert/strict';
import { canonicalPolynomial, canonicalCoefficient } from './canonical.ts';
export const revision = '00aacd4d90da277a3ea1567802c254d94c052cc9';
export const forkRevision = 'a0a6890387c924be4e12cf6857c9ede87456be10';
export const forkUrl = `https://github.com/darkl/Chevie.jl/tree/${forkRevision}`;
export const fixtureManifest = {
  'classical-bc.json': { cases: 55, symbolic: 11 },
  'classical-bc-higher.json': { cases: 10, symbolic: 2, revision: forkRevision, url: forkUrl },
  'classical-d.json': { cases: 42, symbolic: 7 },
  'type-a.json': { cases: 112, symbolic: 14 },
  'type-a-higher.json': { cases: 6, symbolic: 2 },
  'g2-good.json': { cases: 32, symbolic: 8 },
  'g2-characteristic2.json': { cases: 14, symbolic: 2 },
  'g2-characteristic3.json': { cases: 8, symbolic: 1 },
};
export const fixtureFiles = Object.keys(fixtureManifest) as BaselineFile[];
export function verifyFixtureInventory(file: BaselineFile, fixture: BaselineFixture) {
  const expected = fixtureManifest[file];
  assert.equal(fixture.source.revision, expected.revision ?? revision);
  assert.equal(
    fixture.source.url,
    expected.url ?? `https://github.com/jmichel7/Chevie.jl/tree/${revision}`,
  );
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.cases.length, fixtureManifest[file].cases);
  assert.equal(
    fixture.cases.filter((e) => e.fieldSize === 'symbolic').length,
    fixtureManifest[file].symbolic,
  );
}
const name = (s) =>
  s
    .replaceAll('\\tilde ', '~')
    .replace(/([A-Za-z])_(?=[0-9{])/g, '$1')
    .replaceAll('{', '')
    .replaceAll('}', '')
    .replaceAll('\\zeta', 'zeta');
function comparePolynomial(actual: import('./canonical.ts').CanonicalPolynomialInput, expected: import('./canonical.ts').CanonicalPolynomialInput, label: string) {
  const canonical = canonicalPolynomial(expected);
  assert.deepEqual(expected, canonical, `${label}: fixture must already use canonical terms`);
  assert.deepEqual(canonicalPolynomial(actual), canonical, label);
}
export function verifyFixtureCase(api: FixtureAPI, fixture: BaselineFixture, e: BaselineCase) {
  const reference = fixture.source.revision;
  assert([revision, forkRevision].includes(reference), 'Unrecognized fixture reference revision');
  assert.equal(
    fixture.source.url,
    reference === forkRevision ? forkUrl : `https://github.com/jmichel7/Chevie.jl/tree/${revision}`,
  );
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.schema, 'chevie-exact-laurent-v1');
  const G = e.family ? api.rootdatum(e.family, e.dimension) : api.rootdatum('G2');
  const uc = api.unipotentClasses(G, e.characteristic ?? 0),
    symbolic = e.fieldSize === 'symbolic';
  const entry =
    fixture.coefficientDomain === 'Q(zeta3)'
      ? [api.cyclotomicGreenTable, api.cyclotomicUnipotentValues]
      : [api.greenTable, api.unipotentValues];
  const parameter = symbolic
    ? e.qMod3 === undefined
      ? undefined
      : { qMod3: e.qMod3 }
    : BigInt(e.fieldSize);
  const context = `${e.family ?? 'G2'}${e.dimension ?? ''} p=${e.characteristic ?? 0} q=${e.fieldSize} residue=${e.qMod3 ?? ''}`;
  let polynomials = 0,
    coefficients = 0,
    entries = 0;
  for (const [kind, make] of [
    ['green', entry[0]],
    ['unipotent', entry[1]],
  ] as const) {
    const actual = make(uc, parameter),
      expected = e[kind];
    assert.equal(actual.scalar.length, expected.length, `${context} ${kind} rows`);
    assert.equal(actual.scalar[0].length, expected[0].length, `${context} ${kind} columns`);
    for (let i = 0; i < expected.length; i++)
      for (let j = 0; j < expected[i].length; j++) {
        const label = `${context} ${kind}[${i},${j}]`;
        if (symbolic) {
          comparePolynomial(actual.scalar[i][j], expected[i][j], label);
          polynomials++;
          coefficients += expected[i][j].length;
        } else
          assert.deepEqual(
            canonicalCoefficient(actual.scalar[i][j]),
            canonicalCoefficient(expected[i][j]),
            label,
          );
        entries++;
      }
    for (let j = 0; j < e.classSizes.length; j++) {
      if (symbolic) {
        comparePolynomial(actual.cardClass[j], e.classSizes[j], `${context} class size ${j}`);
        polynomials++;
        coefficients += e.classSizes[j].length;
      } else
        assert.deepEqual(
          canonicalCoefficient(actual.cardClass[j]),
          canonicalCoefficient(e.classSizes[j]),
        );
    }
    if (kind === 'green' && e.weylClassNames)
      assert.deepEqual(actual.rowNames.slice(0, 6), e.weylClassNames.map(name));
    if (e.classes) assert.deepEqual(actual.classes, e.classes);
    if (e.rationalClasses) assert.deepEqual(actual.classes, e.rationalClasses);
    if (e.columnNames) assert.deepEqual(actual.columnNames, e.columnNames.map(name));
    if (e.classPartitions)
      assert.deepEqual(
        actual.columnPartitions,
        e.rationalClasses
          ? e.rationalClasses.map(([c]) => e.classPartitions[c])
          : e.classPartitions,
      );
    if (kind === 'green' && e.torusDegeneracies) {
      assert.deepEqual(actual.rowBipartitions, e.torusBipartitions);
      assert.deepEqual(actual.rowDegeneracies, e.torusDegeneracies);
    }
    if (kind === 'unipotent' && e.symbolDegeneracies)
      assert.deepEqual(
        actual.rowSymbols.map((s) => s.degeneracy ?? null),
        e.symbolDegeneracies,
      );
    if (e.torusPartitions)
      assert.deepEqual(
        actual.rowPartitions,
        kind === 'green' ? e.torusPartitions : e.characterPartitions,
      );
    if (!symbolic) {
      const options = e.qMod3 === undefined ? undefined : { qMod3: e.qMod3 };
      assert.deepEqual(
        make(uc, options).specialize(BigInt(e.fieldSize)).scalar,
        actual.scalar,
        `${context} specialization`,
      );
    }
  }
  if (e.dimBu)
    assert.deepEqual(
      uc.classes.map((c) => c.dimBu),
      e.dimBu,
    );
  if (e.classNames)
    assert.deepEqual(
      uc.classes.map((c) => c.name),
      e.classNames,
    );
  if (e.componentGroupOrders)
    assert.deepEqual(
      uc.classes.map((c) => c.componentGroupOrder),
      e.componentGroupOrders,
    );
  if (e.unipotentSymbols)
    assert.deepEqual(
      entry[1](uc).rowSymbols.map((s) => s.toJSON()),
      e.unipotentSymbols,
    );
  if (e.geometricClasses)
    assert.deepEqual(
      uc.classes.map(({ name, dimension, dimBu, componentGroupOrder }) => ({
        name,
        dimension,
        dimBu,
        componentGroupOrder,
      })),
      e.geometricClasses.map((c) => ({ ...c, name: name(c.name) })),
    );
  return { polynomials, coefficients, entries };
}
