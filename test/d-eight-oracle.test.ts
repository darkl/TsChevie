import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readFixture } from './fixtures/FixtureIO.ts';
import { verifyDEightP2Inventory } from './fixtures/verify-d-eight-p2.ts';

const fixture = readFixture(
  'classical-d-eight-p2.json',
  new URL('./fixtures/oracles/classical-d-eight-p2.json', import.meta.url),
);
const original = readFixture(
  'classical-characteristic-two.json',
  new URL('./fixtures/oracles/classical-characteristic-two.json', import.meta.url),
);

it('pins the applied source patch, complete D6 control and canonical D8 coefficients', () => {
  verifyDEightP2Inventory(fixture, original);
  const patch = readFileSync(
    new URL('../scripts/oracles/patches/chevie-jl-exact-x-table.patch', import.meta.url),
  );
  expect(createHash('sha256').update(patch).digest('hex')).toBe(fixture.source.patch.sha256);
  expect(patch.toString()).toContain('res.scalar=map(x->x*big(1),res.scalar)');
}, 60000);

it('distinguishes exact D8 flag counts from the original machine-integer wrap', () => {
  const q = 2n;
  const degrees = [2, 4, 6, 8, 10, 12, 14, 8];
  const expected = degrees.reduce((product, degree) => product * (q ** BigInt(degree) - 1n), 1n);
  expect(expected).toBe(12651918776970598125n);
  expect(BigInt.asIntN(64, expected)).toBe(-5794825296738953491n);
  for (const regression of fixture.regressions) {
    expect(regression.patched).toBe(expected.toString());
    expect(regression.legacy).toBe(BigInt.asIntN(64, expected).toString());
  }
});
