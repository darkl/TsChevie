import assert from 'node:assert/strict';
import {
  coxgroup,
  derived_datum,
  Frobenius,
  IntegerLattice,
  intermediate_group,
  Rational,
  RootDatum,
  rootdatum,
  RootDatumCoset,
  torus,
} from 'tschevie';
import { requiredFixture } from '../fixtures/FixtureIO.ts';
import type { DatumSpec, DerivedOracle } from './ParityInput.ts';
import { readRootOracle } from './ParityInput.ts';
const rows = readRootOracle(process.argv[2]);
function make(spec: DatumSpec): RootDatum | RootDatumCoset {
  const [operation] = spec;
  if (operation === 'coxgroup') {
    return coxgroup(spec[1], spec[2], { sc: spec[3] });
  }
  if (operation === 'rootdatum') {
    const result = rootdatum(
      spec[1],
      ...spec.slice(2).map((x) => {
        assert(typeof x === 'number');
        return x;
      }),
    );
    assert(result instanceof RootDatum || result instanceof RootDatumCoset);
    return result;
  }
  if (operation === 'torus') {
    if (typeof spec[1] === 'number') {
      return torus(spec[1]);
    }
    return torus(spec[1]);
  }
  if (operation === 'matrix') {
    return new RootDatum(spec[1], spec[2]);
  }
  if (operation === 'product') {
    return spec
      .slice(1)
      .map((x) => {
        assert(Array.isArray(x));
        return make(x as DatumSpec);
      })
      .reduce((a, b) => {
        assert(a instanceof RootDatum && b instanceof RootDatum);
        return a.product(b);
      });
  }
  const base = make(spec[1]);
  assert(base instanceof RootDatum);
  return intermediate_group(base, spec[2]);
}
const strings = (m: readonly (readonly { toString(): string }[])[]) =>
  m.map((row) => row.map((x) => x.toString()));
function sameLattice(actual: IntegerLattice, expected: import('tschevie').Matrix, rank: number) {
  const oracle = new IntegerLattice(expected, rank);
  assert.equal(actual.rank, oracle.rank);
  for (const row of actual.basis) {
    assert(oracle.contains(row));
  }
  for (const row of expected) {
    assert(actual.contains(row));
  }
}
const rationalMultiply = (
  a: readonly (readonly (number | bigint | Rational)[])[],
  b: readonly (readonly (number | bigint | Rational)[])[],
) =>
  a.map((row) =>
    Array.from({ length: b[0]?.length ?? 0 }, (_, j) =>
      row.reduce<Rational>((s, x, i) => s.add(Rational.of(x).mul(b[i][j])), new Rational(0)),
    ),
  );
const transpose = <T>(m: readonly (readonly T[])[]): T[][] =>
  Array.from({ length: m[0]?.length ?? 0 }, (_, j) => m.map((row) => row[j]));
const integers = (m: readonly (readonly (number | bigint | Rational)[])[]) =>
  m.map((row) => row.map((x: number | bigint | Rational) => Rational.of(x).toBigInt()));
function checkDerived(actual: RootDatum, expected: DerivedOracle) {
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
  if (actual.rank === 0) {
    return;
  }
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
    expected.simplecoroots.map((row) => row.map(BigInt)),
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
        requiredFixture(oracle.phi).map((_, i) => Frobenius(object)(i)),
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
    assert(error instanceof Error);
    error.message = `${oracle.label}: ${error.message}`;
    throw error;
  }
}
console.log(
  `Chevie.jl parity passed: ${rows.length} full root data, ${checks} comparisons through the installed package`,
);
