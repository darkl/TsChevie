import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { forkRevision, forkUrl } from './verify.ts';
import { reeF4Input } from './verify-ree-f4-classes.ts';

const count = 21;
const indices = Array.from({ length: count }, (_, i) => i);
const sort = (values) => [...values].sort((a, b) => a - b);

export function verifyReeCharacterInventory(fixture: OracleFixtureMap['ree-f4-characters.json']) {
  assert.equal(fixture.schema, 'chevie-ree-f4-characters-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-cyclotomic-half-laurent-v1');
  assert.equal(fixture.cyclotomicOrder, 16);
  assert.deepEqual(fixture.cyclotomicModulus, ['1', '0', '0', '0', '0', '0', '0', '0', '1']);
  assert.deepEqual(fixture.sourceFiles, [
    {
      path: 'src/Uch.jl',
      sha256: '68e70092f3c80ebbe1f1ce865f017a5a41cef2c21e3b3e455024622fbbc10334',
    },
    {
      path: 'src/Families.jl',
      sha256: 'fb27d98bd75ec026e8500a7c9a733c191af4c4be17fd14f8d6fa26109c56d68b',
    },
    {
      path: 'src/tbl/weyl2f4.jl',
      sha256: 'cf215602577afa04b7b284ff285fe1d78202db235f372324ee57296748294aa0',
    },
  ]);
  assert.deepEqual(
    fixture.cases.map((c) => `${c.frame}:${c.permutation}`),
    [
      'adjoint:0,1,2,3',
      'adjoint:3,1,0,2',
      'adjoint:3,2,1,0',
      'simply-connected:0,1,2,3',
      'shear:2,0,3,1',
    ],
  );
  for (const c of fixture.cases) {
    assert.equal(c.characters.length, count);
    assert.deepEqual(
      c.harishChandraSeries.map((s) => s.characterIndices.length),
      [7, 2, 2, ...Array(10).fill(1)],
    );
    assert.deepEqual(
      c.almostHarishChandraSeries.map((s) => s.characterIndices.length),
      [11, 3, ...Array(7).fill(1)],
    );
    for (const key of ['harishChandraSeries', 'almostHarishChandraSeries', 'families'] as const) {
      assert.deepEqual(sort(c[key].flatMap((s) => s.characterIndices)), indices);
    }
    assert.deepEqual(
      c.families.map((f) => f.characterIndices.length),
      [1, 1, 13, 1, 1, 2, 2],
    );
    assert.deepEqual(
      c.degreeSpecializations.map((s) => s.fieldSize),
      [2, 8, 32, 128],
    );
    const sourceDegrees = c.degreeSpecializations[0].degrees.map(Number);
    assert.equal(sourceDegrees.filter((d) => d === 1).length, 2);
    const gapDegrees = [...fixture.gapControl.ordinaryDegrees];
    assert.equal(gapDegrees.length, 29);
    assert.equal(gapDegrees.filter((d) => d === 1).length, 2);
    assert.equal(
      gapDegrees.reduce((sum, d) => sum + BigInt(d) ** 2n, 0n),
      35942400n,
    );
    for (const degree of sourceDegrees) {
      const index = gapDegrees.indexOf(degree);
      assert(index >= 0, `Q=2 degree ${degree} exceeds GAP multiplicity`);
      gapDegrees.splice(index, 1);
    }
    assert.equal(gapDegrees.length, 8);
  }
}

// Reconstruct expected terms in the same exact domain; canonicalization normalizes
// signs/denominators, orders exponents, merges duplicate terms and removes zeros.
export function canonicalReeCharacterPolynomial(api: FixtureAPI, value: (import('../../src/index.js').CyclotomicHalfPolynomial | [number, string[]][]) | (import('../../src/index.js').CyclotomicHalfPolynomial) | ((number | string[])[][])) {
  if (value instanceof api.CyclotomicHalfPolynomial) {
    return value.toCanonical(16);
  }
  let result = new api.CyclotomicHalfPolynomial([]);
  for (const [exponent, coordinates] of value) {
    result = result.add(
      new api.CyclotomicHalfPolynomial(
        [
          new api.CyclotomicNumber(
            16,
            coordinates.map((x) => {
              const [n, d = '1'] = x.split('/');
              return new api.Rational(BigInt(n), BigInt(d));
            }),
          ),
        ],
        exponent / 2,
      ),
    );
  }
  return result.toCanonical(16);
}

function serializeSeries(series: (readonly import('../../src/index.js').ExactUnipotentHarishChandraSeries[])) {
  return series.map(({ relativeCartan, ...metadata }) => ({
    ...metadata,
    relativeCartan: relativeCartan.map((row) => row.map((c) => c.toCanonical(16))),
  }));
}

export function verifyReeCharacterCase(api: FixtureAPI, entry: OracleFixtureMap['ree-f4-characters.json']['cases'][number]) {
  const input = reeF4Input(api, entry);
  const data = api.unipotentCharacters(input);
  assert.equal(data.group, input.W);
  assert.equal(data.frobeniusIsogeny, input);
  assert.equal(data, api.unipotentCharacters(input));
  assert(Object.isFrozen(data) && Object.isFrozen(data.characters));
  assert.equal(data.characters.length, count);
  let coefficients = 0;
  for (const [i, character] of data.characters.entries()) {
    const { degree, fakeDegree, ...metadata } = character;
    const { degree: expectedDegree, fakeDegree: expectedFake, ...expected } = entry.characters[i];
    assert.deepEqual(metadata, expected);
    assert(Object.isFrozen(character) && Object.isFrozen(character.parameter));
    assert(Object.isFrozen(character.parameter.relativeParameter));
    assert(Object.isFrozen(character.frobeniusEigenvalue));
    for (const [actual, source] of [
      [degree, expectedDegree],
      [fakeDegree, expectedFake],
    ] as const) {
      assert(actual instanceof api.CyclotomicHalfPolynomial);
      const canonical = canonicalReeCharacterPolynomial(api, source);
      assert.deepEqual(canonical, source);
      assert.deepEqual(canonicalReeCharacterPolynomial(api, actual), canonical, `character ${i}`);
      coefficients += canonical.length;
    }
    assert.equal(character.a, degree.valuation);
    assert.equal(character.A, degree.valuation + (degree.coefficients.length - 1) / 2);
  }
  assert.deepEqual(serializeSeries(data.harishChandraSeries), entry.harishChandraSeries);
  assert.deepEqual(
    serializeSeries(data.almostHarishChandraSeries),
    entry.almostHarishChandraSeries,
  );
  assert.deepEqual(
    data.families.map(({ fourier, ...metadata }) => ({
      ...metadata,
      fourier: fourier.map((row) => row.map((x) => x.toCanonical(16))),
    })),
    entry.families,
  );
  for (const series of [...data.harishChandraSeries, ...data.almostHarishChandraSeries]) {
    assert(Object.isFrozen(series) && Object.isFrozen(series.levi));
    assert(Object.isFrozen(series.characterIndices) && Object.isFrozen(series.relativeCartan));
    assert(series.relativeCartan.every(Object.isFrozen));
  }
  for (const family of data.families) {
    assert(Object.isFrozen(family) && Object.isFrozen(family.fourier));
    assert(family.fourier.every(Object.isFrozen));
    // The source orientation need not be symmetric. Verify D=S^T f exactly.
    for (const [j, index] of family.characterIndices.entries()) {
      let degree = new api.CyclotomicHalfPolynomial([]);
      for (const [i, other] of family.characterIndices.entries()) {
        degree = degree.add(data.characters[other].fakeDegree.scale(family.fourier[i][j]));
      }
      assert.deepEqual(degree.toCanonical(16), data.characters[index].degree.toCanonical(16));
    }
  }
  for (const sample of entry.degreeSpecializations) {
    assert.deepEqual(
      data.characters.map((c) => String(c.degree.evaluate(sample.fieldSize).toBigInt())),
      sample.degrees,
    );
  }
  return { characters: count, polynomials: 2 * count, coefficients };
}

export function verifyReeCharacterFixtures(api: FixtureAPI) {
  const fixture = readFixture('ree-f4-characters.json', new URL('./oracles/ree-f4-characters.json', import.meta.url));
  verifyReeCharacterInventory(fixture);
  const totals = { cases: 0, characters: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.cases) {
    const result = verifyReeCharacterCase(api, entry);
    totals.cases++;
    for (const key of ['characters', 'polynomials', 'coefficients'] as const) {
      totals[key] += result[key];
    }
  }
  return totals;
}
