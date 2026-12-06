import assert from 'node:assert/strict';
import type { Matrix, RootDatum, RootDatumCoset } from '../../src/index.js';
import type { FixtureAPI } from './FixtureAPI.ts';
import { readFixture } from './FixtureIO.ts';
import type { ComparisonCounts } from './FixtureTypes.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { verifyNativeLeviCase } from './verify-native-levi.ts';
import { forkRevision, forkUrl } from './verify.ts';

type GSpinLeviCase = OracleFixtureMap['gspin-levi.json']['cases'][number];

/** Integer row-action multiplication for independent Clifford-basis transport. */
function multiply(left: Matrix, right: Matrix): number[][] {
  return left.map((row) =>
    right[0].map((_, j) => row.reduce((sum, value, k) => sum + value * right[k][j], 0)),
  );
}

function identity(rank: number): number[][] {
  return Array.from({ length: rank }, (_, i) =>
    Array.from({ length: rank }, (_, j) => Number(i === j)),
  );
}

/** Exercise named native constructors, including the full central-inversion pullback. */
export function gspinLeviInput(api: FixtureAPI, c: GSpinLeviCase): RootDatum | RootDatumCoset {
  let input: RootDatum | RootDatumCoset;

  if (c.family === 'gspin-' || c.family === 'gpin-') {
    input = api.rootdatum(c.family, c.dimension);
  } else {
    input = api.rootdatum(c.family, c.dimension);
  }

  if (c.invertCenter) {
    const tau = identity(c.rank);
    tau[0].fill(-1);

    if ('W' in input) {
      input = new api.RootDatumCoset(input.W, multiply(input.F, tau));
    } else {
      input = new api.RootDatumCoset(input, tau);
    }
  }

  return input;
}

/** Pin separate standard GSpin, CHEVIE gpin, graph-twisted and nonprincipal controls. */
export function verifyGSpinLeviInventory(fixture: OracleFixtureMap['gspin-levi.json']): void {
  assert.equal(fixture.schema, 'chevie-gspin-levi-v1');
  assert.equal(fixture.polynomialSchema, 'chevie-exact-laurent-v1');
  assert.equal(fixture.source.revision, forkRevision);
  assert.equal(fixture.source.url, forkUrl);
  assert.equal(fixture.source.license, 'MIT');
  assert.equal(fixture.nativeGSpinConstructor, false);
  assert.equal(fixture.cases.length, 39);
  assert.deepEqual([...new Set(fixture.cases.map((c) => c.family))].sort(), [
    'gpin',
    'gpin-',
    'gspin',
    'gspin-',
  ]);
  assert.deepEqual(
    [...new Set(fixture.cases.filter((c) => c.family === 'gspin').map((c) => c.dimension))].sort(
      (a, b) => a - b,
    ),
    [8, 10, 12],
  );
  assert(fixture.cases.some((c) => c.family === 'gpin' && c.dimension === 7));
  assert(fixture.cases.some((c) => c.family === 'gpin' && c.dimension === 9));
  assert.equal(fixture.cases.filter((c) => c.invertCenter).length, 4);
  assert(fixture.cases.some((c) => c.sourceCharacters.some((x) => x.name.includes('D4'))));
}

/** Compare all labeled coefficients, adjunction, native lattices and connected quotient maps. */
export function verifyGSpinLeviCase(api: FixtureAPI, c: GSpinLeviCase): ComparisonCounts {
  const input = gspinLeviInput(api, c);
  let group: RootDatum;

  if ('W' in input) {
    group = input.W;
  } else {
    group = input;
  }

  assert.deepEqual(c.induction, c.verifiedInduction);
  const result = verifyNativeLeviCase(api, c, input);
  const even = c.dimension % 2 === 0;
  let centralRank = 1;
  let torsion: bigint[] = [];

  if (c.family.startsWith('gspin')) {
    torsion = [2n];
  } else if (even) {
    centralRank = 2;
  }

  assert.equal(group.centralCocharacters.rank, centralRank);
  assert.deepEqual(group.rootLattice.quotient, { freeRank: centralRank, torsion });
  assert.deepEqual(group.corootLattice.quotient, { freeRank: centralRank, torsion: [] });

  const quotient = new api.RootDatum(c.quotientRoots, c.quotientCoroots, {
    rank: c.quotientRank,
  });
  let quotientInput: RootDatum | RootDatumCoset = quotient;

  if (c.quotientCoset) {
    quotientInput = new api.RootDatumCoset(quotient, c.quotientF);
  }

  // The same exact labeled oracle applies by connected-central-quotient
  // compatibility. Keep its smaller paired lattice explicit in every assertion.
  const control = verifyNativeLeviCase(
    api,
    {
      ...c,
      rank: c.quotientRank,
      simpleRoots: c.quotientRoots,
      simpleCoroots: c.quotientCoroots,
      coset: c.quotientCoset,
      F: c.quotientF,
      leviRoots: c.leviSimpleRoots.map((i) => c.quotientRoots[i]),
      leviCoroots: c.leviSimpleRoots.map((i) => c.quotientCoroots[i]),
      leviFrobenius: c.quotientLeviFrobenius,
    },
    quotientInput,
  );

  const counts = [result, control];

  if (c.cliffordBasis !== null) {
    const basis = c.cliffordBasis;
    const U = basis.transport;
    assert.deepEqual(multiply(U, U), identity(c.rank));
    assert.deepEqual(multiply(basis.roots, U), group.simpleroots);
    assert.deepEqual(multiply(basis.coroots, U), group.simplecoroots);
    assert.deepEqual(multiply(multiply(U, basis.F), U), c.F);

    const cliffordGroup = new api.RootDatum(basis.roots, basis.coroots);
    let cliffordInput: RootDatum | RootDatumCoset = cliffordGroup;

    if (c.coset) {
      cliffordInput = new api.RootDatumCoset(cliffordGroup, basis.F);
    }

    const transported = verifyNativeLeviCase(
      api,
      {
        ...c,
        simpleRoots: basis.roots,
        simpleCoroots: basis.coroots,
        F: basis.F,
        leviRoots: c.leviSimpleRoots.map((i) => basis.roots[i]),
        leviCoroots: c.leviSimpleRoots.map((i) => basis.coroots[i]),
        leviFrobenius: multiply(multiply(U, c.leviFrobenius), U),
      },
      cliffordInput,
    );
    counts.push(transported);
  }

  return {
    coefficients: counts.reduce((sum, item) => sum + item.coefficients, 0),
    polynomials: counts.reduce((sum, item) => sum + item.polynomials, 0),
  };
}

/** Run the same complete exact comparisons against a fresh installed package. */
export function verifyGSpinLeviFixtures(api: FixtureAPI): ComparisonCounts & { cases: number } {
  const fixture = readFixture(
    'gspin-levi.json',
    new URL('./oracles/gspin-levi.json', import.meta.url),
  );
  verifyGSpinLeviInventory(fixture);
  const counts = { cases: 0, coefficients: 0, polynomials: 0 };

  for (const c of fixture.cases) {
    const result = verifyGSpinLeviCase(api, c);
    counts.cases++;
    counts.coefficients += result.coefficients;
    counts.polynomials += result.polynomials;
  }

  return counts;
}
