import assert from 'node:assert/strict';
import type { CanonicalPolynomialInput, CanonicalTerm } from './canonical.ts';
import { canonicalPolynomial } from './canonical.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { f4GreenInput, f4LocalValues } from './verify-f4-green-icc.ts';
import { verifyCharacterData } from './verify-unipotent-characters.ts';
import { forkRevision, forkUrl } from './verify.ts';

export function verifyF4UnipotentInventory(fixture: OracleFixtureMap['f4-unipotent.json']) {
  assert.equal(fixture.schema, 'chevie-f4-unipotent-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);
  assert.deepEqual(fixture.sourceOverlay, {
    path: 'scripts/oracles/patches/chevie-jl-exact-x-table.patch',
    sha256: 'c8c1a3fe1406bf73c625729df5473f3493b2b228b24f9b7d4e010aeed256e678',
    uclSha256: '618b8fe2489509541b5476664c4d406044bfc7d95ab584fa0dc87a99e155c2bf',
  });
  const frames = [
    'adjoint:0,1,2,3',
    'adjoint:3,1,0,2',
    'adjoint:3,2,1,0',
    'simply-connected:0,1,2,3',
    'central-torus:1,0,3,2',
    'shear:2,0,3,1',
  ] as const;
  assert.deepEqual(
    fixture.characters.map((c) => `${c.frame}:${c.permutation}`),
    frames,
  );
  const values = [0, 5, 7, 11].map((p) => `${frames[0]}:${p}`);
  values.push(...frames.slice(1).map((frame) => `${frame}:5`));
  assert.deepEqual(
    fixture.values.map((c) => `${c.frame}:${c.permutation}:${c.characteristic}`),
    values,
  );
  for (const c of fixture.characters) {
    assert.equal(c.characters.length, 37);
    for (const key of ['harishChandraSeries', 'almostHarishChandraSeries'] as const) {
      assert.deepEqual(
        c[key].map((s) => s.characterIndices.length),
        [25, 5, 1, 1, 1, 1, 1, 1, 1],
      );
      assert.deepEqual(
        c[key].flatMap((s) => s.characterIndices).sort((a, b) => a - b),
        Array.from({ length: 37 }, (_, i) => i),
      );
    }
    assert.deepEqual(c.harishChandraSeries[1].characterIndices, [28, 26, 25, 29, 27]);
    assert.deepEqual(c.harishChandraSeries[1].parameterExponents, [3, 3]);
    assert.deepEqual(c.almostHarishChandraSeries[1].parameterExponents, []);
    assert.deepEqual(
      c.characters.slice(25, 30).map((x) => x.parameter.kind),
      Array<string>(5).fill('harishChandraBipartition'),
    );
    assert.deepEqual(
      c.families.flatMap((f) => f.characterIndices).sort((a, b) => a - b),
      Array.from({ length: 37 }, (_, i) => i),
    );
    for (const character of c.characters) {
      for (const polynomial of [character.degree, character.fakeDegree]) {
        assert.deepEqual(canonicalPolynomial(polynomial), polynomial);
        assert(polynomial.every(([, , b]) => b === '0'));
      }
    }
  }
  for (const c of fixture.values) {
    assert.equal(c.classes.length, 16);
    assert.equal(c.rationalClasses.length, 26);
    assert.equal(c.localSystems.length, 26);
    assert.deepEqual(c.springerAlmostCharacterRows, [
      Array.from({ length: 25 }, (_, i) => i),
      [36],
    ]);
    for (const matrix of [c.unipotent, c.localUnipotent]) {
      assert.equal(matrix.length, 37);
      assert(matrix.every((row) => row.length === 26));
      for (const polynomial of matrix.flat()) {
        assert.deepEqual(canonicalPolynomial(polynomial), polynomial);
        assert(polynomial.every(([, , b]) => b === '0'));
      }
    }
  }
}

export function f4CharacterInput(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-unipotent.json']['characters'][number],
) {
  return new api.RootDatum(entry.simpleRoots, entry.simpleCoroots);
}

export function verifyF4CharacterCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-unipotent.json']['characters'][number],
) {
  return verifyCharacterData(api, entry, f4CharacterInput(api, entry));
}

function exactMatrix(
  actual: readonly (readonly CanonicalPolynomialInput[])[],
  expected: readonly (readonly CanonicalPolynomialInput[])[],
) {
  assert.equal(actual.length, expected.length);
  for (const [i, row] of actual.entries()) {
    assert.equal(row.length, expected[i].length);
    for (const [j, value] of row.entries()) {
      assert.deepEqual(
        canonicalPolynomial(value),
        canonicalPolynomial(expected[i][j]),
        `entry ${i},${j}`,
      );
    }
  }
}

export function verifyF4ValueCase(
  api: FixtureAPI,
  entry: OracleFixtureMap['f4-unipotent.json']['values'][number],
) {
  const uc = f4GreenInput(api, entry);
  const table = api.unipotentValues(uc);
  assert.equal(table.uc, uc);
  assert.deepEqual(table.rowNames, entry.rowNames);
  assert.deepEqual(table.columnNames, entry.columnNames);
  assert.deepEqual(table.classes, entry.rationalClasses);
  assert.deepEqual(uc.classes, entry.classes);
  assert.deepEqual(uc.springerSeries, entry.springerSeries);
  exactMatrix(table.scalar, entry.unipotent);
  exactMatrix(f4LocalValues(api, entry, table), entry.localUnipotent);
  assert.deepEqual(
    table.cardClass.map(canonicalPolynomial),
    entry.classSizes.map(canonicalPolynomial),
  );
  assert(Object.isFrozen(table) && Object.isFrozen(table.scalar));
  assert(table.scalar.every(Object.isFrozen));
  const degrees = api.unipotentCharacters(uc.group).characters;
  for (const [i, character] of degrees.entries()) {
    assert.equal(character.name, table.rowNames[i]);
    assert.deepEqual(
      canonicalPolynomial(character.degree),
      canonicalPolynomial(table.scalar[i][0]),
    );
  }
  for (const numeric of entry.specializations) {
    const actual = table.specialize(numeric.fieldSize);
    assert.deepEqual(
      actual.scalar.map((row) => row.map(String)),
      numeric.unipotent,
    );
    assert.deepEqual(actual.cardClass.map(String), numeric.classSizes);
    assert.deepEqual(api.unipotentValues(uc, numeric.fieldSize).scalar, actual.scalar);
    const local = f4LocalValues(api, entry, table);
    for (const [i, row] of local.entries()) {
      for (const [j, terms] of row.entries()) {
        let sum = new api.Rational(0);
        for (const [exponent, a, b] of terms) {
          assert.equal(b, '0');
          const [n, d = '1'] = a.split('/');
          sum = sum.add(
            new api.Rational(BigInt(n) * BigInt(numeric.fieldSize) ** BigInt(exponent), BigInt(d)),
          );
        }
        assert.equal(String(sum), numeric.localUnipotent[i][j]);
      }
    }
  }
  return {
    polynomials: 37 * 26 * 2 + 26,
    coefficients: [
      ...entry.unipotent.flat(),
      ...entry.localUnipotent.flat(),
      ...entry.classSizes,
    ].reduce((n, p) => n + p.length, 0),
  };
}

// Geck §§7.8–7.9/Table7.1, with component columns aligned by cycle type.
// Ordinary almost characters plus the positive S4 sign restriction span all26 columns.
export function verifyF4Geck(api: FixtureAPI) {
  const input = api.rootdatum('F4');
  const data = api.unipotentCharacters(input);
  const table = api.unipotentValues(input);
  const index = table.rowNames.indexOf('F4[I]');
  const conjugate = table.rowNames.indexOf('F4[-I]');
  assert(index >= 0 && conjugate >= 0);
  const terms = [
    [
      [4, '1/4', '0'],
      [6, '-1/4', '0'],
    ],
    [
      [4, '-1/4', '0'],
      [6, '1/4', '0'],
    ],
    [
      [4, '1/4', '0'],
      [6, '-1/4', '0'],
    ],
    [
      [4, '1/4', '0'],
      [6, '-1/4', '0'],
    ],
    [
      [4, '3/4', '0'],
      [6, '1/4', '0'],
    ],
  ] as const;
  const support = table.uc.classes.findIndex((c) => c.name === 'F4(a3)');
  assert.deepEqual(table.uc.classes[support].componentClassNames, ['1111', '211', '22', '31', '4']);
  for (const [j, [c, a]] of table.classes.entries()) {
    if (c === support) {
      assert.deepEqual(canonicalPolynomial(table.scalar[index][j]), terms[a]);
      assert.deepEqual(canonicalPolynomial(table.scalar[conjugate][j]), terms[a]);
    }
  }
  // Reconstruct every almost restriction from actual values with the literal Fourier rows.
  for (const family of data.families) {
    for (const [i, global] of family.characterIndices.entries()) {
      if (global < 25) {
        continue;
      }
      for (const [j, [c, a]] of table.classes.entries()) {
        const sums = new Map<number, import('../../src/index.js').Rational>();
        for (const [k, other] of family.characterIndices.entries()) {
          const weight = family.fourier[i][k];
          for (const [exponent, coefficient, b] of canonicalPolynomial(table.scalar[other][j])) {
            assert.equal(b, '0');
            const [n, d = '1'] = coefficient.split('/');
            const value = new api.Rational(BigInt(n), BigInt(d)).mul(weight);
            sums.set(exponent, (sums.get(exponent) ?? new api.Rational(0)).add(value));
          }
        }
        let expected: CanonicalTerm[] = [];
        if (global === 36 && c === support) {
          expected = [[6, String([1, -1, 1, 1, -1][a]), '0']];
        }
        assert.deepEqual(
          canonicalPolynomial([...sums].map(([e, a]) => [e, String(a), '0'])),
          expected,
        );
      }
    }
  }
}

export function verifyF4UnipotentFixtures(api: FixtureAPI) {
  const fixture = readFixture(
    'f4-unipotent.json',
    new URL('./oracles/f4-unipotent.json', import.meta.url),
  );
  verifyF4UnipotentInventory(fixture);
  const counts = { characters: 0, cases: 0, polynomials: 0, coefficients: 0 };
  for (const entry of fixture.characters) {
    const result = verifyF4CharacterCase(api, entry);
    counts.characters += result.characters;
    counts.polynomials += result.polynomials;
    counts.coefficients += result.coefficients;
  }
  for (const entry of fixture.values) {
    const result = verifyF4ValueCase(api, entry);
    counts.cases++;
    counts.polynomials += result.polynomials;
    counts.coefficients += result.coefficients;
  }
  verifyF4Geck(api);
  return counts;
}
