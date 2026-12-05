import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyBCLusztigCase, verifyBCLusztigInventory } from './fixtures/verify-lusztig-bc.mjs';
const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/lusztig-bc.json', import.meta.url), 'utf8'),
);
it('pins complete exact B/C rational-Levi coefficients and paired Frobenius data', () =>
  verifyBCLusztigInventory(fixture));
for (const c of fixture.cases) {
  it(
    `${c.family}${c.parameters} roots=${c.leviSimpleRoots} signed=${c.signedImage} frame=${c.permutation ?? 'standard'}`,
    () => verifyBCLusztigCase(api, c),
    30_000,
  );
}

it('distinguishes the Sp4 Coxeter and central elliptic torus cuspidal signs', () => {
  const cases = [
    [2, -1],
    [-1, -2],
  ].map((image) =>
    fixture.cases.find(
      (c) =>
        c.family === 'sp' && c.parameters[0] === 4 && c.signedImage.join(',') === image.join(','),
    ),
  );
  const expected = [
    [1n, 1n, 0n, 0n, -1n, 1n],
    [1n, 1n, -1n, -1n, 0n, -2n],
  ];
  for (const [i, c] of cases.entries()) {
    const table = api.lusztigInduction(api.rootdatum('sp', 4), [], c.twistWord);
    const names = table.columnNames;
    const order = ['2.', '.11', '11.', '.2', '1.1', 'B2'].map((name) => names.indexOf(name));
    expect(order.every((j) => j >= 0)).toBe(true);
    expect(order.map((j) => table.scalar[0][j])).toEqual(expected[i]);
  }
});
