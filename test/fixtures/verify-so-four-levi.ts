import assert from 'node:assert/strict';
import type {
  HarishChandraCharacter,
  HarishChandraTable,
  LusztigTable,
  RootDatum,
  RootDatumCoset,
  LaurentPolynomial,
  UnipotentCharacterParameter,
} from '../../src/index.js';
import { canonicalPolynomial } from './canonical.ts';
import type { ComparisonCounts } from './FixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import { recomposedLeviDegrees } from './LeviDegrees.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';

type SO4LeviFixture = OracleFixtureMap['so-four-levi.json'];
export type SO4LeviCase = SO4LeviFixture['cases'][number] | SO4LeviFixture['controls'][number];

/** Omit character-model torus slots when aligning native rational Levi names. */
function nativeName(name: string): string {
  const factors = name
    .split('\\otimes ')
    .map((s) => s.trim())
    .filter((s) => s !== 'Id');

  if (factors.length === 0) {
    return 'Id';
  }

  return factors.join('\\otimes ');
}

/** Read ordered root-component partitions through any nested character-model tensor. */
function partitions(parameter: UnipotentCharacterParameter): readonly (readonly number[])[] {
  if (parameter.kind === 'product') {
    return parameter.factors.flatMap(partitions);
  }

  assert(parameter.kind === 'partition');

  if (parameter.parts.length === 1 && parameter.parts[0] === 1) {
    return [];
  }

  return [parameter.parts];
}

/** Pin full native maps, adjoint orientations and their actual coupled root data. */
export function verifySO4LeviInventory(fixture: SO4LeviFixture): void {
  assert.equal(fixture.schema, 'chevie-so-four-levi-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.cases.length, 140);
  assert.equal(fixture.controls.length, 24);
  assert.equal(new Set(fixture.cases.map((c) => c.variant)).size, 7);

  for (const c of [...fixture.cases, ...fixture.controls]) {
    assert.deepEqual(c.verifiedInduction, c.induction);
    assert.deepEqual(
      c.restriction,
      c.targetCharacters.map((_, j) => c.induction.map((r) => r[j])),
    );
    assert(c.induction.flat().every((p) => p.every(([e, , b]) => e === 0 && b === '0')));
    assert.deepEqual(
      c.leviRoots,
      c.leviSimpleRoots.map((i) => c.simpleRoots[i]),
    );
    assert.deepEqual(
      c.leviCoroots,
      c.leviSimpleRoots.map((i) => c.simpleCoroots[i]),
    );

    if (c.kind === 'harishChandra') {
      assert.deepEqual(
        c.principalSourceIndices,
        c.sourceCharacters.map((_, i) => i),
      );
      assert.deepEqual(
        c.principalTargetIndices,
        c.targetCharacters.map((_, i) => i),
      );
      assert.deepEqual(c.principalWeylInduction, c.induction);
    }
  }
}

/** Compare every map coefficient, character degree and actual-lattice Frobenius through the public API. */
export function verifySO4LeviCase(api: FixtureAPI, c: SO4LeviCase): ComparisonCounts {
  const group = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
  let input: RootDatum | RootDatumCoset = group;

  if (c.coset) {
    input = new api.RootDatumCoset(group, c.F);
  }

  let induction: HarishChandraTable | LusztigTable;
  let restriction: HarishChandraTable | LusztigTable;

  if (c.kind === 'harishChandra') {
    induction = api.harishChandraInduction(input, c.leviSimpleRoots);
    restriction = api.harishChandraRestriction(input, c.leviSimpleRoots);
  } else {
    induction = api.lusztigInduction(input, c.leviSimpleRoots, c.twistWord);
    restriction = api.lusztigRestriction(input, c.leviSimpleRoots, c.twistWord);
  }

  const rows = induction.sourceCharacters.map((r) =>
    c.sourceCharacters.findIndex((e) => e.name === nativeName(r.name)),
  );
  const columns = induction.targetCharacters.map((r) =>
    c.targetCharacters.findIndex((e) => e.name === r.name),
  );
  assert(rows.every((i) => i >= 0) && new Set(rows).size === c.sourceCharacters.length);
  assert(columns.every((i) => i >= 0) && new Set(columns).size === c.targetCharacters.length);
  assert.deepEqual(
    induction.scalar.map((r) => r.map(canonicalPolynomial)),
    rows.map((i) => columns.map((j) => c.induction[i][j])),
  );
  assert.deepEqual(
    restriction.scalar.map((r) => r.map(canonicalPolynomial)),
    columns.map((j) => rows.map((i) => c.restriction[j][i])),
  );
  assert.equal(induction.group, group);
  assert.equal(restriction.group, group);
  assert.equal(induction.levi, restriction.levi);
  assert.equal(induction.leviCoset, restriction.leviCoset);
  assert.equal(induction.leviCoset?.W, induction.levi);
  assert.deepEqual(induction.leviCoset?.F, c.leviFrobenius);
  assert.equal(induction.levi.rank, c.rank);
  assert.deepEqual(induction.levi.simpleroots, c.leviRoots);
  assert.deepEqual(induction.levi.simplecoroots, c.leviCoroots);
  assert.deepEqual(induction.leviSimpleRoots, c.leviSimpleRoots);
  assert.equal(induction.sourceGroup, induction.levi);
  assert.equal(induction.targetGroup, group);
  assert.equal(restriction.sourceGroup, group);
  assert.equal(restriction.targetGroup, induction.levi);

  if (c.coset) {
    assert.equal(induction.coset, input);
    assert.equal(restriction.coset, input);
  }

  const metadata = (character: HarishChandraCharacter) => [
    canonicalPolynomial(character.degree),
    canonicalPolynomial(character.fakeDegree),
    character.a,
    character.A,
    character.frobeniusEigenvalue,
  ];

  for (const [characters, expected, order] of [
    [induction.sourceCharacters, c.sourceCharacters, rows],
    [induction.targetCharacters, c.targetCharacters, columns],
  ] as const) {
    for (const [i, character] of characters.entries()) {
      const e = expected[order[i]];
      assert.deepEqual(metadata(character), [
        e.degree,
        e.fakeDegree,
        e.a,
        e.A,
        e.frobeniusEigenvalue,
      ]);
      assert.deepEqual(
        partitions(character.parameter),
        e.parameterTuple.map(([name, parts]) => {
          assert.equal(name, '');
          return parts;
        }),
      );
    }
  }

  assert.deepEqual(induction.targetCharacters, api.unipotentCharacters(input).characters);
  assert.deepEqual(
    induction.columnNames,
    induction.targetCharacters.map((r) => r.name),
  );
  assert.deepEqual(
    induction.rowNames,
    induction.sourceCharacters.map((r) => r.name),
  );
  assert.deepEqual(restriction.rowNames, induction.columnNames);
  assert.deepEqual(restriction.columnNames, induction.rowNames);
  let index: LaurentPolynomial;

  if ('parabolicIndex' in induction) {
    index = induction.parabolicIndex;
    assert.deepEqual(api.lusztigInduction(input, c.leviSimpleRoots).scalar, induction.scalar);
  } else {
    index = induction.degreeIndex;
    assert.deepEqual(induction.twistWord, c.twistWord);
  }

  assert.deepEqual(canonicalPolynomial(index), c.degreeIndex);
  assert.deepEqual(
    induction.inducedDegrees.map(canonicalPolynomial),
    rows.map((i) => c.inducedDegrees[i]),
  );
  assert.deepEqual(restriction.inducedDegrees, induction.inducedDegrees);
  const recomposed = recomposedLeviDegrees(api, induction.scalar, induction.targetCharacters);
  assert.deepEqual(
    recomposed.map(canonicalPolynomial),
    rows.map((i) => c.inducedDegrees[i]),
  );

  for (const [i, row] of induction.scalar.entries()) {
    assert.deepEqual(
      induction.apply(induction.sourceCharacters.map((_, j) => Number(i === j))),
      row,
    );
  }

  const a = induction.sourceCharacters.map((_, i) => BigInt((i % 3) - 1));
  const b = induction.targetCharacters.map((_, i) => BigInt((i % 5) - 2));
  const dot = (x: readonly bigint[], y: readonly bigint[]): bigint =>
    x.reduce((s, v, i) => s + v * y[i], 0n);
  assert.equal(dot(induction.apply(a), b), dot(a, restriction.apply(b)));
  assert(Object.isFrozen(induction) && Object.isFrozen(induction.scalar));
  assert(induction.scalar.every(Object.isFrozen));
  return {
    coefficients: 2 * induction.scalar.length * induction.targetCharacters.length,
    polynomials: 4 * rows.length + 2 * columns.length + 1,
  };
}

/** Replay the complete oracle inventory through a source or freshly installed public package. */
export function verifySO4LeviFixtures(
  api: FixtureAPI,
): ComparisonCounts & { readonly cases: number } {
  const fixture = readFixture(
    'so-four-levi.json',
    new URL('./oracles/so-four-levi.json', import.meta.url),
  );
  verifySO4LeviInventory(fixture);
  const cases = [...fixture.cases, ...fixture.controls];
  const counts = { cases: cases.length, coefficients: 0, polynomials: 0 };

  for (const c of cases) {
    const result = verifySO4LeviCase(api, c);
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
