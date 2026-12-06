import assert from 'node:assert/strict';
import type { UnipotentClasses } from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { CanonicalTerm } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { HalfPolynomial, RootFrame, ValueKind } from './FixtureTypes.ts';
import { localValueKey } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyICCACase } from './verify-icc-a.ts';
import { canonicalUnitaryPolynomial } from './verify-unitary-values.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type BCExtensionCase = OracleFixtureMap['classical-bc-extensions.json']['cases'][number];

/** Recover the actual paired lattice and ambient Frobenius recorded by Julia. */
export function bcExtensionInput(api: FixtureAPI, entry: BCExtensionCase): RootFrame {
  let group = api.rootdatum(entry.family, entry.dimension);

  if (entry.variant.startsWith('spin-torus')) {
    group = group.product(api.torus(1));
  }

  if (entry.variant === 'spin-torus-shear') {
    group = new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
  }

  assert.deepEqual(group.simpleroots, entry.simpleRoots);
  assert.deepEqual(group.simplecoroots, entry.simpleCoroots);
  let input: RootFrame['input'] = group;
  let coset: RootFrame['coset'];

  if (entry.coset) {
    coset = api.spets(group, entry.F);
    input = coset;
    assert.deepEqual(coset.F, entry.F);
  }

  return { group, input, coset };
}

/** Pin the complete inputs and coefficient domains, including genuine half-powers. */
export function verifyBCExtensionInventory(
  fixture: OracleFixtureMap['classical-bc-extensions.json'],
) {
  assert.equal(fixture.schema, 'chevie-bc-extensions-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(
    fixture.cases.map((c) => [c.variant, c.dimension, c.characteristic]),
    [
      ['spin-torus', 7, 0],
      ['spin-torus-identity', 7, 0],
      ['spin-torus-inverse', 7, 3],
      ['spin-torus-shear', 9, 0],
      ['spin-torus', 11, 0],
      ['sp-identity', 6, 0],
      ['sp-identity', 6, 2],
      ['sp-identity', 8, 3],
      ['psp-identity', 6, 0],
      ['csp-identity', 6, 0],
      ['csp-inverse', 6, 0],
      ['csp-inverse', 6, 2],
    ],
  );

  for (const entry of fixture.cases) {
    for (const series of entry.series) {
      assert.deepEqual(
        [...series.sourceRelativeFrame].sort((a, b) => a - b),
        Array.from({ length: series.relativeRank }, (_, i) => i),
      );
      const reordered = series.sourceRelativeFrame.map((i) =>
        series.sourceRelativeFrame.map((j) => series.sourceRelativeCartan[i][j]),
      );
      const dual = series.relativeCartan.map((_, i) => series.relativeCartan.map((row) => row[i]));
      assert(
        JSON.stringify(reordered) === JSON.stringify(series.relativeCartan) ||
          JSON.stringify(reordered) === JSON.stringify(dual),
        'Invalid source relative-frame certificate',
      );
    }

    for (const key of ['green', 'unipotent', 'localGreen', 'localUnipotent'] as const) {
      let rows = entry.greenRowNames;
      let columns = entry.columnNames;

      if (key.toLowerCase().includes('unipotent')) {
        rows = entry.unipotentRowNames;
      }

      if (key.startsWith('local')) {
        columns = entry.localSystemNames;
      }

      assert.equal(entry[key].length, rows.length);

      for (const row of entry[key]) {
        assert.equal(row.length, columns.length);

        for (const polynomial of row) {
          assert.deepEqual(polynomial, canonicalPolynomial(polynomial));
          assert(polynomial.every(([, , b]) => b === '0'));
        }
      }
    }
  }

  const higherSpin = fixture.cases.find((c) => c.dimension === 11);
  assert(higherSpin !== undefined);
  assert(higherSpin.green.flat().some((p) => p.some(([e]) => e % 2 !== 0)));
}

function classRecord(api: FixtureAPI, entry: BCExtensionCase): UnipotentClasses {
  const { group, input, coset } = bcExtensionInput(api, entry);
  const uc = api.unipotentClasses(input, entry.characteristic);
  assert.equal(uc.group, group);
  assert.equal(uc.coset, coset);
  assert(Object.isFrozen(uc));
  return uc;
}

/** Full geometric/Springer metadata in the caller's root frame, independently of values. */
export function verifyBCExtensionClasses(api: FixtureAPI, entry: BCExtensionCase) {
  const uc = classRecord(api, entry);
  assert.deepEqual(
    uc.classes.map((c) => ({
      partition: c.partition,
      name: c.name,
      dimension: c.dimension,
      dimBu: c.dimBu,
      componentGroupOrder: c.componentGroupOrder,
      componentClassNames: c.componentClassNames,
      componentCharacterNames: c.componentCharacterNames,
      epsilonZeroParts: c.epsilonZeroParts ?? [],
    })),
    entry.geometricClasses.map(
      ({ componentCharacters: _characters, weights: _weights, ...c }) => c,
    ),
  );
  assert.deepEqual(uc.closureCovers, entry.closureCovers);
  assert.deepEqual(
    uc.springerSeries.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      harishChandraSeries: s.harishChandraSeries ?? null,
      localSystems: s.localSystems,
    })),
    entry.series.map((s) => ({
      relativeRank: s.relativeRank,
      relativeCartan: s.relativeCartan,
      levi: s.levi,
      centralCharacter: s.centralCharacter,
      harishChandraSeries: s.harishChandraSeries,
      localSystems: s.localSystems,
    })),
  );

  if (entry.family === 'spin') {
    assert.deepEqual(uc.rationalClassesAt(entry.fieldBranch), entry.rationalClasses);
    assert.deepEqual(uc.rationalClassNamesAt(entry.fieldBranch), entry.columnNames);
    assert.deepEqual(
      uc.rationalClassCounts(entry.fieldBranch),
      entry.geometricClasses.map((c) => c.componentClassNames.length),
    );
  }

  return uc;
}

function fraction(api: FixtureAPI, value: string) {
  const [n, d = '1'] = value.split('/');
  return new api.Rational(BigInt(n), BigInt(d));
}

// These B/C inputs have rational coefficients, although their v exponents can
// be odd. Embed actual scalars in Phi4 first, then compare the same canonical
// rational triples used by the Julia exporter, with no numerical substitution.
function polynomial(api: FixtureAPI, value: HalfPolynomial): CanonicalTerm[] {
  const terms = canonicalUnitaryPolynomial(api, value, {
    cyclotomicOrder: 4,
    cyclotomicModulus: ['1', '0', '1'],
  });
  return canonicalPolynomial(
    terms.map(([e, [a, b]]): CanonicalTerm => {
      assert.equal(b, '0');
      return [e, a, '0'];
    }),
  );
}

/** Every coefficient and label in both component-column conventions, plus exact class sizes. */
export function verifyBCExtensionValues(api: FixtureAPI, entry: BCExtensionCase, kind: ValueKind) {
  const uc = classRecord(api, entry);
  let table;

  if (kind === 'green') {
    table = api.greenTable(uc, { exact: true, fieldSize: entry.fieldBranch });
  } else {
    table = api.unipotentValues(uc, { exact: true, fieldSize: entry.fieldBranch });
  }

  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry[`${kind}RowNames`]);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(
    table.scalar.map((row) => row.map((p) => polynomial(api, p))),
    entry[kind],
  );
  assert.deepEqual(
    table.cardClass.map((p) => polynomial(api, p)),
    entry.classSizes,
  );
  const local = table.scalar.map((row) =>
    entry.localSystems.map(([c, chi]) => {
      const component = entry.geometricClasses[c];
      let value = new api.CyclotomicHalfPolynomial([]);

      for (const [j, [support, a]] of entry.rationalClasses.entries()) {
        if (support === c) {
          const weight = fraction(api, component.componentCharacters[chi][a]).mul(
            fraction(api, component.weights[a]),
          );
          value = value.add(row[j].scale(weight));
        }
      }

      return polynomial(api, value);
    }),
  );
  assert.deepEqual(local, entry[localValueKey(kind)]);

  for (const sample of entry.specializations) {
    const specialized = table.specialize(sample.fieldSize);
    assert.deepEqual(specialized.cardClass.map(String), sample.classSizes);
    assert.deepEqual(
      specialized.cardClass.map((size) => String(BigInt(sample.groupOrder) / size)),
      sample.centralizerOrders,
    );
  }

  return {
    polynomials: 2 * table.scalar.length * table.columnNames.length + table.cardClass.length,
  };
}

/** Complete cached ICC blocks, retaining geometric indices and original ambient inputs. */
export function verifyBCExtensionICC(api: FixtureAPI, entry: BCExtensionCase) {
  const { input } = bcExtensionInput(api, entry);

  for (const series of entry.series) {
    verifyICCACase(
      api,
      {
        ...entry,
        ...series,
        classPartitions: entry.geometricClasses.map((c) => c.partition),
        specializations: [],
      },
      input,
      { fieldSize: entry.fieldBranch },
      [
        'partition',
        'name',
        'dimension',
        'dimBu',
        'componentGroupOrder',
        'componentClassNames',
        'componentCharacterNames',
      ],
    );
  }

  return entry.series.length;
}

/** Julia-free installed-package regression using the same exact assertions as Vitest. */
export function verifyBCExtensionFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'classical-bc-extensions.json',
    new URL('./oracles/classical-bc-extensions.json', import.meta.url),
  );
  verifyBCExtensionInventory(fixture);
  let series = 0;

  for (const entry of fixture.cases) {
    verifyBCExtensionClasses(api, entry);
    verifyBCExtensionValues(api, entry, 'green');
    verifyBCExtensionValues(api, entry, 'unipotent');
    series += verifyBCExtensionICC(api, entry);
  }

  return { cases: fixture.cases.length, series };
}
