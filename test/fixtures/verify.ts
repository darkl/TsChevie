import assert from 'node:assert/strict';
import type {
  CyclotomicNumericValueTable,
  CyclotomicSymbolicValueTable,
  NumericValueTable,
  SymbolicValueTable,
  ValueInput,
  ValueTableOptions,
} from '../../src/index.js';
import type { CanonicalPolynomialInput } from './canonical.ts';
import { canonicalCoefficient, canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { MergedOracleRecord } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
interface FixtureInventory {
  readonly cases: number;
  readonly symbolic: number;
  readonly revision?: string;
  readonly url?: string;
}
interface BaselineFactory {
  (
    input: ValueInput,
    options?: ValueTableOptions,
  ): SymbolicValueTable | CyclotomicSymbolicValueTable;
  (input: ValueInput, field: number | bigint): NumericValueTable | CyclotomicNumericValueTable;
}
export type BaselineFile = keyof typeof fixtureManifest;
export type BaselineFixture = MergedOracleRecord<OracleFixtureMap[BaselineFile]>;
export type BaselineCase = MergedOracleRecord<OracleFixtureMap[BaselineFile]['cases'][number]>;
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
  const expected: FixtureInventory = fixtureManifest[file];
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
const name = (s: string) =>
  s
    .replaceAll('\\tilde ', '~')
    .replace(/([A-Za-z])_(?=[0-9{])/g, '$1')
    .replaceAll('{', '')
    .replaceAll('}', '')
    .replaceAll('\\zeta', 'zeta');
function comparePolynomial(
  actual: import('./canonical.ts').CanonicalPolynomialInput,
  expected: import('./canonical.ts').CanonicalPolynomialInput,
  label: string,
) {
  const canonical = canonicalPolynomial(expected);
  assert.deepEqual(expected, canonical, `${label}: fixture must already use canonical terms`);
  assert.deepEqual(canonicalPolynomial(actual), canonical, label);
}
export function verifyFixtureCase(api: FixtureAPI, fixture: BaselineFixture, e: BaselineCase) {
  const reference = fixture.source.revision;
  assert([revision, forkRevision].includes(reference), 'Unrecognized fixture reference revision');
  let expectedUrl = `https://github.com/jmichel7/Chevie.jl/tree/${revision}`;
  if (reference === forkRevision) {
    expectedUrl = forkUrl;
  }
  assert.equal(fixture.source.url, expectedUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.schema, 'chevie-exact-laurent-v1');
  let G = api.rootdatum('G2');
  if (e.family !== undefined) {
    G = api.rootdatum(e.family, requiredFixture(e.dimension));
  }
  const uc = api.unipotentClasses(G, e.characteristic ?? 0),
    symbolic = e.fieldSize === 'symbolic';
  let entry: readonly BaselineFactory[] = [api.greenTable, api.unipotentValues];
  if (fixture.coefficientDomain === 'Q(zeta3)') {
    entry = [api.cyclotomicGreenTable, api.cyclotomicUnipotentValues];
  }
  let options: ValueTableOptions | undefined;
  if (e.qMod3 !== undefined) {
    options = { qMod3: e.qMod3 };
  }
  const context = `${e.family ?? 'G2'}${e.dimension ?? ''} p=${e.characteristic ?? 0} q=${e.fieldSize} residue=${e.qMod3 ?? ''}`;
  let polynomials = 0,
    coefficients = 0,
    entries = 0;
  for (const [kind, make] of [
    ['green', entry[0]],
    ['unipotent', entry[1]],
  ] as const) {
    let actual;
    if (symbolic) {
      actual = make(uc, options);
    } else {
      actual = make(uc, BigInt(e.fieldSize));
    }
    const expected = e[kind];
    assert.equal(actual.scalar.length, expected.length, `${context} ${kind} rows`);
    assert.equal(actual.scalar[0].length, expected[0].length, `${context} ${kind} columns`);
    for (let i = 0; i < expected.length; i++) {
      for (let j = 0; j < expected[i].length; j++) {
        const label = `${context} ${kind}[${i},${j}]`;
        if (symbolic) {
          comparePolynomial(actual.scalar[i][j], expected[i][j], label);
          polynomials++;
          coefficients += canonicalPolynomial(expected[i][j]).length;
        } else {
          assert.deepEqual(
            scalarCoefficient(actual.scalar[i][j]),
            scalarCoefficient(expected[i][j]),
            label,
          );
        }
        entries++;
      }
    }
    for (let j = 0; j < e.classSizes.length; j++) {
      if (symbolic) {
        comparePolynomial(actual.cardClass[j], e.classSizes[j], `${context} class size ${j}`);
        polynomials++;
        coefficients += canonicalPolynomial(e.classSizes[j]).length;
      } else {
        assert.deepEqual(
          scalarCoefficient(actual.cardClass[j]),
          scalarCoefficient(e.classSizes[j]),
        );
      }
    }
    if (kind === 'green' && e.weylClassNames) {
      assert.deepEqual(actual.rowNames.slice(0, 6), e.weylClassNames.map(name));
    }
    if (e.classes) {
      assert.deepEqual(actual.classes, e.classes);
    }
    if (e.rationalClasses) {
      assert.deepEqual(actual.classes, e.rationalClasses);
    }
    if (e.columnNames) {
      assert.deepEqual(actual.columnNames, e.columnNames.map(name));
    }
    if (e.classPartitions) {
      let partitions = e.classPartitions;
      if (e.rationalClasses !== undefined) {
        partitions = e.rationalClasses.map(([c]) => requiredFixture(e.classPartitions)[c]);
      }
      assert.deepEqual(actual.columnPartitions, partitions);
    }
    if (kind === 'green' && e.torusDegeneracies) {
      assert.deepEqual(actual.rowBipartitions, e.torusBipartitions);
      assert.deepEqual(actual.rowDegeneracies, e.torusDegeneracies);
    }
    if (kind === 'unipotent' && e.symbolDegeneracies) {
      assert.deepEqual(
        requiredFixture(actual.rowSymbols).map((s) => s.degeneracy ?? null),
        e.symbolDegeneracies,
      );
    }
    if (e.torusPartitions) {
      let rowPartitions = e.characterPartitions;
      if (kind === 'green') {
        rowPartitions = e.torusPartitions;
      }
      assert.deepEqual(actual.rowPartitions, rowPartitions);
    }
    if (!symbolic) {
      let options;
      if (e.qMod3 === undefined) {
        options = undefined;
      } else {
        options = { qMod3: e.qMod3 };
      }
      assert.deepEqual(
        make(uc, options).specialize(BigInt(e.fieldSize)).scalar,
        actual.scalar,
        `${context} specialization`,
      );
    }
  }
  if (e.dimBu) {
    assert.deepEqual(
      uc.classes.map((c) => c.dimBu),
      e.dimBu,
    );
  }
  if (e.classNames) {
    assert.deepEqual(
      uc.classes.map((c) => c.name),
      e.classNames,
    );
  }
  if (e.componentGroupOrders) {
    assert.deepEqual(
      uc.classes.map((c) => c.componentGroupOrder),
      e.componentGroupOrders,
    );
  }
  if (e.unipotentSymbols) {
    assert.deepEqual(
      requiredFixture(entry[1](uc).rowSymbols).map((s) => s.toJSON()),
      e.unipotentSymbols,
    );
  }
  if (e.geometricClasses) {
    assert.deepEqual(
      uc.classes.map(({ name, dimension, dimBu, componentGroupOrder }) => ({
        name,
        dimension,
        dimBu,
        componentGroupOrder,
      })),
      e.geometricClasses.map((c) => ({ ...c, name: name(c.name) })),
    );
  }
  return { polynomials, coefficients, entries };
}

function scalarCoefficient(value: CanonicalPolynomialInput): { a: string; b: string } {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return canonicalCoefficient(value);
  }
  if ('a' in value && 'b' in value) {
    return canonicalCoefficient(value);
  }
  if ('toJSON' in value) {
    const serialized = value.toJSON();
    if (typeof serialized === 'string') {
      return canonicalCoefficient(serialized);
    }
    if ('a' in serialized && 'b' in serialized) {
      return canonicalCoefficient(serialized);
    }
  }
  throw new TypeError('Expected an exact numeric fixture coefficient');
}
