import assert from 'node:assert/strict';
import type { RootDatum, RootDatumCoset } from '../../src/index.js';
import { canonicalCoefficient, canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { requiredFixture } from './FixtureIO.ts';
import type { MergedOracleRecord } from './FixtureTypes.ts';
import { datumOf } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { forkRevision, forkUrl } from './verify.ts';
type CharacterCase = MergedOracleRecord<
  | OracleFixtureMap['f4-unipotent.json']['characters'][number]
  | OracleFixtureMap[
      | 'unipotent-characters-a.json'
      | 'unipotent-characters-bc.json'
      | 'unipotent-characters-d.json'
      | 'unipotent-characters-unitary.json'
      | 'unipotent-characters-twisted-d.json'
      | 'unipotent-characters-triality.json']['cases'][number]
>;

export function verifyCharacterInventory(fixture: OracleFixtureMap['unipotent-characters-a.json']) {
  assert.equal(fixture.schema, 'chevie-unipotent-characters-a-v1');
  assert.equal(fixture.status, 'parity');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  const expected = [];

  for (const n of [2, 3, 4, 6, 9, 10, 12]) {
    for (const family of ['gl', 'sl', 'pgl'] as const) {
      expected.push(`${family}:${n}`);
    }
  }

  expected.push(
    'gl:1',
    'slmod:4,2',
    'slmod:6,2',
    'slmod:6,3',
    'slmod:12,3',
    'tgl:5,2',
    'tgl:6,5',
    'torus:0',
    'torus:3',
  );
  assert.deepEqual(
    fixture.cases.map((e) => `${e.family}:${e.parameters.join(',')}`),
    expected,
  );
}

export function verifyCharacterCase(
  api: FixtureAPI,
  expected: OracleFixtureMap['unipotent-characters-a.json']['cases'][number],
) {
  let group;

  if (expected.family === 'torus') {
    group = api.torus(expected.parameters[0]);
  } else {
    group = api.rootdatum(expected.family, ...expected.parameters);
  }

  assert(!(group instanceof api.ReeFrobenius));
  return verifyCharacterData(api, expected, group);
}

/** Full metadata and canonical coefficient comparisons, shared by all standalone character providers. */
export function verifyCharacterData(
  api: FixtureAPI,
  expected: CharacterCase,
  input: RootDatum | RootDatumCoset,
) {
  const group = datumOf(input);
  const uc = api.unipotentCharacters(input);
  assert.equal(uc.group, group);
  assert.equal(group.rank, expected.rootRank);
  assert.deepEqual(group.simpleroots, expected.simpleRoots);
  assert.deepEqual(group.simplecoroots, expected.simpleCoroots);
  assert.equal(uc, api.unipotentCharacters(input));
  assert(Object.isFrozen(uc) && Object.isFrozen(uc.characters));
  assert.equal(uc.characters.length, expected.characters.length);
  let coefficients = 0;

  for (let i = 0; i < uc.characters.length; i++) {
    const actual = uc.characters[i];
    const source = expected.characters[i];
    const { degree, fakeDegree, ...metadata } = actual;
    const { degree: expectedDegree, fakeDegree: expectedFake, ...expectedMetadata } = source;
    if (actual.parameter.kind === 'symbol') {
      const symbol = actual.parameter.symbol;
      assert(symbol instanceof api.ClassicalSymbol);
      assert(Object.isFrozen(symbol) && Object.isFrozen(symbol.rows));
      assert(symbol.rows.every(Object.isFrozen));
      const parameter: { kind: 'symbol'; symbol: number[][]; degeneracy?: 0 | 1 } = {
        kind: 'symbol',
        symbol: symbol.toJSON(),
      };
      if (symbol.degeneracy !== undefined) {
        parameter.degeneracy = symbol.degeneracy;
      }
      assert.deepEqual({ ...metadata, parameter }, expectedMetadata);
    } else {
      assert.deepEqual(metadata, expectedMetadata);
      if (actual.parameter.kind === 'partition') {
        assert(Object.isFrozen(actual.parameter.parts));
      } else {
        if (actual.parameter.kind === 'harishChandraBipartition') {
          assert.equal(actual.parameter.relativeParameter.length, 2);
          assert(actual.parameter.relativeParameter.every(Object.isFrozen));
        } else {
          assert.equal(actual.parameter.kind, 'harishChandra');
        }
        assert(Object.isFrozen(actual.parameter.relativeParameter));
      }
    }
    assert(Object.isFrozen(actual) && Object.isFrozen(actual.parameter));
    assert(Object.isFrozen(actual.frobeniusEigenvalue));

    for (const [polynomial, terms] of [
      [degree, expectedDegree],
      [fakeDegree, expectedFake],
    ]) {
      assert.deepEqual(
        terms,
        canonicalPolynomial(terms),
        'Oracle terms must use the canonical exact schema',
      );
      assert.deepEqual(
        canonicalPolynomial(polynomial),
        terms,
        `${expected.family}${expected.parameters} ${source.name}`,
      );
      coefficients += terms.length;
    }

    if (expected.degreeSpecializations !== undefined) {
      for (const specialization of expected.degreeSpecializations) {
        assert.equal(
          degree.evaluate(specialization.fieldSize).toString(),
          specialization.degrees[i],
        );
      }
    } else {
      assert.equal(degree.evaluate(2).toString(), requiredFixture(expected.degreesAt2)[i]);
    }
  }

  assert.deepEqual(uc.harishChandraSeries, expected.harishChandraSeries);
  if (expected.almostHarishChandraSeries !== undefined) {
    assert.deepEqual(uc.almostHarishChandraSeries, expected.almostHarishChandraSeries);
    assert(Object.isFrozen(uc.almostHarishChandraSeries));
  }
  assert(Object.isFrozen(uc.harishChandraSeries));
  assert.deepEqual(
    uc.families.map((family) => ({
      ...family,
      fourier: family.fourier.map((row) => row.map(canonicalCoefficient)),
    })),
    expected.families,
  );
  assert(Object.isFrozen(uc.families));

  for (const family of uc.families) {
    assert(
      Object.isFrozen(family) &&
        Object.isFrozen(family.characterIndices) &&
        Object.isFrozen(family.fourier[0]),
    );
  }

  return { characters: uc.characters.length, polynomials: 2 * uc.characters.length, coefficients };
}
