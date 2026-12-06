import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RootDatum,
  RootDatumCoset,
  IntegerLattice,
  Rational,
  rootdatum,
  coxgroup,
  torus,
  intermediate_group,
  derived_datum,
  Frobenius,
} from 'tschevie';
const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
function make([operation, ...args]) {
  if (operation === 'coxgroup') return coxgroup(args[0], args[1], { sc: args[2] });
  if (operation === 'rootdatum') return rootdatum(...args);
  if (operation === 'torus') return torus(...args);
  if (operation === 'matrix') return new RootDatum(...args);
  if (operation === 'product') return args.map(make).reduce((a, b) => a.product(b));
  if (operation === 'intermediate') return intermediate_group(make(args[0]), ...args.slice(1));
  throw new Error(`Unknown oracle operation ${operation}`);
}
const strings = (m) => m.map((row) => row.map((x) => x.toString()));
function sameLattice(actual, expected, rank) {
  const oracle = new IntegerLattice(expected, rank);
  assert.equal(actual.rank, oracle.rank);
  for (const row of actual.basis) assert(oracle.contains(row));
  for (const row of expected) assert(actual.contains(row));
}
const rationalMultiply = (a, b) =>
  a.map((row) =>
    Array.from({ length: b[0]?.length ?? 0 }, (_, j) =>
      row.reduce((s, x, i) => s.add(Rational.of(x).mul(b[i][j])), new Rational(0)),
    ),
  );
const transpose = (m) =>
  Array.from({ length: m[0]?.length ?? 0 }, (_, j) => m.map((row) => row[j]));
const integers = (m) => m.map((row: (number|bigint|Rational)[]) => row.map((x: number|bigint|Rational) => Rational.of(x).toBigInt()));
function checkDerived(actual: (RootDatum), expected) {
  assert.deepEqual(actual.cartan, expected.cartan);
  assert.equal(actual.rank, expected.rank);
  assert.deepEqual(actual.rootLattice.quotient, {
    freeRank: expected.rootQuotient.freeRank,
    torsion: expected.rootQuotient.torsion.map(BigInt),
  });
  assert.deepEqual(actual.corootLattice.quotient, {
    freeRank: expected.corootQuotient.freeRank,
    torsion: expected.corootQuotient.torsion.map(BigInt),
  });
  if (actual.rank === 0) return;
  // Compare the paired embeddings up to an integral change of ambient basis.
  const basisChange = integers(rationalMultiply(transpose(actual.coweights), expected.simpleroots));
  const inverseChange = integers(
    rationalMultiply(
      transpose(
        expected.coweights.map((row) =>
          row.map((x) => {
            const [n, d] = x.split('/');
            return new Rational(BigInt(n), BigInt(d ?? 1));
          }),
        ),
      ),
      actual.simpleroots,
    ),
  );
  assert.deepEqual(
    strings(rationalMultiply(basisChange, inverseChange)),
    Array.from({ length: actual.rank }, (_, i) =>
      Array.from({ length: actual.rank }, (_, j) => (i === j ? '1' : '0')),
    ),
  );
  assert.deepEqual(
    integers(rationalMultiply(actual.simplecoroots, transpose(inverseChange))),
    expected.simplecoroots.map((row: (string|number|bigint|boolean)[]) => row.map(BigInt)),
  );
}
let checks = 0;
for (const oracle of rows) {
  try {
    const object = make(oracle.spec),
      G = object instanceof RootDatumCoset ? object.W : object;
    for (const field of [
      'rank',
      'semisimpleRank',
      'simpleroots',
      'simplecoroots',
      'cartan',
      'roots',
      'coroots',
      'rootdec',
      'reflectionMatrices',
      'generators',
      'degrees',
    ] as const) {
      assert.deepEqual(G[field], oracle[field], `${oracle.label}: ${field}`);
      checks++;
    }
    assert.deepEqual(strings(G.weights), oracle.weights);
    assert.deepEqual(strings(G.coweights), oracle.coweights);
    for (const [key, field] of [
      ['rootQuotient', 'rootLattice'],
      ['corootQuotient', 'corootLattice'],
    ] as const) {
      assert.deepEqual(G[field].quotient, {
        freeRank: oracle[key].freeRank,
        torsion: oracle[key].torsion.map(BigInt),
      });
    }
    sameLattice(G.centralCharacters, oracle.centralCharacters, G.rank);
    sameLattice(G.centralCocharacters, oracle.centralCocharacters, G.rank);
    checkDerived(derived_datum(G), oracle.derived);
    checks += 7;
    if (oracle.F) {
      assert(object instanceof RootDatumCoset);
      assert.deepEqual(object.F, oracle.F);
      assert.deepEqual(object.phi, oracle.phi);
      assert.deepEqual(
        oracle.phi.map((_, i) => Frobenius(object)(i)),
        oracle.frobenius,
      );
      assert.deepEqual(
        oracle.centralCharacters.map((x: readonly number[]) => object.actCharacter(x)),
        oracle.centralXAction,
      );
      assert.deepEqual(
        oracle.centralCocharacters.map((x: readonly number[]) => object.actCocharacter(x)),
        oracle.centralYAction,
      );
      checks += 5;
    }
  } catch (error) {
    error.message = `${oracle.label}: ${error.message}`;
    throw error;
  }
}
console.log(
  `Chevie.jl parity passed: ${rows.length} full root data, ${checks} comparisons through the installed package`,
);
