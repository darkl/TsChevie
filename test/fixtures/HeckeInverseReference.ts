// Independent products from committed literal Chevie.jl standard-basis data.
// No production Hecke multiplication or inversion is used in this adapter.
import assert from 'node:assert/strict';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { HeckeElement } from '../../src/hecke/HeckeElement.js';
import type { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import { readFixture } from './FixtureIO.ts';
import { verifyHeckeInventory } from './verify-hecke-standard-basis.ts';
import { oraclePolynomial, signedHeckeParent } from './HeckeSourceReference.ts';
const fixture = readFixture(
  'hecke-standard-basis.json',
  new URL('./oracles/hecke-standard-basis.json', import.meta.url),
);
verifyHeckeInventory(fixture);
/** Coefficient vectors and full products in the exact pinned basis order. */
export function heckeInverseReference(api: FixtureAPI, name: string) {
  const found = fixture.cases.find((c) => c.name === name);
  assert(found !== undefined && found.completeProducts);
  const c = found;
  const H = signedHeckeParent(api, c),
    W = H.group,
    indices = new Map(c.basisWords.map((w, i) => [W.wordtoperm(w).join(','), i])),
    products = new Map(c.products.map((p) => [p.left + ',' + p.right, p.terms]));
  function position(word: readonly number[]): number {
    const index = indices.get(W.wordtoperm(word).join(','));
    assert(index !== undefined);
    return index;
  }
  function multiply(left: HeckeElement, right: HeckeElement): ReadonlyMap<number, P> {
    assert(left.algebra === H && right.algebra === H);
    const result = new Map<number, P>();
    for (const a of left.terms) {
      for (const b of right.terms) {
        const terms = products.get(position(a.word) + ',' + position(b.word));
        assert(terms !== undefined);
        for (const [i, coefficient] of terms) {
          const value = oraclePolynomial(api, c.variables, coefficient)
            .mul(a.coefficient)
            .mul(b.coefficient)
            .add(result.get(i) ?? 0);
          if (value.isZero) {
            result.delete(i);
          } else {
            result.set(i, value);
          }
        }
      }
    }
    return result;
  }
  function identity(value: ReadonlyMap<number, P>): boolean {
    return value.size === 1 && value.get(0)?.equals(1) === true;
  }
  assert.equal(position([]), 0);
  return { H, multiply, identity, sourceRevision: fixture.source.revision };
}
