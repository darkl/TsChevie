import { expect, it } from 'vitest';
import { Coxeter } from '../src/coxeter/Coxeter.js';
import { multiply, transpose } from '../src/algebra/Matrix.js';
import { readFixture } from './fixtures/FixtureIO.ts';
import { canonicalPolynomial } from './fixtures/canonical.ts';
import { weylCharacterTable, weylSubgroupFusion } from '../src/hecke/weyl/index.js';

it('matches native and transported D4/A3 principal Weyl matrices in the existing pinned Julia fixture', async () => {
  const fixture = readFixture(
    'harish-chandra-d.json',
    new URL('./fixtures/oracles/harish-chandra-d.json', import.meta.url),
  );
  const cases = fixture.cases.filter(
    (c) =>
      c.family === 'so' &&
      c.parameters[0] === 8 &&
      c.classicalRank === 0 &&
      c.leviSimpleRoots.length === 3,
  );
  expect(cases.length).toBe(4);
  for (const c of cases) {
    const G = await weylCharacterTable(
      new Coxeter(multiply(c.simpleCoroots, transpose(c.simpleRoots))),
    );
    expect(G.group.cartantype[0][1]).toEqual(c.chain);
    const F = await weylSubgroupFusion(G, c.leviSimpleRoots);
    expect(F.source.family).toBe('A');
    expect(c.principalWeylInduction.length).toBe(Number(F.source.size));
    for (const h of F.source.rows()) {
      for (const g of G.rows()) {
        expect(canonicalPolynomial(F.inductionCoefficient(h.index, g.index))).toEqual(
          c.principalWeylInduction[Number(h.index)][Number(g.index)],
        );
      }
    }
  }
});
