import assert from 'node:assert/strict';
import type {
  HarishChandraDirection,
  HarishChandraTable,
  LusztigTable,
  RootDatum,
  RootDatumCoset,
  RootDatumProduct,
  LaurentPolynomial,
} from '../../src/index.js';
import { canonicalPolynomial, type CanonicalTerm } from './canonical.ts';
import { canonicalParameter } from './CharacterParameters.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { productTuples } from './verify-products.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type ProductLeviCase = OracleFixtureMap['product-levi.json']['cases'][number];

/** Ignore character-model torus slots when comparing the native tensor labels. */
function nativeName(name: string): string {
  const names = name
    .split('\\otimes ')
    .map((s) => s.trim())
    .filter((s) => s !== 'Id');

  if (names.length === 0) {
    return 'Id';
  }

  return names.join('\\otimes ');
}

/** Pin full native products and their independently exported factor maps. */
export function verifyProductLeviInventory(fixture: OracleFixtureMap['product-levi.json']) {
  assert.equal(fixture.schema, 'chevie-product-levi-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 39);
  assert.equal(fixture.cases.filter((c) => c.mode === 'explicit').length, 12);
  assert(fixture.cases.some((c) => c.factorData.length === 3));
  assert.equal(fixture.cases.filter((c) => c.name.startsWith('triality-')).length, 4);
  assert.equal(
    fixture.cases.filter(
      (c) => JSON.stringify(c.leviFrobenius) !== JSON.stringify(c.nativeLeviFrobenius),
    ).length,
    2,
  );

  for (const c of fixture.cases) {
    assert.equal(c.sourceTensorOrder.length, c.sourceCharacters.length);
    assert.equal(c.targetTensorOrder.length, c.targetCharacters.length);
    assert.equal(new Set(c.sourceTensorOrder).size, c.sourceTensorOrder.length);
    assert.equal(new Set(c.targetTensorOrder).size, c.targetTensorOrder.length);
    assert(c.induction.flat().every((p) => p.every(([e, , b]) => e === 0 && b === '0')));
    const verified = c.induction.map((row) => [...row]);

    if (c.principalWeylInduction !== null) {
      for (const [i, source] of c.principalSourceIndices.entries()) {
        for (const [j, target] of c.principalTargetIndices.entries()) {
          verified[source][target] = c.principalWeylInduction[i][j];
        }
      }
    }

    assert.deepEqual(c.verifiedInduction, verified);
    assert.deepEqual(
      c.restriction,
      c.targetCharacters.map((_, j) => c.induction.map((row) => row[j])),
    );
    const rows = productTuples(c.factorData.map((f) => f.sourceCharacters.length));
    const columns = productTuples(c.factorData.map((f) => f.targetCharacters.length));
    const integer = (p: readonly CanonicalTerm[]): bigint => {
      if (p.length === 0) {
        return 0n;
      }

      assert.equal(p.length, 1);
      assert.equal(p[0][0], 0);
      assert.equal(p[0][2], '0');
      return BigInt(p[0][1]);
    };

    for (const [i, a] of rows.entries()) {
      for (const [j, b] of columns.entries()) {
        const product = c.factorData.reduce(
          (v, f, k) => v * integer(f.verifiedInduction[a[k]][b[k]]),
          1n,
        );
        assert.deepEqual(
          canonicalPolynomial(product),
          c.verifiedInduction[c.sourceTensorOrder[i]][c.targetTensorOrder[j]],
        );
      }
    }
  }
}

/** Compare one public adjoint direction with every exact native coefficient and degree. */
export function verifyProductLeviCase(
  api: FixtureAPI,
  c: ProductLeviCase,
  direction: HarishChandraDirection = 'induction',
  mode: 'ordinary' | 'explicit' = c.mode ?? 'ordinary',
) {
  let group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  let input: RootDatum | RootDatumCoset | RootDatumProduct = group;

  if (mode === 'explicit') {
    const factors = c.factorData.map((f) => {
      const g = new api.RootDatum(f.simpleRoots, f.simpleCoroots, { rank: f.rank });
      if (f.coset) {
        return new api.RootDatumCoset(g, f.F);
      }
      return g;
    });
    const product = api.directProduct(...factors);
    group = product.W;
    input = product;
    assert.deepEqual(group.simpleroots, c.simpleRoots);
    assert.deepEqual(group.simplecoroots, c.simpleCoroots);
  } else if (c.coset) {
    input = new api.RootDatumCoset(group, c.F);
  }

  let table: HarishChandraTable | LusztigTable;

  if (c.kind === 'harishChandra') {
    table = new api.HarishChandraTable(input, c.leviSimpleRoots, direction);
  } else {
    table = new api.LusztigTable(input, c.leviSimpleRoots, c.twistWord, direction);
  }

  let leviCharacters = table.sourceCharacters;
  let groupCharacters = table.targetCharacters;

  if (direction === 'restriction') {
    leviCharacters = table.targetCharacters;
    groupCharacters = table.sourceCharacters;
  }

  const sourceTuples = productTuples(c.factorData.map((f) => f.sourceCharacters.length));
  const targetTuples = productTuples(c.factorData.map((f) => f.targetCharacters.length));
  const sourceNames = sourceTuples.map((a) =>
    nativeName(a.map((v, i) => c.factorData[i].sourceCharacters[v].name).join('\\otimes ')),
  );
  const targetNames = targetTuples.map((a) =>
    nativeName(a.map((v, i) => c.factorData[i].targetCharacters[v].name).join('\\otimes ')),
  );
  const sourceOrder = leviCharacters.map((r) => sourceNames.indexOf(nativeName(r.name)));
  const targetOrder = groupCharacters.map((r) => targetNames.indexOf(nativeName(r.name)));
  assert(
    sourceOrder.every((i) => i >= 0),
    'Native source tensor labels',
  );
  assert(
    targetOrder.every((i) => i >= 0),
    'Native target tensor labels',
  );
  assert.equal(new Set(sourceOrder).size, c.sourceCharacters.length);
  assert.equal(new Set(targetOrder).size, c.targetCharacters.length);
  const rows = sourceOrder.map((i) => c.sourceTensorOrder[i]);
  const columns = targetOrder.map((i) => c.targetTensorOrder[i]);

  assert.equal(table.scalar.length, table.sourceCharacters.length);

  for (const [i, row] of table.scalar.entries()) {
    assert.equal(row.length, table.targetCharacters.length);
    for (const [j, value] of row.entries()) {
      let expected: readonly CanonicalTerm[];

      if (direction === 'restriction') {
        expected = c.verifiedInduction[rows[j]][columns[i]];
      } else {
        expected = c.verifiedInduction[rows[i]][columns[j]];
      }

      assert.deepEqual(canonicalPolynomial(value), expected, `${c.name}:${direction}[${i},${j}]`);
    }
  }

  assert.equal(table.group, group);
  assert.equal(table.levi.rank, c.rank);
  assert.deepEqual(table.levi.simpleroots, c.leviRoots);
  assert.deepEqual(table.levi.simplecoroots, c.leviCoroots);
  assert.deepEqual(table.leviSimpleRoots, c.leviSimpleRoots);

  if (c.coset) {
    assert.deepEqual(table.coset?.F, c.F);
    if (mode === 'ordinary') {
      assert.equal(table.coset, input);
    }
  }

  if (c.coset || c.kind === 'lusztig') {
    assert.deepEqual(table.leviCoset?.F, c.leviFrobenius);
    assert.equal(table.leviCoset?.W, table.levi);
  }

  if (direction === 'induction') {
    assert.equal(table.sourceGroup, table.levi);
    assert.equal(table.targetGroup, group);
  } else {
    assert.equal(table.sourceGroup, group);
    assert.equal(table.targetGroup, table.levi);
  }

  assert.deepEqual(
    table.rowNames,
    table.sourceCharacters.map((r) => r.name),
  );
  assert.deepEqual(
    table.columnNames,
    table.targetCharacters.map((r) => r.name),
  );
  assert.deepEqual(
    groupCharacters.map((r) => r.name),
    api.unipotentCharacters(input).characters.map((r) => r.name),
  );
  assert.deepEqual(
    groupCharacters.map((r) => canonicalParameter(r.parameter)),
    api.unipotentCharacters(input).characters.map((r) => canonicalParameter(r.parameter)),
  );

  for (const [characters, expected, order] of [
    [leviCharacters, c.sourceCharacters, rows],
    [groupCharacters, c.targetCharacters, columns],
  ] as const) {
    for (const [i, r] of characters.entries()) {
      const e = expected[order[i]];
      assert.deepEqual(canonicalPolynomial(r.degree), e.degree);
      assert.deepEqual(canonicalPolynomial(r.fakeDegree), e.fakeDegree);
      assert.equal(r.a, e.a);
      assert.equal(r.A, e.A);
      assert.deepEqual(r.frobeniusEigenvalue, e.frobeniusEigenvalue);
      assert.equal(r.parameter.kind, 'product');
    }
  }

  let index: LaurentPolynomial;

  if ('parabolicIndex' in table) {
    index = table.parabolicIndex;
  } else {
    index = table.degreeIndex;
    assert.deepEqual(table.twistWord, c.twistWord);
  }

  assert.deepEqual(canonicalPolynomial(index), c.degreeIndex);
  assert.deepEqual(
    table.inducedDegrees.map(canonicalPolynomial),
    rows.map((i) => c.inducedDegrees[i]),
  );
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  return {
    coefficients: table.scalar.length * table.targetCharacters.length,
    polynomials: 3 * rows.length + 2 * columns.length + 1,
  };
}

/** Traverse the committed product-map cases through the installed or source public exports. */
export function verifyProductLeviFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'product-levi.json',
    new URL('./oracles/product-levi.json', import.meta.url),
  );
  verifyProductLeviInventory(fixture);
  const totals = { cases: fixture.cases.length, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    for (const direction of ['induction', 'restriction'] as const) {
      const result = verifyProductLeviCase(api, c, direction);
      totals.coefficients += result.coefficients;
      totals.polynomials += result.polynomials;
      if (c.name.startsWith('so4-sl2-') || c.name === 'u3-gl2-standard') {
        const explicit = verifyProductLeviCase(api, c, direction, 'explicit');
        totals.coefficients += explicit.coefficients;
        totals.polynomials += explicit.polynomials;
      }
    }
  }

  return totals;
}
