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
import { canonicalPolynomial, type CanonicalTerm } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { CanonicalCharacterParameter, ComparisonCounts } from './FixtureTypes.ts';
import { canonicalParameter } from './CharacterParameters.ts';
import { recomposedLeviDegrees } from './LeviDegrees.ts';

/** Exact native character metadata shared by split and Frobenius-permuted Levi fixtures. */
interface NativeLeviCharacterMetadata {
  readonly name: string;
  readonly degree: readonly CanonicalTerm[];
  readonly fakeDegree: readonly CanonicalTerm[];
  readonly a: number;
  readonly A: number;
  readonly frobeniusEigenvalue: { readonly order: number; readonly exponent: number };
}

/** Native partition tuples and canonical symbol/product parameters retain distinct contracts. */
type NativeLeviCharacter = NativeLeviCharacterMetadata &
  (
    | { readonly parameterTuple: readonly (readonly [string, readonly number[]])[] }
    | { readonly parameter: CanonicalCharacterParameter }
  );

/** Complete paired-lattice map contract, independent of a fixture's family/variant tags. */
export interface NativeLeviCase {
  readonly rank: number;
  readonly simpleRoots: readonly (readonly number[])[];
  readonly simpleCoroots: readonly (readonly number[])[];
  readonly F: readonly (readonly number[])[];
  readonly coset: boolean;
  readonly kind: 'harishChandra' | 'lusztig';
  readonly leviSimpleRoots: readonly number[];
  readonly twistWord: readonly number[];
  readonly leviRoots: readonly (readonly number[])[];
  readonly leviCoroots: readonly (readonly number[])[];
  readonly leviFrobenius: readonly (readonly number[])[];
  readonly sourceCharacters: readonly NativeLeviCharacter[];
  readonly targetCharacters: readonly NativeLeviCharacter[];
  readonly degreeIndex: readonly CanonicalTerm[];
  readonly inducedDegrees: readonly (readonly CanonicalTerm[])[];
  readonly induction: readonly (readonly (readonly CanonicalTerm[])[])[];
  readonly restriction: readonly (readonly (readonly CanonicalTerm[])[])[];
}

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

/** Flatten component parameters, omitting the trivial model of a central torus. */
function componentParameters(
  parameter: CanonicalCharacterParameter,
): readonly CanonicalCharacterParameter[] {
  if (parameter.kind === 'product') {
    return parameter.factors.flatMap(componentParameters);
  }

  if (parameter.kind === 'partition' && parameter.parts.length === 1 && parameter.parts[0] === 1) {
    return [];
  }

  return [parameter];
}

/** Compare every map coefficient, character degree and actual-lattice Frobenius through the public API. */
export function verifyNativeLeviCase(
  api: FixtureAPI,
  c: NativeLeviCase,
  nativeInput?: RootDatum | RootDatumCoset,
): ComparisonCounts {
  let input: RootDatum | RootDatumCoset;

  if (nativeInput !== undefined) {
    input = nativeInput;
  } else {
    const datum = new api.RootDatum(c.simpleRoots, c.simpleCoroots, { rank: c.rank });
    input = datum;

    if (c.coset) {
      input = new api.RootDatumCoset(datum, c.F);
    }
  }

  let group: RootDatum;

  if ('W' in input) {
    group = input.W;
    assert.deepEqual(input.F, c.F);
  } else {
    group = input;
    assert.equal(c.coset, false);
  }

  assert.equal(group.rank, c.rank);
  assert.deepEqual(group.simpleroots, c.simpleRoots);
  assert.deepEqual(group.simplecoroots, c.simpleCoroots);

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
    c.sourceCharacters.findIndex((e) => {
      let name = e.name;

      if ('parameter' in e) {
        name = name
          .split('\\otimes ')
          .map((factor) => factor.replace(/^Id:/, ''))
          .join('\\otimes ');
      }

      return name === nativeName(r.name);
    }),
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
  if (induction.leviCoset !== undefined) {
    assert.equal(induction.leviCoset.W, induction.levi);
    assert.deepEqual(induction.leviCoset.F, c.leviFrobenius);
  } else {
    // Split HC tables expose their actual datum without an optional coset.
    assert.equal(c.kind, 'harishChandra');
    assert.equal(c.coset, false);
    assert.deepEqual(
      c.leviFrobenius,
      Array.from({ length: c.rank }, (_, i) =>
        Array.from({ length: c.rank }, (_, j) => Number(i === j)),
      ),
    );
  }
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
      if ('parameter' in e) {
        assert.deepEqual(
          componentParameters(canonicalParameter(character.parameter)),
          componentParameters(e.parameter),
        );
      } else {
        assert.deepEqual(
          partitions(character.parameter),
          e.parameterTuple.map(([name, parts]) => {
            assert.equal(name, '');
            return parts;
          }),
        );
      }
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
