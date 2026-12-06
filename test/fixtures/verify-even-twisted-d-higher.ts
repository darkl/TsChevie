import assert from 'node:assert/strict';
import { requiredFixture } from './FixtureIO.ts';
import type { MergedOracleRecord } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import type { TraceCache } from './affine-traces.ts';
import { product, shiftAtTwo, sum, trace } from './affine-traces.ts';
import type { CanonicalTerm } from './canonical.ts';
import type { SignCertificateResult } from './verify-affine-sign-chain.ts';
import { verifyAffineSignChain } from './verify-affine-sign-chain.ts';
import {
  evenTwistedDGreenCase,
  multiply,
  verifyRecomposition,
} from './verify-even-twisted-d-values.ts';
import { canonicalHalfPolynomial } from './verify-symplectic-values.ts';
import { forkRevision, forkUrl } from './verify.ts';
type HigherBase = OracleFixtureMap['even-twisted-d-higher.json'];
type RankEight = OracleFixtureMap['even-twisted-d-rank-eight.json'];
export type HigherCase = MergedOracleRecord<
  HigherBase['cases'][number] | RankEight['cases'][number]
>;
export type HigherFixture = Omit<HigherBase, 'cases'> & {
  cases: HigherCase[];
  certificateVariable?: string;
  certificateRelation?: string;
};

function signs(mask: number, count: number) {
  return Array.from({ length: count }, (_, i) => {
    if (((BigInt(mask) >> BigInt(i)) & 1n) === 0n) {
      return 1;
    }
    return -1;
  });
}

/** Merge new complete Green inputs with the existing pinned fixture catalog. */
export function higherGreenFixture(
  fixture: HigherFixture,
  greenFixture: import('./OracleFixtureTypes.js').TwistedDValuesFixture,
) {
  return {
    ...greenFixture,
    cases: [...greenFixture.cases, ...fixture.greenInputs],
    symbolCases: [...greenFixture.symbolCases, ...fixture.symbolInputs],
  };
}

export function verifyHigherInventory(
  fixture: HigherFixture,
  greenFixture: import('./OracleFixtureTypes.js').TwistedDValuesFixture,
  profile: {
    ranks: readonly number[];
    greenRanks: readonly number[];
    symbolRanks: readonly number[];
  } = { ranks: [6, 7], greenRanks: [7], symbolRanks: [7] },
) {
  assert.equal(fixture.schema, 'chevie-even-twisted-d-higher-v1');
  assert.equal(fixture.status, 'independent-symbolic-normalization-certificate');
  assert.equal(fixture.greenSource.revision, forkRevision);
  assert.equal(fixture.greenSource.url, forkUrl);
  assert.equal(fixture.greenSource.license, 'MIT');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-half-laurent-v1');
  assert.equal(fixture.fieldSizeRelation, 'q=v^2');
  assert.deepEqual(fixture.coefficientBasis, ['1', 'zeta3']);

  if (fixture.cases.some((entry) => entry.comparisonCertificate !== undefined)) {
    assert.equal(fixture.certificateVariable, 't');
    assert.equal(fixture.certificateRelation, 't=q-2');
  }

  assert.deepEqual(
    fixture.cases.map((entry) => entry.rank),
    profile.ranks,
  );
  assert.deepEqual(
    fixture.greenInputs.map((entry) => entry.rank),
    profile.greenRanks,
  );
  assert.deepEqual(
    fixture.symbolInputs.map((entry) => entry.rank),
    profile.symbolRanks,
  );
  const completeGreen = higherGreenFixture(fixture, greenFixture);

  for (const entry of fixture.cases) {
    assert.equal(entry.characteristic, 2);
    assert.deepEqual(
      entry.controls.map((c) => c.family),
      ['pso-', 'so-', 'spin-', 'cso-', 'gpin-'],
    );
    const green = evenTwistedDGreenCase(completeGreen, entry.rank);
    for (const key of [
      'columnNames',
      'rationalClasses',
      'localSystems',
      'localSystemNames',
      'unipotentSymbols',
      'unipotentRowNames',
    ] as const) {
      assert.deepEqual(entry[key], green[key], key);
    }
    assert.equal(green.springerSeries.length, 2);
    const principal = green.springerSeries[0].localSystems.length;
    const characters = green.unipotentRowNames.length;
    assert.equal(entry.ordinaryDecomposition.length, principal);
    assert.equal(entry.nonuniformDecomposition.length, green.springerSeries[1].localSystems.length);
    assert.equal(principal + entry.nonuniform.length, characters);
    const basis = requiredFixture(completeGreen.symbolCases.find((s) => s.rank === entry.rank));
    assert.deepEqual(entry.nonuniformIndices, basis.almostSeries[1]);
    assert.deepEqual(
      entry.nonuniformAlmostSymbols,
      entry.nonuniformIndices.map((i) => basis.almostSymbols[i]),
    );
    assert.deepEqual(
      entry.nonuniformDecomposition,
      entry.nonuniformIndices.map((i) => basis.fourier[i]),
    );
    assert.equal(entry.unipotent.length, characters);
    assert.deepEqual(
      entry.sourceErrors,
      Array<string>(2).fill('unipotent values for 2D require odd characteristic'),
    );
    assert.deepEqual(entry.heckeParameters, [2, ...Array<number>(entry.rank - 2).fill(1)]);
    assert.deepEqual(
      entry.harishChandraCharacterNumbers,
      Array.from({ length: characters }, (_, i) => i),
    );
    const relative = entry.relativeCharacters[0].map((_, i) =>
      entry.relativeCharacters.map((row) => row[i]),
    );
    assert.deepEqual(multiply(relative, entry.nonuniform), green.green.slice(principal));
    assert.deepEqual(multiply(relative, entry.localNonuniform), green.localGreen.slice(principal));
    assert.equal(entry.heckeCharacters.length, characters);
    assert.equal(entry.heckeWords.length, characters);
    assert.deepEqual(
      entry.freeCoefficients,
      entry.nonuniformDecomposition[0].map((_, i) =>
        entry.nonuniformDecomposition.map((row) => row[i]),
      ),
    );
    const identity = entry.nonuniformDecomposition.map((_, i) =>
      entry.nonuniformDecomposition.map((_, j) => String(Number(i === j))),
    );
    // Exact rational matrices use the same canonical polynomial arithmetic as values.
    const constants = entry.freeCoefficients.map((row) =>
      row.map((s) => canonicalHalfPolynomial([[0, s, '0']])),
    );
    assert.deepEqual(
      multiply(entry.nonuniformDecomposition, constants),
      identity.map((row) => row.map((s) => canonicalHalfPolynomial([[0, s, '0']]))),
    );
    assert(
      multiply(entry.ordinaryDecomposition, constants)
        .flat()
        .every((p) => p.length === 0),
    );
    for (const key of [
      'unipotent',
      'localUnipotent',
      'uniformUnipotent',
      'localUniformUnipotent',
      'nonuniform',
      'localNonuniform',
      'heckeCharacters',
    ] as const) {
      for (const row of entry[key]) {
        for (const p of row) {
          assert.deepEqual(p, canonicalHalfPolynomial(p));
          assert(p.every(([e, , b]) => e % 2 === 0 && b === '0'));
        }
      }
    }
    verifyRecomposition(entry, green, entry.unipotent, entry.localUnipotent);
    for (const [uniformKey, valuesKey, functionsKey] of [
      ['uniformUnipotent', 'unipotent', 'nonuniform'],
      ['localUniformUnipotent', 'localUnipotent', 'localNonuniform'],
    ] as const) {
      const correction = multiply(entry.freeCoefficients, entry[functionsKey]);
      const reconstructed = entry[uniformKey].map((row, i) =>
        row.map((p, j) => sum([p, correction[i][j]])),
      );
      assert.deepEqual(reconstructed, entry[valuesKey]);
      assert(
        multiply(entry.nonuniformDecomposition, entry[uniformKey])
          .flat()
          .every((p) => p.length === 0),
      );
    }
  }
}

/** Eliminate every mixed sign for all q>=2, then fix the global sign by the regular cell. */
export function verifyHigherCertificate(entry: HigherCase): SignCertificateResult {
  const count = entry.nonuniform.length;
  const cache: TraceCache = new Map();
  let comparison: Omit<SignCertificateResult, 'fieldRange'>;

  if (entry.comparisonCertificate !== undefined) {
    comparison = verifyAffineSignChain(entry);
  } else {
    assert(entry.negativeWitnesses !== undefined);
    const globalMinus = 2n ** BigInt(count) - 1n;
    assert.equal(BigInt(entry.negativeWitnesses.length), globalMinus - 1n);

    for (let i = 0; i < entry.negativeWitnesses.length; i++) {
      const witness: HigherBase['cases'][number]['negativeWitnesses'][number] =
        entry.negativeWitnesses[i];
      assert.equal(BigInt(witness.mask), BigInt(i + 1));
      assert.deepEqual(witness.signs, signs(witness.mask, count));
      const actual = trace(
        entry,
        signs(witness.mask, count),
        witness.heckeClass,
        witness.rationalClass,
        cache,
      );
      assert.deepEqual(actual, witness.polynomial);
      assert.deepEqual(shiftAtTwo(actual), witness.shiftedPolynomial);
      // Every term in p(t+2) is nonpositive and its constant is negative.
      assert(
        witness.shiftedPolynomial.every(([, a, b]) => BigInt(a.split('/')[0]) <= 0n && b === '0'),
      );
      const constant = witness.shiftedPolynomial.find(([e]) => e === 0);
      assert(constant !== undefined && BigInt(constant[1].split('/')[0]) < 0n);
    }

    comparison = {
      excluded: entry.negativeWitnesses.length,
      normalization: Array<number>(count).fill(1),
      traceForms: 0,
    };
  }

  // At u=w=1 the trace is the number of rational Borel subgroups:
  // the p-prime group order divided by (q-1)^(rank-1)(q+1).
  const identityWord = entry.heckeWords.findIndex((word) => word.length === 0);
  const identityColumn = entry.columnNames.indexOf('1'.repeat(2 * entry.rank));
  assert(identityWord >= 0 && identityColumn >= 0);
  let flags: CanonicalTerm[] = [
    [0, '1', '0'],
    [2 * entry.rank, '1', '0'],
  ];

  for (let i = 2; i < entry.rank; i++) {
    flags = product(
      flags,
      Array.from({ length: 2 * i }, (_, j) => [2 * j, '1', '0']),
    );
  }

  assert.deepEqual(
    trace(entry, Array<number>(count).fill(1), identityWord, identityColumn, cache),
    flags,
  );

  const cell = entry.canonicalRegularCell;
  assert.deepEqual(
    cell.foldedWord,
    Array.from({ length: entry.rank - 1 }, (_, i) => i),
  );
  assert.deepEqual(
    cell.expandedWord,
    Array.from({ length: entry.rank }, (_, i) => i),
  );
  assert.deepEqual(entry.heckeWords[cell.heckeClass], cell.foldedWord);
  assert.equal(entry.columnNames[cell.rationalClass], `[${2 * entry.rank - 2}]2(11)`);
  assert.deepEqual(
    trace(entry, Array<number>(count).fill(1), cell.heckeClass, cell.rationalClass, cache),
    [[2 * entry.rank, '2', '0']],
  );
  assert.deepEqual(
    trace(entry, Array<number>(count).fill(-1), cell.heckeClass, cell.rationalClass, cache),
    [],
  );
  assert.deepEqual(cell.positive, [[2 * entry.rank, '2', '0']]);
  assert.deepEqual(cell.negative, []);
  return {
    ...comparison,
    fieldRange: 'q>=2',
    traceForms: cache.size + comparison.traceForms,
  };
}
