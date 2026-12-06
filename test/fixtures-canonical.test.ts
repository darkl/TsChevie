import { expect, it } from 'vitest';
import {
  CyclotomicLaurentPolynomial,
  LaurentPolynomial,
  RationalLaurentPolynomial,
  zeta3,
} from '../src/index.js';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { readFixture } from './fixtures/FixtureIO.ts';
it('canonicalizes exact terms independently of order, padding and rational representation', () => {
  const terms = [
    { exponent: 2, coefficient: { a: '-2/-4', b: '0/7' } },
    { exponent: -1, coefficient: '3/6' },
    { exponent: 2, coefficient: '1/2' },
    { exponent: 0, coefficient: 0 },
  ];
  expect(canonicalPolynomial(terms)).toEqual(
    canonicalPolynomial({ coefficients: ['2/4', '0', '0', '1'], valuation: -1 }),
  );
  const rational = new RationalLaurentPolynomial(new LaurentPolynomial([2, 4]), 2);
  expect(canonicalPolynomial(rational)).toEqual(canonicalPolynomial(new LaurentPolynomial([1, 2])));
});
it('uses the specified Q(zeta3) basis and exact Laurent exponents', () => {
  const p = new CyclotomicLaurentPolynomial([zeta3.pow(2).neg().sub(1)], -3);
  expect(canonicalPolynomial(p)).toEqual([[-3, '0', '1']]);
  expect(
    canonicalPolynomial([
      { exponent: 4, coefficient: '1/2' },
      { exponent: 4, coefficient: '-1/2' },
    ]),
  ).toEqual([]);
});

it('rejects assigning fork provenance to an upstream fixture', async () => {
  const { readFileSync } = await import('node:fs');
  const { verifyFixtureInventory, forkRevision, forkUrl } = await import('./fixtures/verify.ts');
  const fixture = readFixture(
    'classical-bc.json',
    new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
  );
  fixture.source.revision = forkRevision;
  fixture.source.url = forkUrl;
  expect(() => verifyFixtureInventory('classical-bc.json', fixture)).toThrow();
});

it('rejects an unrelated source URL even when the fixture revision is recognized', async () => {
  const { readFileSync } = await import('node:fs');
  const { verifyFixtureInventory } = await import('./fixtures/verify.ts');
  const fixture = readFixture(
    'classical-bc.json',
    new URL('./fixtures/oracles/classical-bc.json', import.meta.url),
  );
  fixture.source.url = 'https://example.invalid/unverified';
  expect(() => verifyFixtureInventory('classical-bc.json', fixture)).toThrow();
});
