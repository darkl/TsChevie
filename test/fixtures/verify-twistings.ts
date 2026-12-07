import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
import { readFixture } from './FixtureIO.ts';
import { verifyEmbeddedSubcoset } from './verify-subspets.ts';
import { forkRevision, forkUrl } from './verify.ts';

export type TwistingsFixture = OracleFixtureMap['twistings.json'];
export type TwistingsCase = TwistingsFixture['cases'][number];

/** Read native quotient classes and full lattice actions in the stated shortlex convention. */
export function twistingsFixture(): TwistingsFixture {
  return readFixture('twistings.json', new URL('./oracles/twistings.json', import.meta.url));
}

/** Verify pin, source hashes and the exact normalizer-quotient class inventory. */
export function verifyTwistingsInventory(f: TwistingsFixture): void {
  assert.equal(f.schema, 'chevie-twistings-v1');
  assert.equal(f.source.revision, forkRevision);
  assert.equal(f.source.url, forkUrl);
  assert.equal(f.source.license, 'MIT');
  assert.equal(f.cases.length, 21);
  assert.equal(
    f.cases.reduce((sum, c) => sum + c.forms.length, 0),
    53,
  );
  assert.deepEqual(
    f.sourceFiles.map((s) => s.path),
    ['src/Cosets.jl', 'src/Weyl.jl', 'src/CoxGroups.jl', 'src/PermRoot.jl', 'src/Rootdata.jl'],
  );
  assert(f.sourceFiles.every((s) => /^[0-9a-f]{64}$/.test(s.sha256)));

  for (const c of f.cases) {
    const quotient = BigInt(c.quotientOrder);
    assert.equal(BigInt(c.normalizerOrder), BigInt(c.subgroupOrder) * quotient);

    if (c.forms.length !== 0) {
      assert.equal(
        c.forms.reduce((sum, f) => sum + BigInt(f.classSize), 0n),
        quotient,
      );
    }

    for (const form of c.forms) {
      assert.equal(BigInt(form.classSize) * BigInt(form.centralizerOrder), quotient);
    }
  }
}

/** Compare every canonical form and its original native representative through public APIs. */
export function verifyTwistingsCase(api: FixtureAPI, c: TwistingsCase): void {
  const W = new api.RootDatum(c.ambientSimpleRoots, c.ambientSimpleCoroots, { rank: c.rank });
  assert.deepEqual(W.roots, c.ambientRoots, `${c.name}: ambient roots`);
  assert.deepEqual(W.coroots, c.ambientCoroots, `${c.name}: ambient coroots`);
  const parent = api.spets(W, c.ambientF);
  const forms = api.twistings(parent, c.generatingRoots);
  assert(Object.isFrozen(forms));
  assert.equal(forms.length, c.forms.length, `${c.name}: rational forms`);

  for (const [i, expected] of c.forms.entries()) {
    verifyEmbeddedSubcoset(api, forms[i], parent, { ...c, ...expected });
    assert.equal(forms[i].W.orderBigInt, BigInt(c.subgroupOrder));
    const original = api.subspets(parent, c.generatingRoots, expected.nativeTwistWord);
    assert.deepEqual(original.F, expected.nativeF, `${c.name}: native representative`);
  }
}

/** Run all stored native forms against source or fresh installed exports, without Julia. */
export function verifyTwistingsFixtures(api: FixtureAPI): void {
  const f = twistingsFixture();
  verifyTwistingsInventory(f);

  for (const c of f.cases) {
    verifyTwistingsCase(api, c);
  }
}
